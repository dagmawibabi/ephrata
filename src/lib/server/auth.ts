import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { ADMIN_PASSWORD } from '$app/env/private';

/**
 * Studio login: one password (ADMIN_PASSWORD), a signed session cookie, and a
 * simple per-IP lockout after repeated wrong guesses.
 * Changing ADMIN_PASSWORD signs everyone out, because it is part of the signing key.
 */

export const SESSION_COOKIE = 'studio_session';
export const SESSION_DAYS = 14;

const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;

export const loginEnabled = () => !!ADMIN_PASSWORD;

function key() {
	return createHash('sha256').update('studio-session:' + ADMIN_PASSWORD).digest();
}

function sign(payload: string) {
	return createHmac('sha256', key()).update(payload).digest('base64url');
}

function same(a: string, b: string) {
	const x = Buffer.from(a);
	const y = Buffer.from(b);
	return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
	if (!ADMIN_PASSWORD) return false;
	// compare hashes so the length of the real password isn't leaked
	const h = (s: string) => createHash('sha256').update(s).digest('hex');
	return same(h(input), h(ADMIN_PASSWORD));
}

export function createSession() {
	const expires = Date.now() + SESSION_DAYS * 86_400_000;
	const payload = String(expires);
	return { value: `${payload}.${sign(payload)}`, expires: new Date(expires) };
}

export function isValidSession(value: string | undefined) {
	if (!value || !ADMIN_PASSWORD) return false;
	const [payload, sig] = value.split('.');
	if (!payload || !sig || !same(sig, sign(payload))) return false;
	return Number(payload) > Date.now();
}

// --- lockout -------------------------------------------------------------

const attempts = new Map<string, { count: number; until: number }>();

/** Minutes left on a lockout for this IP, or 0. */
export function lockedFor(ip: string) {
	const a = attempts.get(ip);
	if (!a || a.until <= Date.now()) return 0;
	return Math.ceil((a.until - Date.now()) / 60_000);
}

/** Records a wrong password. Returns how many tries are left before a lockout. */
export function recordFailure(ip: string) {
	const a = attempts.get(ip) ?? { count: 0, until: 0 };
	if (a.until && a.until <= Date.now()) a.count = 0;
	a.count += 1;
	if (a.count >= MAX_FAILURES) {
		a.until = Date.now() + LOCK_MINUTES * 60_000;
		a.count = 0;
	}
	attempts.set(ip, a);
	return a.until > Date.now() ? 0 : MAX_FAILURES - a.count;
}

export function clearFailures(ip: string) {
	attempts.delete(ip);
}
