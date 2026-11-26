<script lang="ts">
	import { formatDate, formatPrice } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const total = $derived(data.orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.payment.amount, 0));
</script>

<svelte:head>
	<title>Studio · Orders</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="wrap">
	<span class="eyebrow">Studio</span>
	<h1>Orders</h1>
	<p class="sum">{data.orders.length} orders · {formatPrice(total)} received</p>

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
	h1 {
		font-size: clamp(3rem, 8vw, 5rem);
		margin: 0.5rem 0;
	}
	.sum {
		color: var(--ink-2);
		margin-bottom: 2.5rem;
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
