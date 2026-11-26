<script lang="ts">
	import { getSeries, type Artwork } from '#lib/artworks.ts';
	import { formatPrice } from '#lib/format.ts';
	import { reveal } from '#lib/reveal.ts';

	let {
		art,
		sold = false,
		index,
		delay = 0,
		eager = false,
		crop
	}: {
		art: Artwork;
		sold?: boolean;
		index?: number;
		delay?: number;
		eager?: boolean;
		/** force an aspect ratio (cropped with object-fit) instead of the image's own */
		crop?: number;
	} = $props();

	const img = $derived(art.images[0]);
	let loaded = $state(false);

	// Images already in cache fire load before hydration; catch those too.
	const whenLoaded = (node: HTMLImageElement) => {
		if (node.complete && node.naturalWidth) loaded = true;
	};
</script>

<a href="/works/{art.slug}" class="card" class:sold {@attach reveal(delay)}>
	<div class="frame" style:aspect-ratio={crop ?? img.ratio}>
		<img
			src={img.src}
			alt={img.alt}
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			class:loaded
			onload={() => (loaded = true)}
			{@attach whenLoaded}
		/>
		<div class="veil" aria-hidden="true">
			<span class="chip">View <span class="arr">→</span></span>
		</div>
		{#if sold}<span class="tag">Sold</span>{/if}
	</div>
	<div class="meta">
		<div class="left">
			<span class="kicker">
				{#if index !== undefined}<span class="num">{String(index + 1).padStart(2, '0')}</span>{/if}
				{getSeries(art.series)?.title} · {art.year}
			</span>
			<h3>{art.title}</h3>
		</div>
		<span class="price">{sold ? 'Sold' : formatPrice(art.price)}</span>
	</div>
</a>

<style>
	.card {
		display: block;
	}

	.frame {
		position: relative;
		overflow: hidden;
		background: var(--paper-2);
		border-radius: var(--radius);
	}

	/* soft shimmer while the image loads */
	.frame::before {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(100deg, transparent 30%, color-mix(in srgb, var(--ink) 5%, transparent) 50%, transparent 70%);
		background-size: 250% 100%;
		animation: shimmer 1.6s linear infinite;
	}

	@keyframes shimmer {
		from {
			background-position: 150% 0;
		}
		to {
			background-position: -100% 0;
		}
	}

	.frame img {
		position: relative;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0;
		transform: scale(1.06);
		transition:
			opacity 0.9s var(--ease),
			transform 1.6s var(--ease-out),
			filter 0.8s var(--ease);
	}

	.frame img.loaded {
		opacity: 1;
		transform: none;
	}

	.card:hover .frame img.loaded {
		transform: scale(1.04);
	}

	.sold .frame img.loaded {
		filter: saturate(0.55) brightness(0.85);
	}

	.card.sold:hover .frame img.loaded {
		filter: none;
	}

	.veil {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: flex-end;
		justify-content: flex-end;
		padding: 1rem;
		background: linear-gradient(to top, rgb(0 0 0 / 0.35), transparent 45%);
		opacity: 0;
		transition: opacity 0.5s var(--ease);
	}

	.card:hover .veil,
	.card:focus-visible .veil {
		opacity: 1;
	}

	.chip {
		display: inline-flex;
		gap: 0.4em;
		padding: 0.45rem 0.9rem;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.92);
		color: #111;
		font-size: 0.78rem;
		transform: translateY(8px);
		transition: transform 0.6s var(--ease-out);
	}

	.card:hover .chip {
		transform: none;
	}

	.arr {
		transition: transform 0.5s var(--ease-out);
	}

	.card:hover .arr {
		transform: translateX(3px);
	}

	.tag {
		position: absolute;
		top: 0.9rem;
		left: 0.9rem;
		padding: 0.28rem 0.65rem;
		border-radius: 999px;
		background: rgb(14 13 11 / 0.7);
		backdrop-filter: blur(8px);
		color: #efe9df;
		font-size: 0.66rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.meta {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		gap: 1rem;
		padding-top: 0.95rem;
	}

	.kicker {
		display: flex;
		gap: 0.6rem;
		font-size: 0.7rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--muted);
		margin-bottom: 0.3rem;
	}

	.num {
		font-variant-numeric: tabular-nums;
		color: var(--accent);
	}

	h3 {
		font-size: clamp(1.45rem, 2vw, 1.85rem);
		transition: color 0.4s var(--ease);
	}

	.card:hover h3 {
		color: var(--accent);
	}

	.price {
		font-size: 0.86rem;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
		color: var(--ink-2);
		padding-bottom: 0.25rem;
	}

	.sold .price {
		color: var(--muted);
	}
</style>
