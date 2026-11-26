<script lang="ts">
	import { artworks, getSeries } from '#lib/artworks.ts';
	import { formatPrice } from '#lib/format.ts';
	import { site } from '#lib/site.ts';
	import { reveal } from '#lib/reveal.ts';
	import ArtCard from '#lib/components/ArtCard.svelte';
	import Lightbox from '#lib/components/Lightbox.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const art = $derived(data.art);
	let active = $state(0);
	let zoomed = $state(false);
	let copied = $state(false);

	$effect(() => {
		art.slug;
		active = 0;
	});

	const image = $derived(art.images[active] ?? art.images[0]);
	const idx = $derived(artworks.findIndex((a) => a.slug === art.slug));
	const prev = $derived(artworks[(idx - 1 + artworks.length) % artworks.length]);
	const next = $derived(artworks[(idx + 1) % artworks.length]);
	const s = $derived(getSeries(art.series));
	const related = $derived(
		[...artworks.filter((a) => a.series === art.series && a.slug !== art.slug), ...artworks.filter((a) => a.series !== art.series)].slice(0, 3)
	);

	async function share() {
		const url = location.href;
		try {
			if (navigator.share) await navigator.share({ title: art.title, url });
			else {
				await navigator.clipboard.writeText(url);
				copied = true;
				setTimeout(() => (copied = false), 1800);
			}
		} catch {}
	}

	// tilt the painting very slightly toward the cursor
	let tx = $state(0);
	let ty = $state(0);
	function tilt(e: PointerEvent) {
		if (e.pointerType !== 'mouse') return;
		const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
		tx = ((e.clientX - r.left) / r.width - 0.5) * 4;
		ty = ((e.clientY - r.top) / r.height - 0.5) * -4;
	}
</script>

<svelte:head>
	<title>{art.title} — {site.name}</title>
	<meta name="description" content="{art.title}, {art.year}. {art.medium}, {art.dimensions}. {art.description}" />
	<meta property="og:image" content={art.images[0].src} />
</svelte:head>

<div class="wrap crumbs">
	<a href="/works">Works</a>
	<span>/</span>
	<a href="/works?series={art.series}">{s?.title}</a>
	<span>/</span>
	<span class="here">{art.title}</span>
</div>

