<script lang="ts">
	import ArtCard from '#lib/components/ArtCard.svelte';
	import Masonry from '#lib/components/Masonry.svelte';
	import Marquee from '#lib/components/Marquee.svelte';
	import Counter from '#lib/components/Counter.svelte';
	import Faq from '#lib/components/Faq.svelte';
	import { artworks, series } from '#lib/artworks.ts';
	import { site } from '#lib/site.ts';
	import { faq, marqueeWords } from '#lib/content.ts';
	import { reveal } from '#lib/reveal.ts';
	import { parallax } from '#lib/parallax.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const sold = $derived(new Set(data.sold));
	const available = $derived(artworks.filter((a) => !sold.has(a.slug)).length);
	const featured = artworks.slice(0, 9);
	const [hero, second] = [artworks[0], artworks[1]];
	const seriesCover = (slug: string) => artworks.find((a) => a.series === slug)!.images[0];
	const seriesCount = (slug: string) => artworks.filter((a) => a.series === slug).length;
</script>

<!-- Hero -->
<section class="hero wrap">
	<div class="intro">
		<span class="eyebrow dash">{site.tagline} · {site.location}</span>
		<h1>
			<span class="line" style:--i="0"><span>Colour that</span></span>
			<span class="line" style:--i="1"><span><em>refuses to</em></span></span>
			<span class="line" style:--i="2"><span><em>sit still.</em></span></span>
		</h1>
		<p class="lede">
			I paint faces, animals and feeling — loud colour, quiet detail. Every piece here is an original, sold
			directly from my studio.
		</p>
		<div class="actions">
			<a href="/works" class="btn">View the collection <span class="arr">→</span></a>
			<a href="/about" class="btn ghost">About me</a>
		</div>
		<div class="mini">
			<div><strong><Counter value={artworks.length} pad={2} /></strong><span>Originals</span></div>
			<div><strong><Counter value={available} pad={2} /></strong><span>Available</span></div>
			<div><strong><Counter value={series.length} pad={2} /></strong><span>Series</span></div>
		</div>
	</div>

	<div class="stage">
		<a href="/works/{hero.slug}" class="main" {@attach parallax(-24)}>
			<img src={hero.images[0].src} alt={hero.images[0].alt} fetchpriority="high" />
		</a>
		<a href="/works/{second.slug}" class="float" {@attach parallax(50)}>
			<img src={second.images[0].src} alt={second.images[0].alt} />
		</a>
		<div class="badge" aria-hidden="true">
			<svg viewBox="0 0 100 100">
				<defs><path id="circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
				<text><textPath href="#circle">Original · Signed · One of a kind · </textPath></text>
			</svg>
			<span>✦</span>
		</div>
		<span class="caption"><em>{hero.title}</em>, {hero.year}</span>
	</div>

	<a href="#works" class="scroll" aria-label="Scroll to works"><span></span></a>
</section>

<div class="marquee-wrap">
	<Marquee words={marqueeWords} />
</div>

