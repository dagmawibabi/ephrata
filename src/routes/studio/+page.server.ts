import { redirect } from '@sveltejs/kit';
import { listOrders, storageKind } from '#lib/server/orders.ts';
import { verificationMode } from '#lib/server/verify.ts';
import { SESSION_COOKIE } from '#lib/server/auth.ts';
import type { Actions, PageServerLoad } from './$types';

// Access is guarded in hooks.server.ts (session cookie from /studio/login).
export const load: PageServerLoad = async () => ({
	orders: await listOrders(),
	storage: storageKind,
	verification: verificationMode()
});

export const actions: Actions = {
	logout: async ({ cookies }) => {
		cookies.delete(SESSION_COOKIE, { path: '/studio' });
		redirect(303, '/studio/login');
	}
};
