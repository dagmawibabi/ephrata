<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import { onNavigate } from '$app/navigation';
	import { site } from '#lib/site.ts';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let y = $state(0);
	let lastY = 0;
	let hidden = $state(false);
	let menuOpen = $state(false);

	const nav = [
		{ href: '/', label: 'Home' },
		{ href: '/works', label: 'Works' },
		{ href: '/about', label: 'About' }
	];

	// Gentle cross-fade between pages where the browser supports View Transitions
	onNavigate((navigation) => {
		menuOpen = false;
		if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	function onscroll() {
		y = window.scrollY;
		// hide the header while scrolling down, bring it back on the way up
		hidden = !menuOpen && y > 400 && y > lastY;
		lastY = y;
	}

	// The studio (login and orders) has its own chrome
	const isStudio = $derived(page.url.pathname.startsWith('/studio'));

	const isActive = (href: string) => (href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href));
</script>

<svelte:window {onscroll} />

<svelte:head>
	<title>{site.name} — {site.tagline}</title>
	<meta name="description" content="Original paintings by {site.name}. View the collection and buy directly from the artist." />
</svelte:head>

{#if isStudio}
	{@render children()}
{:else}
<div class="progress" aria-hidden="true"></div>

<header class:scrolled={y > 12} class:hidden class:open={menuOpen}>
	<div class="wrap bar">
		<a href="/" class="mark" aria-label="{site.name}, home">
			{site.name}<span class="dot">.</span>
		</a>

		<nav aria-label="Main">
			{#each nav as item, i}
				<a href={item.href} class:active={isActive(item.href)} style:--i={i}>
					<span class="label"><span>{item.label}</span></span>
				</a>
			{/each}
		</nav>

		<div class="right">
			<a href="mailto:{site.email}" class="talk">Let’s talk</a>
			<ThemeToggle />
			<button class="menu" aria-expanded={menuOpen} aria-label="Menu" onclick={() => (menuOpen = !menuOpen)}>
				<span></span><span></span>
			</button>
		</div>
	</div>
</header>

<main>
	{@render children()}
</main>

<footer>
	<div class="wrap cta">
		<span class="eyebrow dash">Commissions & enquiries</span>
		<a href="mailto:{site.email}" class="huge">
			<span>Let’s make</span>
			<span><em>something.</em> <span class="arrow">↗</span></span>
		</a>
	</div>
	<div class="wrap foot">
		<div class="sign">
			<span class="name">{site.name}</span>
			<p>Original paintings, sold directly by the artist. Each piece is one of a kind.</p>
		</div>
		<div class="cols">
			<div>
				<span class="eyebrow">Explore</span>
				<a href="/works" class="link">All works</a>
				<a href="/about" class="link">About</a>
			</div>
			<div>
				<span class="eyebrow">Contact</span>
				<a href="mailto:{site.email}" class="link">{site.email}</a>
				<a href={site.instagram} class="link" target="_blank" rel="noreferrer">Instagram</a>
			</div>
			<div>
				<span class="eyebrow">Studio</span>
				<span>{site.location}</span>
			</div>
		</div>
	</div>
	<div class="wrap legal">
		<span>© {new Date().getFullYear()} {site.name}. All works and images are the artist’s own.</span>
		<span>Payments verified by verify.et</span>
	</div>
</footer>

<button class="top" class:show={y > 900} onclick={() => window.scrollTo({ top: 0 })} aria-label="Back to top">↑</button>
{/if}

<style>
	/* Scroll progress, driven by CSS scroll timelines where supported */
	.progress {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 1.5px;
		z-index: 60;
		background: var(--accent);
		transform-origin: left;
		transform: scaleX(0);
		animation: grow linear both;
		animation-timeline: scroll(root);
	}

	@supports not (animation-timeline: scroll()) {
		.progress {
			display: none;
		}
	}

	@keyframes grow {
		to {
			transform: scaleX(1);
		}
	}

	header {
		position: sticky;
		top: 0;
		z-index: 50;
		border-bottom: 1px solid transparent;
		transition:
			background 0.4s var(--ease),
			border-color 0.4s var(--ease),
			transform 0.6s var(--ease-out);
	}

	header.hidden {
		transform: translateY(-100%);
	}

	header.scrolled,
	header.open {
		background: color-mix(in srgb, var(--paper) 78%, transparent);
		backdrop-filter: blur(16px) saturate(1.3);
		-webkit-backdrop-filter: blur(16px) saturate(1.3);
		border-bottom-color: var(--line);
	}

	.bar {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		height: 4.75rem;
	}

	.mark {
		justify-self: start;
		font-family: var(--serif);
		font-size: 1.75rem;
		font-style: italic;
		line-height: 1;
		animation: drop 0.9s var(--ease-out) both;
	}

	.dot {
		color: var(--accent);
		display: inline-block;
		transition: transform 0.5s var(--ease-out);
	}

	.mark:hover .dot {
		transform: translateY(-6px);
	}

	nav {
		display: flex;
		gap: 0.25rem;
		padding: 0.3rem;
		border: 1px solid var(--line);
		border-radius: 999px;
		font-size: 0.86rem;
	}

	nav a {
		position: relative;
		padding: 0.4rem 1rem;
		border-radius: 999px;
		color: var(--ink-2);
		transition:
			color 0.3s,
			background 0.4s var(--ease);
		animation: drop 0.9s var(--ease-out) both;
		animation-delay: calc(var(--i) * 70ms + 100ms);
	}

	/* text rolls up on hover: the copy below (text-shadow) slides into place */
	.label {
		display: inline-block;
		overflow: hidden;
		vertical-align: top;
		height: 1.4em;
		line-height: 1.4;
	}

	.label > span {
		display: block;
		text-shadow: 0 1.4em 0 currentColor;
		transition: transform 0.55s var(--ease-out);
	}

	nav a:hover .label > span {
		transform: translateY(-1.4em);
	}

	nav a.active {
		background: var(--ink);
		color: var(--paper);
	}

	.right {
		justify-self: end;
		display: flex;
		align-items: center;
		gap: 1rem;
		animation: drop 0.9s 0.3s var(--ease-out) both;
	}

	.talk {
		font-size: 0.86rem;
		color: var(--ink-2);
		transition: color 0.3s;
	}

	.talk:hover {
		color: var(--accent);
	}

	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-10px);
		}
	}

	.menu {
		display: none;
		width: 40px;
		height: 40px;
		border: 0;
		background: none;
		cursor: pointer;
		position: relative;
	}

	.menu span {
		position: absolute;
		left: 10px;
		right: 10px;
		height: 1.5px;
		background: var(--ink);
		transition: transform 0.4s var(--ease-out);
	}

	.menu span:first-child {
		top: 16px;
	}
	.menu span:last-child {
		top: 23px;
	}

	.open .menu span:first-child {
		transform: translateY(3.5px) rotate(45deg);
	}
	.open .menu span:last-child {
		transform: translateY(-3.5px) rotate(-45deg);
	}

	@media (max-width: 760px) {
		.bar {
			grid-template-columns: 1fr auto;
		}
		.menu {
			display: block;
		}
		.talk {
			display: none;
		}
		.right {
			gap: 0.5rem;
		}
		nav {
			position: absolute;
			top: 4.75rem;
			left: 0;
			right: 0;
			height: calc(100dvh - 4.75rem);
			flex-direction: column;
			gap: 0;
			padding: 1.5rem var(--gutter);
			border: 0;
			border-radius: 0;
			background: var(--paper);
			visibility: hidden;
			opacity: 0;
			transition:
				opacity 0.4s var(--ease),
				visibility 0.4s;
		}
		.open nav {
			visibility: visible;
			opacity: 1;
		}
		nav a {
			font-family: var(--serif);
			font-size: 3rem;
			padding: 0.3rem 0;
			color: var(--ink);
			border-radius: 0;
			border-bottom: 1px solid var(--line);
			animation: none;
			transform: translateY(16px);
			opacity: 0;
			transition:
				transform 0.6s var(--ease-out),
				opacity 0.6s var(--ease-out);
			transition-delay: calc(var(--i) * 60ms);
		}
		.open nav a {
			transform: none;
			opacity: 1;
		}
		nav a.active {
			background: none;
			color: var(--accent);
		}
		.label {
			height: auto;
		}
		.label > span {
			text-shadow: none;
		}
		nav a:hover .label > span {
			transform: none;
		}
	}

	main {
		min-height: 70vh;
	}

	/* Footer */
	footer {
		margin-top: clamp(6rem, 14vw, 12rem);
		background: var(--paper-2);
		border-top: 1px solid var(--line);
		padding-top: clamp(4rem, 9vw, 7rem);
	}

	.cta {
		padding-bottom: clamp(4rem, 8vw, 6rem);
		border-bottom: 1px solid var(--line);
	}

	.huge {
		display: block;
		margin-top: 1.5rem;
		font-family: var(--serif);
		font-size: clamp(3.4rem, 11vw, 10rem);
		line-height: 0.92;
		letter-spacing: -0.02em;
	}

	.huge > span {
		display: block;
	}

	.huge em {
		color: var(--accent);
	}

	.arrow {
		display: inline-block;
		font-family: var(--sans);
		font-size: 0.4em;
		vertical-align: middle;
		transition: transform 0.6s var(--ease-out);
	}

	.huge:hover .arrow {
		transform: translate(0.15em, -0.15em) rotate(0deg);
	}

	.foot {
		display: flex;
		justify-content: space-between;
		gap: 3rem;
		flex-wrap: wrap;
		padding-block: 3.5rem;
	}

	.name {
		display: block;
		font-family: var(--serif);
		font-style: italic;
		font-size: 2.4rem;
		line-height: 1;
		margin-bottom: 0.9rem;
	}

	.sign p {
		color: var(--muted);
		max-width: 34ch;
		font-size: 0.9rem;
	}

	.cols {
		display: flex;
		flex-wrap: wrap;
		gap: clamp(2rem, 6vw, 5rem);
	}

	.cols div {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.45rem;
		font-size: 0.9rem;
	}

	.cols .eyebrow {
		margin-bottom: 0.4rem;
	}

	.legal {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		padding-block: 1.5rem;
		border-top: 1px solid var(--line);
		font-size: 0.75rem;
		color: var(--muted);
	}

	.top {
		position: fixed;
		right: clamp(1rem, 3vw, 2rem);
		bottom: clamp(1rem, 3vw, 2rem);
		z-index: 40;
		width: 46px;
		height: 46px;
		border-radius: 50%;
		border: 1px solid var(--line-2);
		background: color-mix(in srgb, var(--paper) 80%, transparent);
		backdrop-filter: blur(10px);
		color: var(--ink);
		cursor: pointer;
		opacity: 0;
		transform: translateY(12px);
		pointer-events: none;
		transition:
			opacity 0.4s var(--ease),
			transform 0.5s var(--ease-out),
			border-color 0.3s;
	}

	.top.show {
		opacity: 1;
		transform: none;
		pointer-events: auto;
	}

	.top:hover {
		border-color: var(--accent);
		transform: translateY(-3px);
	}
</style>
