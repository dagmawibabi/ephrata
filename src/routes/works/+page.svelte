<script lang="ts">
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import ArtCard from '#lib/components/ArtCard.svelte';
	import Masonry from '#lib/components/Masonry.svelte';
	import Counter from '#lib/components/Counter.svelte';
	import { artworks, series } from '#lib/artworks.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	type Sort = 'featured' | 'newest' | 'price-asc' | 'price-desc';

	let active = $state<string>(page.url.searchParams.get('series') ?? 'all');
	let onlyAvailable = $state(false);
	let sort = $state<Sort>('featured');

	const sold = $derived(new Set(data.sold));

	const shown = $derived.by(() => {
		let list = artworks.filter(
			(a) => (active === 'all' || a.series === active) && (!onlyAvailable || !sold.has(a.slug))
		);
		if (sort === 'newest') list = [...list].sort((a, b) => b.year - a.year);
		if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
		if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
		return list;
	});

	// key that changes whenever the result set changes, so the grid re-animates in
	const gridKey = $derived(`${active}-${onlyAvailable}-${sort}`);

	function pick(slug: string) {
		active = slug;
		const url = new URL(page.url.href);
		if (slug === 'all') url.searchParams.delete('series');
		else url.searchParams.set('series', slug);
		replaceState(url, {});
	}

	const countFor = (slug: string) => (slug === 'all' ? artworks.length : artworks.filter((a) => a.series === slug).length);
</script>

<svelte:head>
	<title>Works — {site.name}</title>
</svelte:head>

<section class="wrap">
	<header class="top">
		<span class="eyebrow dash">The collection</span>
		<div class="titlerow">
			<h1><span class="line"><span>Works</span></span></h1>
			<p class="total">
				<span class="big"><Counter value={artworks.length - sold.size} pad={2} /></span>
				<span>of {artworks.length} available<br />originals only</span>
			</p>
		</div>
	</header>

	<div class="toolbar">
		<div class="chips" role="group" aria-label="Series">
			{#each [{ slug: 'all', title: 'All' }, ...series] as s (s.slug)}
				<button class:on={active === s.slug} aria-pressed={active === s.slug} onclick={() => pick(s.slug)}>
					{s.title}<sup>{countFor(s.slug)}</sup>
				</button>
			{/each}
		</div>
		<div class="opts">
			<label class="switch">
				<input type="checkbox" bind:checked={onlyAvailable} />
				<span class="track"><span class="thumb"></span></span>
				Available only
			</label>
			<label class="select">
				<span class="sr-only">Sort</span>
				<select bind:value={sort}>
					<option value="featured">Featured</option>
					<option value="newest">Newest</option>
					<option value="price-asc">Price: low to high</option>
					<option value="price-desc">Price: high to low</option>
				</select>
			</label>
		</div>
	</div>

	{#if active !== 'all'}
		{@const s = series.find((x) => x.slug === active)}
		{#key active}
			<p class="blurb">{s?.blurb}</p>
		{/key}
	{/if}

	{#key gridKey}
		{#if shown.length}
			<Masonry items={shown} ratio={(a) => a.images[0].ratio} breakpoints={{ 0: 1, 560: 2, 980: 3, 1500: 4 }}>
				{#snippet item(art, _i, order)}
					<ArtCard {art} index={artworks.indexOf(art)} sold={sold.has(art.slug)} delay={Math.min(order, 8) * 70} eager={order < 4} />
				{/snippet}
			</Masonry>
		{:else}
			<p class="empty">Everything here has found a home. New work is coming — <a class="link" href="mailto:{site.email}">ask to be notified</a>.</p>
		{/if}
	{/key}
</section>

<style>
	.top {
		padding-top: clamp(2.5rem, 7vw, 5.5rem);
		margin-bottom: clamp(1.5rem, 4vw, 2.5rem);
	}

	.titlerow {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		flex-wrap: wrap;
		gap: 1rem 2rem;
	}

	h1 {
		font-size: clamp(4.5rem, 15vw, 13rem);
		line-height: 0.85;
		letter-spacing: -0.03em;
		margin-top: 1rem;
	}

	.total {
		display: flex;
		align-items: center;
		gap: 1rem;
		font-size: 0.8rem;
		color: var(--muted);
		line-height: 1.4;
		padding-bottom: 1rem;
		animation: fade-up 1s 0.4s var(--ease-out) both;
	}

	.big {
		font-family: var(--serif);
		font-size: 3.4rem;
		line-height: 1;
		color: var(--accent);
	}

	@keyframes fade-up {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}

	.toolbar {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		padding-block: 0.9rem;
		margin-bottom: 1.5rem;
		border-block: 1px solid var(--line);
		background: color-mix(in srgb, var(--paper) 88%, transparent);
		backdrop-filter: blur(14px);
		animation: fade-up 1s 0.3s var(--ease-out) both;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.chips button {
		border: 1px solid var(--line);
		background: none;
		color: var(--ink-2);
		font: inherit;
		font-size: 0.84rem;
		padding: 0.45rem 1rem;
		border-radius: 999px;
		cursor: pointer;
		transition:
			background 0.4s var(--ease),
			color 0.3s,
			border-color 0.3s;
	}

	.chips button:hover {
		border-color: var(--ink-2);
		color: var(--ink);
	}

	.chips button.on {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--paper);
	}

	sup {
		font-size: 0.62rem;
		margin-left: 0.3rem;
		opacity: 0.6;
	}

	.opts {
		display: flex;
		align-items: center;
		gap: 1.25rem;
		font-size: 0.84rem;
		color: var(--ink-2);
	}

	.switch {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		cursor: pointer;
	}

	.switch input {
		position: absolute;
		opacity: 0;
	}

	.track {
		position: relative;
		width: 34px;
		height: 20px;
		border-radius: 999px;
		border: 1px solid var(--line-2);
		transition:
			background 0.4s var(--ease),
			border-color 0.4s;
	}

	.thumb {
		position: absolute;
		top: 3px;
		left: 3px;
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: var(--ink-2);
		transition:
			transform 0.5s var(--ease-out),
			background 0.4s;
	}

	.switch input:checked + .track {
		background: var(--accent);
		border-color: var(--accent);
	}

	.switch input:checked + .track .thumb {
		transform: translateX(14px);
		background: var(--on-accent);
	}

	.switch input:focus-visible + .track {
		outline: 1.5px solid var(--accent);
		outline-offset: 2px;
	}

	select {
		appearance: none;
		font: inherit;
		font-size: 0.84rem;
		color: var(--ink);
		background: transparent
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23888' stroke-width='1.2'/%3E%3C/svg%3E")
			no-repeat right 0.9rem center;
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: 0.45rem 2.2rem 0.45rem 1rem;
		cursor: pointer;
	}

	select option {
		background: var(--paper);
		color: var(--ink);
	}

	.blurb {
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(1.4rem, 2.6vw, 2rem);
		color: var(--ink-2);
		max-width: 40ch;
		margin-bottom: 2rem;
		animation: fade-up 0.8s var(--ease-out) both;
	}

	.empty {
		font-family: var(--serif);
		font-size: 2rem;
		max-width: 26ch;
		padding-block: 3rem;
	}

</style>