<article class="wrap piece">
	<div class="media">
		<button
			class="stage"
			onclick={() => (zoomed = true)}
			onpointermove={tilt}
			onpointerleave={() => ((tx = 0), (ty = 0))}
			aria-label="View larger"
		>
			{#key image.src}
				<img
					src={image.src}
					alt={image.alt}
					style:aspect-ratio={image.ratio}
					style:transform="perspective(1200px) rotateY({tx}deg) rotateX({ty}deg)"
				/>
			{/key}
			<span class="zoom">Click to enlarge ⤢</span>
		</button>
		{#if art.images.length > 1}
			<div class="thumbs">
				{#each art.images as im, i}
					<button class:on={i === active} onclick={() => (active = i)} aria-label={im.caption ?? 'Main view'}>
						<img src={im.src} alt="" loading="lazy" />
					</button>
				{/each}
				<span class="cap">{image.caption ?? 'The painting'}</span>
			</div>
		{/if}
	</div>

	<aside class="info">
		<div class="sticky">
			<span class="eyebrow dash">{s?.title} series · {String(idx + 1).padStart(2, '0')} / {String(artworks.length).padStart(2, '0')}</span>
			<h1>
				<span class="line"><span>{art.title}</span></span>
			</h1>

			<dl>
				{#each [['Year', art.year], ['Medium', art.medium], ['Size', art.dimensions], ['Edition', 'Original, signed']] as [k, v], i}
					<div style:--i={i}><dt>{k}</dt><dd>{v}</dd></div>
				{/each}
			</dl>

			<div class="buy">
				{#if data.isSold}
					<p class="price muted">Sold</p>
					<p class="note">This piece has found a home. <a class="link" href="mailto:{site.email}?subject=Commission%20enquiry">Ask about something similar</a>.</p>
				{:else}
					<div class="pricerow">
						<p class="price">{formatPrice(art.price)}</p>
						<span class="avail"><i></i> Available</span>
					</div>
					<a href="/works/{art.slug}/buy" class="btn wide">Buy this painting <span class="arr">→</span></a>
					<ul class="perks">
						<li>Pay by bank transfer or telebirr</li>
						<li>Payment verified instantly with your bank</li>
						<li>Hand-delivered in Addis Ababa</li>
					</ul>
				{/if}
			</div>

			<p class="desc">{art.description}</p>

			<div class="tools">
				<button class="tool" onclick={share}>{copied ? 'Link copied ✓' : 'Share ↗'}</button>
				<a class="tool" href="mailto:{site.email}?subject={encodeURIComponent(art.title)}">Ask a question</a>
			</div>
		</div>
	</aside>
</article>

<nav class="wrap pager" aria-label="More paintings">
	<a href="/works/{prev.slug}" class="p">
		<span class="eyebrow">← Previous</span>
		<span class="title">{prev.title}</span>
	</a>
	<a href="/works/{next.slug}" class="n">
		<span class="eyebrow">Next →</span>
		<span class="title">{next.title}</span>
	</a>
</nav>

<section class="wrap related" aria-labelledby="rel-title">
	<div class="rhead" {@attach reveal()}>
		<span class="eyebrow dash">Keep looking</span>
		<h2 id="rel-title">You might <em>also like</em></h2>
	</div>
	<div class="rgrid">
		{#each related as r, i (r.slug)}
			<ArtCard art={r} sold={data.sold.includes(r.slug)} delay={i * 90} crop={4 / 5} />
		{/each}
	</div>
</section>

<Lightbox images={art.images} bind:index={active} bind:open={zoomed} title={art.title} />

<style>
	.crumbs {
		display: flex;
		gap: 0.6rem;
		font-size: 0.8rem;
		color: var(--muted);
		padding-top: 1.5rem;
		animation: fade 0.8s var(--ease) both;
	}

	.crumbs a:hover {
		color: var(--ink);
	}

	.here {
		color: var(--ink-2);
	}

	.piece {
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
		gap: clamp(2rem, 6vw, 6rem);
		padding-top: clamp(1.25rem, 3vw, 2rem);
	}

	.stage {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		padding: clamp(1.5rem, 6vw, 5rem);
		background: radial-gradient(ellipse at 50% 40%, var(--raise), var(--paper-2) 70%);
		border: 1px solid var(--line);
		cursor: zoom-in;
		animation: fade 1s var(--ease) both;
	}

	.stage img {
		width: auto;
		max-width: 100%;
		max-height: 78vh;
		object-fit: contain;
		box-shadow:
			0 2px 4px rgb(0 0 0 / 0.2),
			var(--shadow);
		transition: transform 0.6s var(--ease-out);
		animation: hang 1.1s var(--ease-out) both;
	}

	@keyframes hang {
		from {
			opacity: 0;
			translate: 0 14px;
		}
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	.zoom {
		position: absolute;
		right: 1rem;
		bottom: 0.9rem;
		font-size: 0.72rem;
		color: var(--muted);
		opacity: 0;
		transform: translateY(6px);
		transition:
			opacity 0.4s,
			transform 0.5s var(--ease-out);
	}

	.stage:hover .zoom {
		opacity: 1;
		transform: none;
	}

	.thumbs {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin-top: 0.9rem;
	}

	.thumbs button {
		width: 64px;
		height: 64px;
		padding: 0;
		border: 1px solid transparent;
		background: var(--paper-2);
		cursor: pointer;
		opacity: 0.5;
		transition:
			opacity 0.3s,
			border-color 0.3s,
			transform 0.4s var(--ease-out);
	}

	.thumbs button:hover {
		transform: translateY(-2px);
	}

	.thumbs button.on,
	.thumbs button:hover {
		opacity: 1;
		border-color: var(--ink-2);
	}

	.thumbs img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.cap {
		margin-left: 0.5rem;
		font-size: 0.8rem;
		color: var(--muted);
	}

	.sticky {
		position: sticky;
		top: 2rem;
	}

	h1 {
		font-size: clamp(3rem, 6vw, 5.5rem);
		letter-spacing: -0.02em;
		margin: 1rem 0 2rem;
	}

	dl {
		margin: 0;
		border-top: 1px solid var(--line);
	}

	dl div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.7rem;
		border-bottom: 1px solid var(--line);
		font-size: 0.88rem;
		animation: row 0.8s var(--ease-out) both;
		animation-delay: calc(var(--i) * 70ms + 250ms);
	}

	@keyframes row {
		from {
			opacity: 0;
			transform: translateX(-8px);
		}
	}

	dt {
		color: var(--muted);
	}

	dd {
		margin: 0;
		text-align: right;
	}

	.buy {
		margin: 2.25rem 0;
		animation: row 0.9s 0.55s var(--ease-out) both;
	}

	.pricerow {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-bottom: 1.25rem;
	}

	.price {
		font-family: var(--serif);
		font-size: 2.6rem;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	.price.muted {
		color: var(--muted);
		margin-bottom: 1rem;
	}

	.avail {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.78rem;
		color: var(--ok);
	}

	.avail i {
		position: relative;
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: currentColor;
	}

	.avail i::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: currentColor;
		animation: ping 2s var(--ease-out) infinite;
	}

	@keyframes ping {
		to {
			transform: scale(3);
			opacity: 0;
		}
	}

	.wide {
		width: 100%;
	}

	.perks {
		list-style: none;
		margin: 1.25rem 0 0;
		padding: 0;
		display: grid;
		gap: 0.4rem;
		font-size: 0.82rem;
		color: var(--muted);
	}

	.perks li::before {
		content: '✓';
		color: var(--accent);
		margin-right: 0.6rem;
	}

	.note {
		font-size: 0.86rem;
		color: var(--muted);
	}

	.desc {
		color: var(--ink-2);
		font-size: 1rem;
		animation: row 0.9s 0.65s var(--ease-out) both;
	}

	.tools {
		display: flex;
		gap: 0.5rem;
		margin-top: 1.75rem;
	}

	.tool {
		border: 1px solid var(--line);
		background: none;
		color: var(--ink-2);
		font: inherit;
		font-size: 0.8rem;
		padding: 0.45rem 0.95rem;
		border-radius: 999px;
		cursor: pointer;
		transition:
			border-color 0.3s,
			color 0.3s;
	}

	.tool:hover {
		border-color: var(--ink-2);
		color: var(--ink);
	}

	.pager {
		display: grid;
		grid-template-columns: 1fr 1fr;
		margin-top: clamp(4rem, 9vw, 7rem);
		border-block: 1px solid var(--line);
	}

	.pager a {
		display: grid;
		gap: 0.5rem;
		padding-block: 2rem;
	}

	.pager .n {
		text-align: right;
		justify-items: end;
		border-left: 1px solid var(--line);
	}

	.pager .p {
		padding-right: 1rem;
	}

	.title {
		font-family: var(--serif);
		font-size: clamp(1.8rem, 4.5vw, 3.4rem);
		line-height: 1;
		transition:
			color 0.3s,
			transform 0.6s var(--ease-out);
	}

	.pager .p:hover .title {
		color: var(--accent);
		transform: translateX(8px);
	}

	.pager .n:hover .title {
		color: var(--accent);
		transform: translateX(-8px);
	}

	.related {
		padding-top: clamp(4rem, 9vw, 7rem);
	}

	.rhead {
		margin-bottom: 2.5rem;
	}

	h2 {
		font-size: clamp(2.4rem, 5vw, 4rem);
		margin-top: 1rem;
	}

	h2 em {
		color: var(--accent);
	}

	.rgrid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(1.25rem, 2.6vw, 2.25rem);
	}

	@media (max-width: 860px) {
		.piece {
			grid-template-columns: 1fr;
		}
		.sticky {
			position: static;
		}
		.rgrid {
			grid-template-columns: 1fr 1fr;
		}
		.rgrid > :global(:nth-child(3)) {
			display: none;
		}
	}

	@media (max-width: 520px) {
		.rgrid {
			grid-template-columns: 1fr;
		}
		.rgrid > :global(:nth-child(3)) {
			display: block;
		}
	}
</style>
