export interface ArtworkImage {
	src: string;
	alt: string;
	/** width / height */
	ratio: number;
	caption?: string;
}

export type SeriesSlug = 'joy' | 'wildlife' | 'figures';

export interface Series {
	slug: SeriesSlug;
	title: string;
	blurb: string;
}

export interface Artwork {
	slug: string;
	title: string;
	series: SeriesSlug;
	year: number;
	medium: string;
	dimensions: string;
	/** Price in Ethiopian birr. */
	price: number;
	/** Mark true to show it as sold without an order (e.g. sold offline). */
	sold?: boolean;
	description: string;
	images: ArtworkImage[];
}

export const series: Series[] = [
	{ slug: 'joy', title: 'Joy', blurb: 'Faces caught mid-laugh, colour breaking loose around them.' },
	{ slug: 'wildlife', title: 'Wildlife', blurb: 'Animals painted head-on — still, heavy, watchful. Gold leaf and drips.' },
	{ slug: 'figures', title: 'Figures', blurb: 'Faces folded into each other in angular planes of colour.' }
];

const img = (file: string, w: number, h: number, alt: string, caption?: string): ArtworkImage => ({
	src: `/art/${file}`,
	ratio: w / h,
	alt,
	caption
});

const U = img('unbound.jpg', 886, 1468, 'Painting of a person laughing with their head thrown back, wild hair in blue, ochre and orange brushstrokes');
const UE = img('unbound-easel.jpg', 1143, 1544, 'The painting on an easel outdoors', 'On the easel');
const G = img('gold-and-indigo.jpg', 774, 1322, 'Painting of an elephant facing forward with deep blue ears flecked with gold on a pale textured background');
const GW = img('gold-and-indigo-wall.jpg', 1164, 1504, 'The painting leaning against a stone wall', 'Against the studio wall');
const T = img('three-voices-room.jpg', 1168, 1517, 'Painting of three stylised overlapping faces hanging framed above a bench in a bright room');
const TD = img('three-voices.jpg', 420, 539, 'Detail of three stylised overlapping faces', 'Detail');

/*
 * TODO: Only the first three are real, distinct paintings. The rest are placeholder
 * clones (crops of the same photos) so the gallery looks full — replace them with
 * real work as you photograph it. Titles, sizes, prices and text are all placeholders.
 */
