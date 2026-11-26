import { createHash } from 'node:crypto';
import { VERIFY_ET_API_KEY, VERIFY_ET_MOCK } from '$app/env/private';
import { dev } from '$app/env';

/**
 * Thin client for https://verify.et — checks an Ethiopian bank / wallet receipt
 * and tells us who paid whom, how much, and when.
 * Docs: https://verify.et/docs/api
 */

const BASE_URL = 'https://verify.et';

export interface VerifyInput {
	bank: string;
	reference: string;
	accountSuffix?: string;
	phone?: string;
	/** Our receiving account/phone, so verify.et can tell us whether the money landed with us. */
	settlementAccount?: string;
}

export interface VerifiedPayment {
	bank: string;
	amount: number;
	currency: string;
	senderName?: string;
	receiverName?: string;
	receiverAccount?: string;
	referenceNumber?: string;
	receiptNumber?: string;
	timestamp?: string;
	/** true/false when verify.et could compare the receiver to settlementAccount; null when it could not. */
	settlementMatched: boolean | null;
	requestId?: string;
}

export type VerifyResult =
	| { ok: true; payment: VerifiedPayment }
	| { ok: false; kind: 'not_verified' | 'invalid' | 'pending' | 'unavailable'; message: string };

interface ApiResponse {
	success?: boolean;
	message?: string;
	requestId?: string;
	data?: Array<Record<string, any>>;
	verification?: { processingStatus?: string; status?: string; verified?: boolean };
	links?: { statusUrl?: string; pollAfterMs?: number };
	error?: { code?: string };
}

export function verificationMode(): 'live' | 'mock' | 'off' {
	if (VERIFY_ET_API_KEY) return 'live';
	if (dev && VERIFY_ET_MOCK) return 'mock';
	return 'off';
}

export async function verifyPayment(input: VerifyInput, mockAmount?: number): Promise<VerifyResult> {
	const mode = verificationMode();
	if (mode === 'mock') return mockVerify(input, mockAmount ?? 0);
	if (mode === 'off') {
		console.error('[verify.et] VERIFY_ET_API_KEY is not set');
		return {
			ok: false,
			kind: 'unavailable',
			message: 'Online checkout is not switched on yet. Please contact the artist directly.'
		};
	}

	const body: Record<string, string> = { bank: input.bank, reference: input.reference.trim() };
	if (input.accountSuffix) body.accountSuffix = input.accountSuffix.trim();
	if (input.phone) body.phone = input.phone.trim();
	if (input.settlementAccount) body.settlementAccount = input.settlementAccount;

	// Same receipt + same details => same key, so retries are safe and never double-count.
	const idempotencyKey =
		'ephi-' + createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 40);
	const waitMs = input.bank === 'telebirr' ? 8000 : 5000;

	// A slow bank may answer 202 (queued). Re-posting with the same key returns the result once ready.
	for (let attempt = 0; attempt < 3; attempt++) {
		let res: Response;
		let json: ApiResponse;
		try {
			res = await fetch(`${BASE_URL}/api/verify?waitMs=${waitMs}`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'x-api-key': VERIFY_ET_API_KEY!,
					'Idempotency-Key': idempotencyKey
				},
				body: JSON.stringify(body),
				signal: AbortSignal.timeout(waitMs + 7000)
			});
			json = (await res.json().catch(() => ({}))) as ApiResponse;
		} catch (err) {
			console.error('[verify.et] request failed', err);
			return unavailable();
		}

		if (res.status === 202) {
			const pause = Math.min(json.links?.pollAfterMs ?? 1500, 3000);
			await new Promise((r) => setTimeout(r, pause));
			continue;
		}

		if (res.status === 422 || res.status === 400) {
			return {
				ok: false,
				kind: 'invalid',
				message: json.message || 'Those details don’t look right for this bank. Please check and try again.'
			};
		}

		if (!res.ok) {
			// 401/403/402 are our account's problem, 429/503 are temporary. Either way the buyer can't fix it.
			console.error('[verify.et]', res.status, json.error?.code, json.message);
			return unavailable();
		}

		const row = json.data?.[0];
		const verified = json.verification?.verified ?? row?.verified;
		if (!row || !verified || (row.status && row.status !== 'success')) {
			return {
				ok: false,
				kind: 'not_verified',
				message:
					row?.error?.message ||
					json.message ||
					'We couldn’t find that payment. Check the reference and the bank you paid with.'
			};
		}

		const match = row.settlementAccountMatch;
		return {
			ok: true,
			payment: {
				bank: row.bank ?? input.bank,
				amount: Number(row.amount),
				currency: row.currency ?? 'ETB',
				senderName: row.senderName ?? undefined,
				receiverName: row.receiverName ?? undefined,
				receiverAccount: row.receiverAccount ?? undefined,
				referenceNumber: row.referenceNumber ?? undefined,
				receiptNumber: row.receiptNumber ?? undefined,
				timestamp: row.timestamp ?? undefined,
				settlementMatched: match && typeof match.matched === 'boolean' ? match.matched : null,
				requestId: json.requestId
			}
		};
	}

	return {
		ok: false,
		kind: 'pending',
		message: 'Your bank is taking a moment to respond. Wait a few seconds and press verify again.'
	};
}

function unavailable(): VerifyResult {
	return {
		ok: false,
		kind: 'unavailable',
		message: 'Payment checking is temporarily unavailable. Your money is safe; please try again in a minute.'
	};
}

/** Dev only: references starting with TEST pass. TEST12000 pays 12,000; plain TEST pays the full price. */
function mockVerify(input: VerifyInput, price: number): VerifyResult {
	const ref = input.reference.trim().toUpperCase();
	if (!ref.startsWith('TEST')) {
		return { ok: false, kind: 'not_verified', message: '[mock] Only references starting with TEST pass in mock mode.' };
	}
	const amount = Number(ref.slice(4).replace(/\D/g, '')) || price;
	return {
		ok: true,
		payment: {
			bank: input.bank,
			amount,
			currency: 'ETB',
			senderName: 'Test Buyer',
			receiverName: 'Ephrata',
			referenceNumber: ref,
			timestamp: new Date().toISOString(),
			settlementMatched: true,
			requestId: 'mock-' + Date.now()
		}
	};
}
