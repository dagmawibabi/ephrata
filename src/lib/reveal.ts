import type { Attachment } from 'svelte/attachments';

/** Fades an element in the first time it scrolls into view. Usage: <div {@attach reveal()}> */
export function reveal(delay = 0): Attachment<HTMLElement> {
	return (node) => {
		node.classList.add('reveal');
		node.style.transitionDelay = `${delay}ms`;
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.isIntersecting) {
						node.classList.add('in');
						io.disconnect();
					}
				}
			},
			{ rootMargin: '0px 0px -8% 0px' }
		);
		io.observe(node);
		return () => io.disconnect();
	};
}
