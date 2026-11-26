import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { Redis } from '@upstash/redis';
import {
	KV_REST_API_TOKEN,
	KV_REST_API_URL,
	ORDERS_FILE,
	UPSTASH_REDIS_REST_TOKEN,
	UPSTASH_REDIS_REST_URL,
	VERCEL
} from '$app/env/private';
import type { VerifiedPayment } from './verify';

/**
 * Where orders live:
 * - Upstash Redis, when its URL + token are set (required on Vercel, which has no permanent disk)
 * - otherwise one JSON file on disk (ORDERS_FILE), fine on a VPS or any host with a volume
 * On Vercel without Redis, storage reports "unavailable" and checkout stays closed,
 * so nobody pays for an order that can't be saved.
 */

export type OrderStatus = 'paid' | 'refund_due';

export interface Order {
	id: string;
	createdAt: string;
	status: OrderStatus;
	artwork: { slug: string; title: string; price: number };
	buyer: { name: string; email: string; phone: string; address: string; note?: string };
	payment: VerifiedPayment & { submittedReference: string };
	/** Set when a check couldn't be completed automatically and the artist should look. */
	review?: string;
}

export type NewOrder = Omit<Order, 'id' | 'createdAt' | 'status'>;
export type RecordResult = { order: Order; duplicate: false } | { order: Order | null; duplicate: true };

interface Store {
	list(): Promise<Order[]>;
	get(id: string): Promise<Order | undefined>;
	soldSlugs(): Promise<Set<string>>;
	usedRefs(refs: string[]): Promise<boolean>;
	record(input: NewOrder): Promise<RecordResult>;
}

export const normalizeRef = (ref: string) => ref.trim().toUpperCase().replace(/\s+/g, '');

function refsOf(order: Pick<Order, 'payment'>) {
	const p = order.payment;
	return [...new Set([p.submittedReference, p.referenceNumber, p.receiptNumber].filter((r): r is string => !!r).map(normalizeRef))];
}

const newest = (a: Order, b: Order) => b.createdAt.localeCompare(a.createdAt);

// --- Redis ----------------------------------------------------------------

function redisStore(redis: Redis): Store {
	const K = { orders: 'ephrata:orders', refs: 'ephrata:refs', sold: 'ephrata:sold' };
	// The client may hand back a parsed object or the raw string, depending on content.
	const parse = (v: unknown) => (typeof v === 'string' ? (JSON.parse(v) as Order) : (v as Order));

	return {
		async list() {
			const all = (await redis.hvals(K.orders)) as unknown[];
			return all.map(parse).sort(newest);
		},
		async get(id) {
			const v = await redis.hget(K.orders, id);
			return v ? parse(v) : undefined;
		},
		async soldSlugs() {
			return new Set(await redis.hkeys(K.sold));
		},
		async usedRefs(refs) {
			if (!refs.length) return false;
			const hits = await redis.hmget<Record<string, string>>(K.refs, ...refs);
			return !!hits && Object.values(hits).some(Boolean);
		},
		async record(input) {
			const id = randomUUID();
			const refs = refsOf(input);

			// Claim every reference for this order. HSETNX is atomic, so two checkouts
			// with the same receipt can't both win.
			const mine: string[] = [];
			for (const ref of refs) {
				if (await redis.hsetnx(K.refs, ref, id)) {
					mine.push(ref);
					continue;
				}
				// someone already used this receipt: undo our claims and report theirs
				if (mine.length) await redis.hdel(K.refs, ...mine);
				const otherId = await redis.hget<string>(K.refs, ref);
				const other = otherId ? await this.get(otherId) : undefined;
				return { order: other ?? null, duplicate: true };
			}

			// Claim the painting. Losing this race means another buyer paid first.
			const won = await redis.hsetnx(K.sold, input.artwork.slug, id);
			const order: Order = {
				...input,
				id,
				createdAt: new Date().toISOString(),
				status: won ? 'paid' : 'refund_due'
			};
			await redis.hset(K.orders, { [id]: JSON.stringify(order) });
			return { order, duplicate: false };
		}
	};
}

