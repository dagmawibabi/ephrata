import { timingSafeEqual } from 'node:crypto';
import { ADMIN_PASSWORD } from '$app/env/private';
import type { Handle } from '@sveltejs/kit/hooks';

function same(a: string, b: string) {
	const x = Buffer.from(a);
	const y = Buffer.from(b);
	return x.length === y.length && timingSafeEqual(x, y);
}

export const handle: Handle = async ({ event, resolve }) => {
	if (event.url.pathname.startsWith('/studio')) {
		if (!ADMIN_PASSWORD) return new Response('Not found', { status: 404 });

		const header = event.request.headers.get('authorization') ?? '';
		const [scheme, encoded] = header.split(' ');
		const password = scheme === 'Basic' && encoded ? Buffer.from(encoded, 'base64').toString().split(':').slice(1).join(':') : '';

		if (!same(password, ADMIN_PASSWORD)) {
			return new Response('Authentication required', {
				status: 401,
				headers: { 'WWW-Authenticate': 'Basic realm="Studio", charset="UTF-8"' }
			});
		}
	}

	const response = await resolve(event);
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	return response;
};
