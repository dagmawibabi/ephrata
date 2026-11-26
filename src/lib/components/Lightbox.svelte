<script lang="ts">
	import type { ArtworkImage } from '#lib/artworks.ts';
	import { fade } from 'svelte/transition';

	let {
		images,
		index = $bindable(0),
		open = $bindable(false),
		title
	}: { images: ArtworkImage[]; index?: number; open?: boolean; title: string } = $props();

	const prev = () => (index = (index - 1 + images.length) % images.length);
	const next = () => (index = (index + 1) % images.length);

	function onkeydown(e: KeyboardEvent) {
		if (!open) return;
		if (e.key === 'Escape') open = false;
		if (e.key === 'ArrowLeft') prev();
		if (e.key === 'ArrowRight') next();
	}

	const focus = (node: HTMLElement) => node.focus();
</script>

<svelte:window {onkeydown} />

{#if open}
	<div class="lightbox" role="dialog" aria-modal="true" aria-label={title} tabindex="-1" transition:fade={{ duration: 300 }} {@attach focus}>
		<button class="bg" onclick={() => (open = false)} aria-label="Close"></button>
		{#key index}
			<figure in:fade={{ duration: 400 }}>
				<img src={images[index].src} alt={images[index].alt} />
				<figcaption>{title}{images[index].caption ? ` — ${images[index].caption}` : ''} · {index + 1}/{images.length}</figcaption>
			</figure>
		{/key}
		<button class="close" onclick={() => (open = false)} aria-label="Close">×</button>
		{#if images.length > 1}
			<button class="nav l" onclick={prev} aria-label="Previous image">←</button>
			<button class="nav r" onclick={next} aria-label="Next image">→</button>
		{/if}
	</div>
{/if}

<style>
	.lightbox {
		position: fixed;
		inset: 0;
		z-index: 150;
		display: grid;
		place-items: center;
		padding: clamp(1rem, 5vw, 4rem);
	}

	.bg {
		position: absolute;
		inset: 0;
		border: 0;
		background: rgb(8 7 6 / 0.95);
		backdrop-filter: blur(6px);
		cursor: zoom-out;
	}

	figure {
		position: relative;
		margin: 0;
		display: grid;
		gap: 0.9rem;
		justify-items: center;
		max-height: 100%;
		pointer-events: none;
	}

	img {
		max-width: min(100%, 1200px);
		max-height: calc(100vh - 8rem);
		object-fit: contain;
		box-shadow: 0 40px 80px -30px rgb(0 0 0 / 0.9);
		animation: zoom 0.6s var(--ease-out);
	}

	@keyframes zoom {
		from {
			transform: scale(0.96);
		}
	}

	figcaption {
		font-size: 0.8rem;
		color: rgb(239 233 223 / 0.6);
	}

	button:not(.bg) {
		position: absolute;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		border: 1px solid rgb(239 233 223 / 0.2);
		background: rgb(14 13 11 / 0.4);
		color: #efe9df;
		font-size: 1.1rem;
		cursor: pointer;
		transition:
			background 0.3s,
			transform 0.4s var(--ease-out);
	}

	button:not(.bg):hover {
		background: rgb(239 233 223 / 0.12);
	}

	.close {
		top: 1rem;
		right: 1rem;
		font-size: 1.6rem !important;
	}

	.close:hover {
		transform: rotate(90deg);
	}

	.nav {
		top: 50%;
		translate: 0 -50%;
	}

	.l {
		left: 1rem;
	}
	.r {
		right: 1rem;
	}

	.l:hover {
		transform: translateX(-3px);
	}
	.r:hover {
		transform: translateX(3px);
	}
</style>
