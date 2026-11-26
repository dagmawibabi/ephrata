import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { ORDERS_FILE } from '$app/env/private';
import type { VerifiedPayment } from './verify';

/**
 * Orders live in one JSON file. That's plenty for a one-artist shop selling originals.
 * Every write goes through a single queue so two checkouts can't clobber each other.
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

const file = () => resolve(ORDERS_FILE);
let queue: Promise<unknown> = Promise.resolve();

async function readAll(): Promise<Order[]> {
	try {
		return JSON.parse(await readFile(file(), 'utf8')) as Order[];
	} catch (err: any) {
		if (err?.code === 'ENOENT') return [];
		throw err;
	}
}

async function writeAll(orders: Order[]) {
	await mkdir(dirname(file()), { recursive: true });
	const tmp = file() + '.tmp';
	await writeFile(tmp, JSON.stringify(orders, null, '\t'));
	await rename(tmp, file());
}

function exclusive<T>(fn: () => Promise<T>): Promise<T> {
	const run = queue.then(fn, fn);
	queue = run.catch(() => {});
	return run;
}

export const normalizeRef = (ref: string) => ref.trim().toUpperCase().replace(/\s+/g, '');

function refsOf(order: Order) {
	return [order.payment.submittedReference, order.payment.referenceNumber, order.payment.receiptNumber]
		.filter((r): r is string => !!r)
		.map(normalizeRef);
}

export async function listOrders() {
	return (await readAll()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrder(id: string) {
	return (await readAll()).find((o) => o.id === id);
}

export async function soldSlugs() {
	return new Set((await readAll()).filter((o) => o.status === 'paid').map((o) => o.artwork.slug));
}

export async function isReferenceUsed(...refs: (string | undefined)[]) {
	const wanted = refs.filter((r): r is string => !!r).map(normalizeRef);
	return (await readAll()).some((o) => refsOf(o).some((r) => wanted.includes(r)));
}

/**
 * Records a verified payment. Re-checks, inside the lock, that the receipt is unused
 * and that the piece is still available — if someone else bought it a moment earlier,
 * the order is kept as refund_due so the artist can return the money.
 */
export function recordOrder(input: Omit<Order, 'id' | 'createdAt' | 'status'>) {
	return exclusive(async () => {
		const orders = await readAll();
		const refs = refsOf({ ...input, id: '', createdAt: '', status: 'paid' });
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
