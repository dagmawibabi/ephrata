<script lang="ts">
	import { reveal } from '#lib/reveal.ts';

	let { items }: { items: { q: string; a: string }[] } = $props();
</script>

<div class="faq">
	{#each items as { q, a }, i}
		<details {@attach reveal(i * 60)}>
			<summary>
				<span class="q">{q}</span>
				<span class="icon" aria-hidden="true"></span>
			</summary>
			<p>{a}</p>
		</details>
	{/each}
</div>

<style>
	.faq {
		border-top: 1px solid var(--line);
	}

	details {
		border-bottom: 1px solid var(--line);
	}

	/* smooth open/close where supported (Chromium) */
	details::details-content {
		block-size: 0;
		overflow: hidden;
		transition:
			block-size 0.5s var(--ease-out),
			content-visibility 0.5s allow-discrete;
	}

	details[open]::details-content {
		block-size: auto;
	}

	summary {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1.5rem;
		padding-block: 1.4rem;
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	.q {
		font-family: var(--serif);
		font-size: clamp(1.35rem, 2.2vw, 1.75rem);
		line-height: 1.15;
		transition:
			color 0.3s,
			transform 0.5s var(--ease-out);
	}

	summary:hover .q {
		color: var(--accent);
		transform: translateX(6px);
	}

	.icon {
		position: relative;
		flex: none;
		width: 14px;
		height: 14px;
	}

	.icon::before,
	.icon::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		height: 1px;
		background: var(--ink);
		transition: transform 0.5s var(--ease-out);
	}

	.icon::after {
		transform: rotate(90deg);
	}

	details[open] .icon::after {
		transform: rotate(0deg);
	}

	details[open] .icon::before {
		transform: rotate(180deg);
	}

	p {
		max-width: 62ch;
		padding-bottom: 1.5rem;
		color: var(--ink-2);
	}
</style>