<!-- Works -->
<section class="works wrap" id="works" aria-labelledby="works-title">
	<div class="head">
		<div {@attach reveal()}>
			<span class="eyebrow dash">Available works</span>
			<h2 id="works-title">Selected <em>paintings</em></h2>
		</div>
		<p {@attach reveal(100)}>A rotating selection from the studio. Each piece is one of a kind — once it’s gone, it’s gone.</p>
	</div>

	<Masonry items={featured} ratio={(a) => a.images[0].ratio}>
		{#snippet item(art, i, order)}
			<ArtCard {art} index={i} sold={sold.has(art.slug)} delay={(order % 3) * 90} eager={i < 3} />
		{/snippet}
	</Masonry>

	<div class="more" {@attach reveal()}>
		<a href="/works" class="btn ghost">See all {artworks.length} works <span class="arr">→</span></a>
	</div>
</section>

<!-- Series -->
<section class="series" aria-labelledby="series-title">
	<div class="wrap">
		<div class="head">
			<div {@attach reveal()}>
				<span class="eyebrow dash">Series</span>
				<h2 id="series-title">Three ways <em>of looking</em></h2>
			</div>
		</div>
		<div class="rail">
			{#each series as s, i (s.slug)}
				{@const cover = seriesCover(s.slug)}
				<a href="/works?series={s.slug}" class="scard" {@attach reveal(i * 110)}>
					<div class="sframe">
						<img src={cover.src} alt="" loading="lazy" />
						<span class="count">{String(seriesCount(s.slug)).padStart(2, '0')} works</span>
					</div>
					<div class="sbody">
						<span class="snum">0{i + 1}</span>
						<h3>{s.title}</h3>
						<p>{s.blurb}</p>
						<span class="go">Explore <span class="arr">→</span></span>
					</div>
				</a>
			{/each}
		</div>
	</div>
</section>

<!-- Statement -->
<section class="statement wrap">
	<div class="portrait" {@attach reveal()}>
		<div class="pframe">
			<img src="/img/portrait.jpg" alt="Portrait of {site.name}" loading="lazy" {@attach parallax(-18)} />
		</div>
		<span class="sig">{site.name}</span>
	</div>
	<div class="words">
		<span class="eyebrow dash" {@attach reveal()}>The artist</span>
		<blockquote {@attach reveal(80)}>
			“I want people to feel something before they understand it. The colour comes first — the meaning
			<em>catches up later.</em>”
		</blockquote>
		<div {@attach reveal(160)}>
			<a href="/about" class="btn ghost">Read my story <span class="arr">→</span></a>
		</div>
	</div>
</section>

<!-- How to buy -->
<section class="buy wrap" aria-labelledby="buy-title">
	<div class="head">
		<div {@attach reveal()}>
			<span class="eyebrow dash">Buying a painting</span>
			<h2 id="buy-title">Simple, direct, <em>local.</em></h2>
		</div>
	</div>
	<ol class="steps">
		{#each [
			['Choose a piece', 'Every painting is one of a kind. Once it’s bought, it’s marked sold for everyone.'],
			['Pay by bank or telebirr', 'Send the amount to the account shown at checkout, straight from your banking app.'],
			['Paste your reference', 'Your payment is checked with the bank in seconds and the painting is reserved for you.']
		] as [title, text], i}
			<li {@attach reveal(i * 110)}>
				<span class="n">0{i + 1}</span>
				<h3>{title}</h3>
				<p>{text}</p>
			</li>
		{/each}
	</ol>
</section>

<!-- FAQ -->
<section class="faq wrap" aria-labelledby="faq-title">
	<div class="fhead" {@attach reveal()}>
		<span class="eyebrow dash">Questions</span>
		<h2 id="faq-title">Good to <em>know</em></h2>
		<p>Anything else? <a class="link" href="mailto:{site.email}">Write to me</a>.</p>
	</div>
	<Faq items={faq} />
</section>

<style>
	em {
		color: var(--accent);
	}

	h2 {
		font-size: clamp(2.6rem, 6vw, 5rem);
		margin-top: 1rem;
	}

	.head {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		flex-wrap: wrap;
		gap: 1.5rem 3rem;
		margin-bottom: clamp(2.5rem, 6vw, 4.5rem);
	}

	.head > p {
		max-width: 36ch;
		color: var(--ink-2);
		font-size: 0.95rem;
	}

	/* Hero */
	.hero {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
		gap: clamp(2rem, 6vw, 6rem);
		align-items: center;
		min-height: calc(100svh - 4.75rem);
		padding-block: clamp(2rem, 5vw, 4rem) clamp(4rem, 8vw, 6rem);
	}

	h1 {
		font-size: clamp(3.6rem, 9vw, 8.6rem);
		line-height: 0.92;
		letter-spacing: -0.025em;
		margin: 1.75rem 0 2rem;
	}

	.lede {
		max-width: 40ch;
		font-size: 1.06rem;
		color: var(--ink-2);
		animation: rise 1.2s 0.45s var(--ease-out) both;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 2.25rem;
		animation: rise 1.2s 0.55s var(--ease-out) both;
	}

	.mini {
		display: flex;
		gap: clamp(1.5rem, 4vw, 3rem);
		margin-top: clamp(2.5rem, 5vw, 4rem);
		padding-top: 1.5rem;
		border-top: 1px solid var(--line);
		max-width: 460px;
		animation: rise 1.2s 0.65s var(--ease-out) both;
	}

	.mini div {
		display: grid;
	}

	.mini strong {
		font-family: var(--serif);
		font-weight: 400;
		font-size: 2.2rem;
		line-height: 1;
	}

	.mini span {
		font-size: 0.72rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--muted);
		margin-top: 0.35rem;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(24px);
		}
	}

	.stage {
		position: relative;
		padding: 0 10% 12% 0;
	}

	.main {
		display: block;
		animation: unveil 1.6s 0.1s var(--ease-out) both;
	}

	.main img {
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: 50% 30%;
		box-shadow: var(--shadow);
	}

	.float {
		position: absolute;
		right: 0;
		bottom: 0;
		width: 38%;
		animation:
			unveil 1.6s 0.5s var(--ease-out) both,
			bob 7s 2s ease-in-out infinite;
	}

	.float img {
		width: 100%;
		aspect-ratio: 3 / 4;
		object-fit: cover;
		object-position: 50% 30%;
		outline: 8px solid var(--paper);
		box-shadow: var(--shadow);
		transition: transform 0.8s var(--ease-out);
	}

	.float:hover img {
		transform: rotate(-2deg) scale(1.03);
	}

	@keyframes unveil {
		from {
			opacity: 0;
			clip-path: inset(12% 0 12% 0);
			transform: scale(1.04);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}

	@keyframes bob {
		50% {
			transform: translateY(-10px);
		}
	}

	.badge {
		position: absolute;
		left: -46px;
		bottom: 18%;
		width: 112px;
		height: 112px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--paper);
		border: 1px solid var(--line);
		animation: rise 1.2s 0.9s var(--ease-out) both;
	}

	.badge svg {
		position: absolute;
		inset: 6px;
		animation: spin 22s linear infinite;
	}

	.badge text {
		font-family: var(--sans);
		font-size: 8.6px;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		fill: var(--ink-2);
	}

	.badge span {
		color: var(--accent);
		font-size: 1.1rem;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.caption {
		position: absolute;
		left: 0;
		bottom: 4%;
		font-size: 0.8rem;
		color: var(--muted);
		animation: rise 1.2s 1s var(--ease-out) both;
	}

	.caption em {
		font-family: var(--serif);
		font-size: 1.05rem;
		color: var(--ink);
	}

	.scroll {
		position: absolute;
		left: 50%;
		bottom: 1.25rem;
		width: 22px;
		height: 36px;
		border: 1px solid var(--line-2);
		border-radius: 999px;
		translate: -50% 0;
		animation: rise 1s 1.2s var(--ease-out) both;
	}

	.scroll span {
		position: absolute;
		left: 50%;
		top: 7px;
		width: 2px;
		height: 6px;
		border-radius: 2px;
		background: var(--ink);
		translate: -50% 0;
		animation: wheel 2s ease-in-out infinite;
	}

	@keyframes wheel {
		0% {
			opacity: 0;
			transform: translateY(0);
		}
		30% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translateY(12px);
		}
	}

	.marquee-wrap {
		margin-top: clamp(1rem, 3vw, 2rem);
	}

	/* Works */
	.works {
		padding-top: clamp(5rem, 12vw, 9rem);
	}

	.more {
		display: flex;
		justify-content: center;
		margin-top: clamp(3rem, 7vw, 5rem);
	}

	/* Series */
	.series {
		margin-top: clamp(6rem, 14vw, 11rem);
		padding-block: clamp(4rem, 10vw, 7rem);
		background: var(--paper-2);
		border-block: 1px solid var(--line);
	}

	.rail {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(1rem, 2.5vw, 2rem);
	}

	.scard {
		display: flex;
		flex-direction: column;
		background: var(--card);
		border: 1px solid var(--line);
		transition:
			border-color 0.5s var(--ease),
			transform 0.7s var(--ease-out);
	}

	.scard:hover {
		border-color: var(--line-2);
		transform: translateY(-6px);
	}

	.sframe {
		position: relative;
		overflow: hidden;
		aspect-ratio: 4 / 3;
	}

	.sframe img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 30%;
		transition: transform 1.4s var(--ease-out);
	}

	.scard:hover .sframe img {
		transform: scale(1.06);
	}

	.count {
		position: absolute;
		top: 0.9rem;
		right: 0.9rem;
		padding: 0.28rem 0.7rem;
		border-radius: 999px;
		background: rgb(14 13 11 / 0.6);
		backdrop-filter: blur(8px);
		color: #efe9df;
		font-size: 0.7rem;
		letter-spacing: 0.08em;
	}

	.sbody {
		padding: 1.5rem 1.5rem 1.75rem;
		display: grid;
		gap: 0.5rem;
	}

	.snum {
		font-size: 0.72rem;
		color: var(--accent);
		letter-spacing: 0.12em;
	}

	.sbody h3 {
		font-size: 2.4rem;
	}

	.sbody p {
		color: var(--ink-2);
		font-size: 0.92rem;
	}

	.go {
		margin-top: 0.75rem;
		font-size: 0.85rem;
		color: var(--ink-2);
		transition: color 0.3s;
	}

	.go .arr {
		display: inline-block;
		transition: transform 0.5s var(--ease-out);
	}

	.scard:hover .go {
		color: var(--accent);
	}

	.scard:hover .go .arr {
		transform: translateX(4px);
	}

	/* Statement */
	.statement {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
		gap: clamp(2rem, 8vw, 8rem);
		align-items: center;
		padding-top: clamp(6rem, 14vw, 11rem);
	}

	.portrait {
		position: relative;
	}

	.pframe {
		overflow: hidden;
		aspect-ratio: 4 / 5;
	}

	.pframe img {
		width: 100%;
		height: 112%;
		margin-top: -6%;
		object-fit: cover;
		object-position: 50% 35%;
		filter: saturate(0.8) contrast(1.04);
	}

	.sig {
		position: absolute;
		right: -0.4em;
		bottom: -0.45em;
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(2.6rem, 5vw, 4rem);
		color: var(--accent);
		line-height: 1;
	}

	blockquote {
		margin: 1.5rem 0 2.25rem;
		font-family: var(--serif);
		font-size: clamp(2rem, 4.2vw, 3.6rem);
		line-height: 1.08;
		text-wrap: balance;
	}

	/* How to buy */
	.buy {
		padding-top: clamp(6rem, 14vw, 11rem);
	}

	.steps {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(1rem, 2.5vw, 2rem);
	}

	.steps li {
		padding: 2rem 1.75rem 2.25rem;
		border: 1px solid var(--line);
		background: var(--card);
		transition:
			border-color 0.5s,
			transform 0.7s var(--ease-out);
	}

	.steps li:hover {
		border-color: var(--line-2);
		transform: translateY(-4px);
	}

	.n {
		display: block;
		font-family: var(--serif);
		font-style: italic;
		font-size: 3.5rem;
		line-height: 1;
		color: var(--accent);
		margin-bottom: 2.5rem;
	}

	.steps h3 {
		font-size: 1.8rem;
		margin-bottom: 0.6rem;
	}

	.steps p {
		color: var(--ink-2);
		font-size: 0.94rem;
	}

	/* FAQ */
	.faq {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
		gap: clamp(2rem, 6vw, 6rem);
		padding-top: clamp(6rem, 14vw, 11rem);
		align-items: start;
	}

	.fhead {
		position: sticky;
		top: 6rem;
	}

	.fhead p {
		margin-top: 1.25rem;
		color: var(--ink-2);
	}

	@media (max-width: 960px) {
		.hero {
			grid-template-columns: 1fr;
			min-height: 0;
		}
		.stage {
			max-width: 560px;
		}
		.badge {
			left: auto;
			right: 30%;
			bottom: -10px;
			width: 92px;
			height: 92px;
		}
		.scroll {
			display: none;
		}
		.rail,
		.steps {
			grid-template-columns: 1fr;
		}
		.statement,
		.faq {
			grid-template-columns: 1fr;
		}
		.portrait {
			max-width: 380px;
		}
		.fhead {
			position: static;
		}
	}

	@media (min-width: 600px) and (max-width: 960px) {
		.rail {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
