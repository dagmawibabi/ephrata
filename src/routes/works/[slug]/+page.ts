import { error } from '@sveltejs/kit';
import { getArtwork } from '#lib/artworks.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const art = getArtwork(params.slug);
	if (!art) error(404, 'That painting could not be found.');
	const { sold } = await parent();
	return { art, isSold: sold.includes(art.slug) };
};
