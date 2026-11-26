<script lang="ts">
	let { words, speed = 40 }: { words: string[]; speed?: number } = $props();
</script>

<div class="marquee" style:--dur="{speed}s" aria-hidden="true">
	<div class="track">
		{#each [0, 1] as copy (copy)}
			<div class="set">
				{#each words as w, i}
					<span class="word" class:it={i % 2 === 1}>{w}</span>
					<span class="star">✦</span>
				{/each}
			</div>
		{/each}
	</div>
</div>

<style>
	.marquee {
		overflow: hidden;
		border-block: 1px solid var(--line);
		padding-block: clamp(1rem, 2.5vw, 1.6rem);
		mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
	}

	.track {
		display: flex;
		width: max-content;
		animation: slide var(--dur) linear infinite;
	}

	.marquee:hover .track {
		animation-play-state: paused;
	}

	.set {
		display: flex;
		align-items: center;
		gap: clamp(1.25rem, 3vw, 2.5rem);
		padding-right: clamp(1.25rem, 3vw, 2.5rem);
	}

	.word {
		font-family: var(--serif);
		font-size: clamp(1.8rem, 4.5vw, 3.6rem);
		line-height: 1;
		white-space: nowrap;
		color: var(--ink);
	}

	.word.it {
		font-style: italic;
		color: var(--muted);
	}

	.star {
		font-size: 0.9rem;
		color: var(--accent);
		animation: spin 8s linear infinite;
	}

	@keyframes slide {
		to {
			transform: translateX(-50%);
		}
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
