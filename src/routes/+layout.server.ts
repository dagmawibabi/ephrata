import { artworks } from '#lib/artworks.ts';
import { soldSlugs } from '#lib/server/orders.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ depends }) => {
	depends('app:sold');
	const sold = await soldSlugs();
	return {
		sold: artworks.filter((a) => a.sold || sold.has(a.slug)).map((a) => a.slug)
	};
};
