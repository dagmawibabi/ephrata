import type { Attachment } from 'svelte/attachments';

/**
 * Moves an element slightly as it passes through the viewport.
 * strength is in px at the viewport edges (positive = moves slower than the page).
 */
export function parallax(strength = 40): Attachment<HTMLElement> {
	return (node) => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let frame = 0;
		const update = () => {
			frame = 0;
			const r = node.getBoundingClientRect();
			const vh = window.innerHeight;
			if (r.bottom < -200 || r.top > vh + 200) return;
			// -1 when the element's centre is at the bottom of the screen, +1 at the top
			const p = 1 - (r.top + r.height / 2) / (vh / 2);
			node.style.translate = `0 ${(p * strength).toFixed(1)}px`;
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	};
}
