<script lang="ts">
	import { untrack } from 'svelte';
	/** A number that counts up the first time it scrolls into view. */
	let { value, duration = 1400, pad = 0 }: { value: number; duration?: number; pad?: number } = $props();

	let shown = $state(untrack(() => value));

	const run = (node: HTMLElement) => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		shown = 0;
		const io = new IntersectionObserver(([e]) => {
			if (!e.isIntersecting) return;
			io.disconnect();
			const start = performance.now();
			const tick = (t: number) => {
				const p = Math.min(1, (t - start) / duration);
				shown = Math.round(value * (1 - Math.pow(1 - p, 4)));
				if (p < 1) requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		});
		io.observe(node);
		return () => io.disconnect();
	};
</script>

<span {@attach run} class="counter">{String(shown).padStart(pad, '0')}</span>

<style>
	.counter {
		font-variant-numeric: tabular-nums;
	}
</style>
