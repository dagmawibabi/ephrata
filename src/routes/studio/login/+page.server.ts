import { fail, redirect } from '@sveltejs/kit';
import { dev } from '$app/env';
import {
	SESSION_COOKIE,
	checkPassword,
	clearFailures,
	createSession,
	lockedFor,
	recordFailure
} from '#lib/server/auth.ts';
import type { Actions } from './$types';

/** Only allow redirects back into the studio, never to another site. */
const safeNext = (next: string | null) =>
	next && next.startsWith('/studio') && !next.startsWith('//') ? next : '/studio';

export const actions: Actions = {
	default: async ({ request, cookies, url, getClientAddress }) => {
		const ip = getClientAddress();
		const wait = lockedFor(ip);
		if (wait) {
			return fail(429, { message: `Too many attempts. Try again in ${wait} minute${wait === 1 ? '' : 's'}.`, locked: true });
		}

		const password = String((await request.formData()).get('password') ?? '');
		if (!checkPassword(password)) {
			// a small delay makes guessing slower without bothering a real person
			await new Promise((r) => setTimeout(r, 400));
			const left = recordFailure(ip);
			return fail(401, {
				message: left
					? `That password isn’t right. ${left} attempt${left === 1 ? '' : 's'} left.`
					: 'Too many attempts. Try again in 15 minutes.',
				locked: left === 0
			});
		}

		clearFailures(ip);
		const session = createSession();
		cookies.set(SESSION_COOKIE, session.value, {
			path: '/studio',
			httpOnly: true,
			sameSite: 'strict',
			secure: !dev,
			expires: session.expires
		});
		redirect(303, safeNext(url.searchParams.get('next')));
	}
};