export const artworks: Artwork[] = [
	{
		slug: 'unbound',
		title: 'Unbound',
		series: 'joy',
		year: 2025,
		medium: 'Acrylic on canvas',
		dimensions: '100 × 60 cm',
		price: 45000,
		description:
			'A head thrown back in open laughter, hair breaking apart into brushwork. Warm ochres against cobalt, painted fast and loose around a face rendered with care. A painting about the kind of joy you cannot hold still.',
		images: [U, UE]
	},
	{
		slug: 'gold-and-indigo',
		title: 'Gold & Indigo',
		series: 'wildlife',
		year: 2025,
		medium: 'Acrylic and gold leaf on canvas',
		dimensions: '100 × 60 cm',
		price: 38000,
		description:
			'An elephant facing you head-on, ears spread in deep indigo flecked with gold leaf, its body dissolving into drips at the base. Quiet, heavy, watchful. Gold catches the light differently through the day.',
		images: [G, GW]
	},
	{
		slug: 'three-voices',
		title: 'Three Voices',
		series: 'figures',
		year: 2024,
		medium: 'Acrylic on canvas',
		dimensions: '70 × 55 cm',
		price: 32000,
		description:
			'Three faces folded into one another in angular planes of plum, teal and amber. Each looks somewhere different. A painting about closeness, and about how many people one person can carry.',
		images: [T, TD]
	},
	{
		slug: 'laughter-study',
		title: 'Laughter, Study',
		series: 'joy',
		year: 2025,
		medium: 'Acrylic on canvas',
		dimensions: '50 × 50 cm',
		price: 18000,
		description:
			'A square study for a larger work: just the face, the closed eyes and the open mouth. Smaller, closer, more intimate.',
		images: [img('laughter-study.jpg', 826, 826, 'Close study of a laughing face in warm orange and blue'), U]
	},
	{
		slug: 'elder',
		title: 'Elder',
		series: 'wildlife',
		year: 2025,
		medium: 'Acrylic and gold leaf on canvas',
		dimensions: '60 × 60 cm',
		price: 26000,
		sold: true,
		description:
			'The elephant’s head alone, framed tight. Gold leaf scattered across indigo ears like light through leaves.',
		images: [img('elder.jpg', 774, 774, 'Square painting of an elephant’s head with blue and gold ears'), G]
	},
	{
		slug: 'bloom',
		title: 'Bloom',
		series: 'joy',
		year: 2024,
		medium: 'Acrylic on canvas',
		dimensions: '80 × 56 cm',
		price: 24000,
		description:
			'A landscape-format piece where the hair becomes the subject — a bloom of ochre, teal and black opening above a laughing brow.',
		images: [img('bloom.jpg', 886, 620, 'Landscape painting of expressive hair brushwork above a laughing face'), U]
	},
	{
		slug: 'gathering',
		title: 'Gathering',
		series: 'figures',
		year: 2024,
		medium: 'Acrylic on canvas, framed',
		dimensions: '70 × 55 cm',
		price: 34000,
		description:
			'Three figures leaning together, shown here framed in a bright room. Sold framed and ready to hang.',
		images: [img('gathering.jpg', 880, 1300, 'Framed painting of three stylised faces on a light grey wall above a bench'), TD]
	},
	{
		slug: 'gold-leaf',
		title: 'Gold Leaf',
		series: 'wildlife',
		year: 2025,
		medium: 'Acrylic and gold leaf on canvas',
		dimensions: '60 × 40 cm',
		price: 16000,
		description:
			'A narrow vertical piece built around a single ear — indigo strokes, gold leaf, and the edge of a watchful eye.',
		images: [img('gold-leaf.jpg', 394, 610, 'Vertical painting of a deep blue elephant ear with gold leaf flecks'), G]
	},
	{
		slug: 'cobalt',
		title: 'Cobalt',
		series: 'joy',
		year: 2025,
		medium: 'Acrylic on canvas',
		dimensions: '90 × 60 cm',
		price: 22000,
		sold: true,
		description:
			'Shoulder, throat and a sweep of cobalt cloth against burning orange. A painting about the body’s part in laughter.',
		images: [img('cobalt.jpg', 886, 588, 'Landscape painting of a neck and shoulder in deep red against bright cobalt and orange'), U]
	},
	{
		slug: 'unbound-ii',
		title: 'Unbound II',
		series: 'joy',
		year: 2025,
		medium: 'Acrylic on canvas',
		dimensions: '100 × 60 cm',
		price: 42000,
		description:
			'A second version of Unbound, painted outdoors in a single long afternoon. Shown here on the easel where it was made.',
		images: [UE, U]
	},
	{
		slug: 'stone-and-gold',
		title: 'Stone & Gold',
		series: 'wildlife',
		year: 2024,
		medium: 'Acrylic and gold leaf on canvas',
		dimensions: '100 × 60 cm',
		price: 36000,
		description:
			'Photographed against the old stone wall of the studio, where the painting’s pale ground and the wall’s grey seem to continue each other.',
		images: [GW, G]
	},
	{
		slug: 'chorus',
		title: 'Chorus',
		series: 'figures',
		year: 2023,
		medium: 'Acrylic on canvas',
		dimensions: '55 × 42 cm',
		price: 21000,
		description:
			'An earlier, smaller painting from the Figures series. Three faces, three directions, one shared colour.',
		images: [TD, T]
	}
];

export function getArtwork(slug: string) {
	return artworks.find((a) => a.slug === slug);
}

export function getSeries(slug: string) {
	return series.find((s) => s.slug === slug);
}
