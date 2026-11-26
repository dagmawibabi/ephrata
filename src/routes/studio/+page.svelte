<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatDate, formatPrice } from '#lib/format.ts';
	import { site } from '#lib/site.ts';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const total = $derived(data.orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.payment.amount, 0));
	const refunds = $derived(data.orders.filter((o) => o.status === 'refund_due').length);
</script>

<svelte:head>
	<title>Studio · Orders</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<header class="sbar">
	<div class="wrap inner">
		<a href="/studio" class="mark">{site.name}<span class="dot">.</span> <span class="tag">Studio</span></a>
		<div class="actions">
			<a href="/" class="ghostlink" target="_blank" rel="noreferrer">View site ↗</a>
			<ThemeToggle />
			<form method="POST" action="?/logout" use:enhance>
				<button class="signout">Sign out</button>
			</form>
		</div>
	</div>
</header>

<section class="wrap">
	{#if data.storage === 'unavailable'}
		<p class="alert">Checkout is closed: orders can’t be saved on Vercel without a database. Add the <strong>Upstash Redis</strong> integration to this project in the Vercel dashboard, then redeploy.</p>
	{:else if data.verification === 'off'}
		<p class="alert">Checkout is closed: set <code>VERIFY_ET_API_KEY</code> so payments can be verified.</p>
	{:else if data.verification === 'mock'}
		<p class="alert soft">Test mode: payments are not really checked. References starting with TEST pass.</p>
	{/if}

	<span class="eyebrow dash">Dashboard</span>
	<h1>Orders</h1>
	<div class="stats">
		<div><span>Orders</span><strong>{data.orders.length}</strong></div>
		<div><span>Received</span><strong>{formatPrice(total)}</strong></div>
		<div><span>Refunds due</span><strong class:warn={refunds > 0}>{refunds}</strong></div>
	</div>

	{#each data.orders as o (o.id)}
		<article class:refund={o.status === 'refund_due'}>
			<header>
				<div>
					<h2>{o.artwork.title}</h2>
					<span class="muted">{formatDate(o.createdAt)} · #{o.id.slice(0, 8).toUpperCase()}</span>
				</div>
				<span class="badge">{o.status === 'paid' ? 'Paid' : 'Refund due'}</span>
			</header>
			{#if o.review}<p class="review">⚠ {o.review}</p>{/if}
			<div class="cols">
				<dl>
					<dt>Buyer</dt><dd>{o.buyer.name}</dd>
					<dt>Phone</dt><dd><a class="link" href="tel:{o.buyer.phone}">{o.buyer.phone}</a></dd>
					<dt>Email</dt><dd><a class="link" href="mailto:{o.buyer.email}">{o.buyer.email}</a></dd>
					<dt>Deliver to</dt><dd>{o.buyer.address}</dd>
					{#if o.buyer.note}<dt>Note</dt><dd>{o.buyer.note}</dd>{/if}
				</dl>
				<dl>
					<dt>Amount</dt><dd>{formatPrice(o.payment.amount)} ({o.payment.bank})</dd>
					<dt>From</dt><dd>{o.payment.senderName ?? '—'}</dd>
					<dt>To</dt><dd>{o.payment.receiverName ?? '—'} {o.payment.receiverAccount ?? ''}</dd>
					<dt>Reference</dt><dd>{o.payment.referenceNumber ?? o.payment.submittedReference}</dd>
					<dt>Paid at</dt><dd>{o.payment.timestamp ? formatDate(o.payment.timestamp) : '—'}</dd>
				</dl>
			</div>
		</article>
	{:else}
		<p class="muted">No orders yet.</p>
	{/each}
</section>

<style>
	.sbar {
		position: sticky;
		top: 0;
		z-index: 30;
		margin-bottom: clamp(2rem, 5vw, 3.5rem);
		border-bottom: 1px solid var(--line);
		background: color-mix(in srgb, var(--paper) 82%, transparent);
		backdrop-filter: blur(14px);
	}
	.inner {
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 4.25rem;
	}
	.mark {
		display: flex;
		align-items: center;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.5rem;
	}
	.dot {
		color: var(--accent);
	}
	.tag {
		margin-left: 0.6rem;
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--line-2);
		border-radius: 999px;
		font-family: var(--sans);
		font-style: normal;
		font-size: 0.68rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-2);
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.ghostlink {
		font-size: 0.84rem;
		color: var(--ink-2);
		transition: color 0.3s;
	}
	.ghostlink:hover {
		color: var(--accent);
	}
	.signout {
		height: 38px;
		padding: 0 1rem;
		border: 1px solid var(--line-2);
		border-radius: 999px;
		background: none;
		color: var(--ink);
		font: inherit;
		font-size: 0.82rem;
		cursor: pointer;
		transition:
			border-color 0.3s,
			color 0.3s;
	}
	.signout:hover {
		border-color: var(--danger);
		color: var(--danger);
	}
	h1 {
		font-size: clamp(3rem, 8vw, 5rem);
		margin: 0.75rem 0 1.75rem;
	}
	.alert {
		margin-bottom: 2rem;
		padding: 0.9rem 1.1rem;
		border: 1px solid color-mix(in srgb, var(--danger) 45%, transparent);
		background: color-mix(in srgb, var(--danger) 9%, transparent);
		border-radius: 10px;
		font-size: 0.9rem;
	}
	.alert.soft {
		border-color: var(--line-2);
		background: var(--card);
		color: var(--ink-2);
	}
	.alert strong {
		font-weight: 550;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.75rem;
		margin-bottom: 2.5rem;
	}
	.stats div {
		display: grid;
		gap: 0.4rem;
		padding: 1.1rem 1.25rem;
		border: 1px solid var(--line);
		background: var(--card);
		border-radius: 10px;
	}
	.stats span {
		font-size: 0.72rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--muted);
	}
	.stats strong {
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(1.6rem, 3vw, 2.2rem);
		line-height: 1;
	}
	.stats .warn {
		color: var(--danger);
	}
	@media (max-width: 560px) {
		.stats {
			grid-template-columns: 1fr;
		}
		.ghostlink {
			display: none;
		}
	}
	article {
		border-radius: 10px;
	}
	article {
		border: 1px solid var(--line);
		background: var(--card);
		padding: 1.5rem;
		margin-bottom: 1rem;
	}
	article.refund {
		border-color: var(--danger);
	}
	header {
		display: flex;
		justify-content: space-between;
		align-items: start;
		gap: 1rem;
		margin-bottom: 1rem;
	}
	h2 {
		font-size: 1.8rem;
	}
	.muted {
		color: var(--muted);
		font-size: 0.85rem;
	}
	.badge {
		font-size: 0.75rem;
		padding: 0.25rem 0.7rem;
		border-radius: 999px;
		background: var(--ink);
		color: var(--paper);
	}
	.refund .badge {
		background: var(--danger);
	}
	.review {
		font-size: 0.88rem;
		color: var(--accent-2);
		margin-bottom: 1rem;
	}
	.cols {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 1rem 2rem;
	}
	dl {
		display: grid;
		grid-template-columns: 6rem 1fr;
		gap: 0.35rem 1rem;
		margin: 0;
		font-size: 0.9rem;
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
</style>
