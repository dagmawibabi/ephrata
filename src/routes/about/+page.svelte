<script lang="ts">
	import { site } from '#lib/site.ts';
	import { artworks, series } from '#lib/artworks.ts';
	import { reveal } from '#lib/reveal.ts';
	import { parallax } from '#lib/parallax.ts';
	import Marquee from '#lib/components/Marquee.svelte';

	const strip = [artworks[0], artworks[1], artworks[2], artworks[3]];
	// TODO: your own facts
	const practice = [
		['Based in', site.location],
		['Medium', 'Acrylic, gold leaf, mixed media'],
		['Series', series.map((s) => s.title).join(', ')],
		['Commissions', 'Open — a few each year']
	];
</script>

<svelte:head>
	<title>About — {site.name}</title>
</svelte:head>

<section class="wrap about">
	<div class="photo">
		<div class="pframe">
			<img src="/img/portrait.jpg" alt="Portrait of {site.name}" {@attach parallax(-20)} />
		</div>
		<span class="tag">The artist, in the studio</span>
	</div>

	<div class="text">
		<span class="eyebrow dash">About</span>
		<h1>
			<span class="line" style:--i="0"><span>Hi, I’m</span></span>
			<span class="line" style:--i="1"><span><em>{site.name}.</em></span></span>
		</h1>

		<!-- TODO: replace with your own words -->
		<div class="body">
			<p class="lead" {@attach reveal(100)}>
				I’m a painter based in {site.location.split(',')[0]}. I work mostly in acrylic, building bold colour fields
				around faces and animals that I render slowly and carefully.
			</p>
			<p {@attach reveal(160)}>
				My paintings start with a feeling rather than a plan — a laugh, a stillness, the way people lean into
				each other. I let the background stay loose and fast, and spend my time on the eyes, the mouth, the
				small turn of a head. Gold leaf, drips and texture are part of the vocabulary; so is restraint.
			</p>
			<p {@attach reveal(220)}>
				Every piece on this site is an original, signed and sold directly by me. If something here speaks to you
				but has already found a home, I also take a small number of commissions each year.
			</p>
		</div>

		<dl class="practice">
			{#each practice as [k, v], i}
				<div {@attach reveal(i * 70)}><dt>{k}</dt><dd>{v}</dd></div>
			{/each}
		</dl>

		<div class="contact" {@attach reveal()}>
			<a href="mailto:{site.email}" class="btn">Email me <span class="arr">→</span></a>
			<a href="/works" class="btn ghost">See the works</a>
		</div>
	</div>
</section>

<div class="mq">
	<Marquee words={['Feeling first', 'Colour', 'Faces', 'Stillness', 'Gold', 'Laughter']} speed={50} />
</div>

<section class="wrap strip" aria-label="Recent work">
	{#each strip as a, i (a.slug)}
		<a href="/works/{a.slug}" class="s" {@attach reveal(i * 90)}>
			<img src={a.images[0].src} alt={a.images[0].alt} loading="lazy" />
			<span>{a.title}</span>
		</a>
	{/each}
</section>

<style>
	.about {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		gap: clamp(2rem, 7vw, 7rem);
		padding-top: clamp(2.5rem, 7vw, 6rem);
		align-items: start;
	}

	.photo {
		position: sticky;
		top: 2rem;
	}

	.pframe {
		overflow: hidden;
		aspect-ratio: 4 / 5;
		animation: unveil 1.5s var(--ease-out) both;
	}

	.pframe img {
		width: 100%;
		height: 110%;
		margin-top: -5%;
		object-fit: cover;
		object-position: 50% 35%;
		filter: saturate(0.85);
	}

	@keyframes unveil {
		from {
			clip-path: inset(0 0 100% 0);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}

	.tag {
		display: block;
		margin-top: 0.9rem;
		font-size: 0.78rem;
		color: var(--muted);
	}

	h1 {
		font-size: clamp(3.4rem, 8vw, 7rem);
		line-height: 0.95;
		letter-spacing: -0.02em;
		margin: 1.25rem 0 2.5rem;
	}

	h1 em {
		color: var(--accent);
	}

	.body {
		display: grid;
		gap: 1.25rem;
		color: var(--ink-2);
		font-size: 1.04rem;
		max-width: 56ch;
	}

	.lead {
		font-family: var(--serif);
		font-size: clamp(1.6rem, 2.6vw, 2.15rem);
		line-height: 1.2;
		color: var(--ink);
	}

	.practice {
		margin: 3rem 0 0;
		border-top: 1px solid var(--line);
	}

	.practice div {
		display: grid;
		grid-template-columns: 9rem 1fr;
		gap: 1rem;
		padding-block: 0.9rem;
		border-bottom: 1px solid var(--line);
		font-size: 0.92rem;
	}

	dt {
		color: var(--muted);
	}

	dd {
		margin: 0;
	}

	.contact {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 2.5rem;
	}

	.mq {
		margin-top: clamp(5rem, 10vw, 8rem);
	}

	.strip {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(0.75rem, 2vw, 1.5rem);
		padding-top: clamp(3rem, 6vw, 4.5rem);
	}

	.s {
		display: grid;
		gap: 0.7rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}

	.s img {
		width: 100%;
		aspect-ratio: 3 / 4;
		object-fit: cover;
		object-position: 50% 30%;
		transition:
			transform 1s var(--ease-out),
			filter 0.6s;
		filter: grayscale(0.4);
	}

	.s:hover img {
		transform: translateY(-6px);
		filter: none;
	}

	.s:nth-child(even) {
		margin-top: 3rem;
	}

	@media (max-width: 860px) {
		.about {
			grid-template-columns: 1fr;
		}
		.photo {
			position: static;
			max-width: 420px;
		}
		.strip {
			grid-template-columns: 1fr 1fr;
		}
		.practice div {
			grid-template-columns: 7rem 1fr;
		}
	}
</style>