// --- JSON file ------------------------------------------------------------

function fileStore(path: string): Store {
	const file = resolve(path);
	let queue: Promise<unknown> = Promise.resolve();

	async function readAll(): Promise<Order[]> {
		try {
			return JSON.parse(await readFile(file, 'utf8')) as Order[];
		} catch (err: any) {
			if (err?.code === 'ENOENT') return [];
			throw err;
		}
	}

	async function writeAll(orders: Order[]) {
		await mkdir(dirname(file), { recursive: true });
		const tmp = file + '.tmp';
		await writeFile(tmp, JSON.stringify(orders, null, '\t'));
		await rename(tmp, file);
	}

	// one write at a time, so two checkouts can't clobber each other
	function exclusive<T>(fn: () => Promise<T>): Promise<T> {
		const run = queue.then(fn, fn);
		queue = run.catch(() => {});
		return run;
	}

	return {
		async list() {
			return (await readAll()).sort(newest);
		},
		async get(id) {
			return (await readAll()).find((o) => o.id === id);
		},
		async soldSlugs() {
			return new Set((await readAll()).filter((o) => o.status === 'paid').map((o) => o.artwork.slug));
		},
		async usedRefs(refs) {
			return (await readAll()).some((o) => refsOf(o).some((r) => refs.includes(r)));
		},
		record(input) {
			return exclusive(async () => {
				const orders = await readAll();
				const refs = refsOf(input);
				const existing = orders.find((o) => refsOf(o).some((r) => refs.includes(r)));
				if (existing) return { order: existing, duplicate: true as const };

				const taken = orders.some((o) => o.status === 'paid' && o.artwork.slug === input.artwork.slug);
				const order: Order = {
					...input,
					id: randomUUID(),
					createdAt: new Date().toISOString(),
					status: taken ? 'refund_due' : 'paid'
				};
				orders.push(order);
				await writeAll(orders);
				return { order, duplicate: false as const };
			});
		}
	};
}

// --- pick one ---------------------------------------------------------------

const redisUrl = KV_REST_API_URL ?? UPSTASH_REDIS_REST_URL;
const redisToken = KV_REST_API_TOKEN ?? UPSTASH_REDIS_REST_TOKEN;

export type StorageKind = 'redis' | 'file' | 'unavailable';

export const storageKind: StorageKind = redisUrl && redisToken ? 'redis' : VERCEL ? 'unavailable' : 'file';

const store: Store | null =
	storageKind === 'redis'
		? redisStore(new Redis({ url: redisUrl!, token: redisToken! }))
		: storageKind === 'file'
			? fileStore(ORDERS_FILE)
			: null;

if (storageKind === 'unavailable') {
	console.error('[orders] Running on Vercel without Upstash Redis — checkout is disabled. Add the Upstash integration.');
}

export async function listOrders() {
	return store ? store.list() : [];
}

export async function getOrder(id: string) {
	return store?.get(id);
}

export async function soldSlugs() {
	if (!store) return new Set<string>();
	try {
		return await store.soldSlugs();
	} catch (err) {
		// never take the whole site down because the order store hiccuped
		console.error('[orders] could not read sold pieces', err);
		return new Set<string>();
	}
}

export async function isReferenceUsed(...refs: (string | undefined)[]) {
	if (!store) return false;
	return store.usedRefs(refs.filter((r): r is string => !!r).map(normalizeRef));
}

/**
 * Records a verified payment. If the receipt was already used, returns the earlier
 * order (duplicate: true). If someone else bought the piece a moment earlier, the
 * order is saved as refund_due so the artist can return the money.
 */
export async function recordOrder(input: NewOrder): Promise<RecordResult> {
	if (!store) throw new Error('Order storage is not configured');
	return store.record(input);
}
