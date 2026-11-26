import { listOrders } from '#lib/server/orders.ts';
import type { PageServerLoad } from './$types';

// Access is guarded in hooks.server.ts (ADMIN_PASSWORD).
export const load: PageServerLoad = async () => ({ orders: await listOrders() });
