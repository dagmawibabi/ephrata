<script lang="ts">
	import { formatDate, formatPrice } from '#lib/format.ts';
	import { site, getPaymentMethod } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const o = $derived(data.order);
	const first = $derived(o.buyerName.split(' ')[0]);
</script>

<svelte:head>
	<title>Order confirmed — {site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="wrap done">
	<div class="text">
		{#if o.status === 'paid'}
			<span class="eyebrow ok">● Payment verified</span>
			<h1>Thank you, <em>{first}.</em></h1>
			<p class="lede">
				<strong>{o.artwork.title}</strong> is yours. I’ll be in touch at {o.email} within a day to arrange
				delivery.
			</p>
		{:else}
			<span class="eyebrow warn">● Payment received</span>
			<h1>We’re so sorry, {first}.</h1>
			<p class="lede">
				Your payment was verified, but <strong>{o.artwork.title}</strong> was bought by someone else moments
				before. You’ll get a full refund — I’ll contact you at {o.email} today.
			</p>
		{/if}

		<dl>
			<div><dt>Order</dt><dd class="mono">{o.id.slice(0, 8).toUpperCase()}</dd></div>
			<div><dt>Date</dt><dd>{formatDate(o.createdAt)}</dd></div>
			<div><dt>Paid</dt><dd>{formatPrice(o.amount)} via {getPaymentMethod(o.bank)?.label ?? o.bank}</dd></div>
			<div><dt>Reference</dt><dd class="mono">{o.reference}</dd></div>
		</dl>

		<p class="save">Keep this page’s link as your receipt. Questions? <a class="link" href="mailto:{site.email}?subject=Order%20{o.id.slice(0, 8).toUpperCase()}">{site.email}</a></p>
		<a href="/works" class="btn ghost">Back to the collection</a>
	</div>

	{#if o.image}
		<div class="art">
			<img src={o.image.src} alt={o.image.alt} />
		</div>
	{/if}
</section>

<style>
	.done {
		display: grid;
		grid-template-columns: minmax(0, 6fr) minmax(0, 4fr);
		gap: clamp(2rem, 7vw, 7rem);
		align-items: center;
		padding-top: clamp(2.5rem, 7vw, 6rem);
	}

	.ok {
		color: var(--ok);
	}

	.warn {
		color: var(--danger);
	}

	h1 {
		font-size: clamp(3.2rem, 8vw, 6.5rem);
		margin: 1rem 0 1.75rem;
	}

	h1 em {
		color: var(--accent);
	}

	.lede {
		font-size: 1.1rem;
		color: var(--ink-2);
		max-width: 44ch;
		margin-bottom: 2.5rem;
	}

	.lede strong {
		font-weight: 500;
		color: var(--ink);
	}

	dl {
		margin: 0 0 2rem;
		border-top: 1px solid var(--line);
		max-width: 520px;
	}

	dl div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.75rem;
		border-bottom: 1px solid var(--line);
		font-size: 0.92rem;
	}

	dt {
		color: var(--muted);
	}

	dd {
		margin: 0;
		text-align: right;
		overflow-wrap: anywhere;
	}

	.mono {
		letter-spacing: 0.05em;
		font-variant-numeric: tabular-nums;
	}

	.save {
		font-size: 0.86rem;
		color: var(--muted);
		margin-bottom: 2rem;
	}

	.art img {
		width: 100%;
		box-shadow: 0 30px 60px -24px rgb(30 20 10 / 0.4);
		animation: hang 1.2s var(--ease) both;
	}

	@keyframes hang {
		from {
			opacity: 0;
			transform: translateY(-20px) rotate(-1.5deg);
		}
	}

	@media (max-width: 860px) {
		.done {
			grid-template-columns: 1fr;
		}
		.art {
			max-width: 320px;
			order: -1;
		}
	}
</style>
