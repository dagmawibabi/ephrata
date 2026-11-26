<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { formatPrice } from '#lib/format.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const art = $derived(data.art);
	let bank = $state(untrack(() => form?.values?.bank || data.methods[0]?.bank));
	const method = $derived(data.methods.find((m) => m.bank === bank) ?? data.methods[0]);
	let submitting = $state(false);
	let copied = $state('');

	const v = (key: string) => (form?.values as Record<string, string> | undefined)?.[key] ?? '';
	const err = (key: string) => (form?.errors as Record<string, string> | undefined)?.[key];

	async function copy(text: string, what: string) {
		try {
			await navigator.clipboard.writeText(text);
			copied = what;
			setTimeout(() => (copied = ''), 1600);
		} catch {
			/* clipboard blocked; the text is still selectable */
		}
	}
</script>

<svelte:head>
	<title>Buy {art.title} — {site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="wrap checkout">
	<aside class="summary">
		<a href="/works/{art.slug}" class="back">← Back to painting</a>
		<div class="item">
			<img src={art.images[0].src} alt={art.images[0].alt} />
			<div>
				<span class="eyebrow">You’re buying</span>
				<h1>{art.title}</h1>
				<p class="sub">{art.medium}<br />{art.dimensions} · {art.year}</p>
			</div>
		</div>
		<dl>
			<div><dt>Original painting</dt><dd>{formatPrice(art.price)}</dd></div>
			<div><dt>Delivery</dt><dd>Arranged with you</dd></div>
			<div class="total"><dt>Total</dt><dd>{formatPrice(art.price)}</dd></div>
		</dl>
		<p class="assure">
			Your payment is checked directly with your bank through verify.et. Nothing is charged by this site —
			you send money from your own banking app.
		</p>
	</aside>

	<form
		method="POST"
		class="flow"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update({ reset: false });
				submitting = false;
			};
		}}
	>
		{#if data.mode === 'mock'}
			<p class="banner dev">Test mode: no real payment is checked. Use a reference starting with <code>TEST</code>.</p>
		{:else if data.mode === 'off'}
			<p class="banner warn">Online checkout isn’t switched on yet. Email <a class="link" href="mailto:{site.email}">{site.email}</a> to buy this painting.</p>
		{/if}

		<!-- Step 1 -->
		<fieldset>
			<legend><span class="n">1</span> Send the payment</legend>
			<div class="tabs" role="radiogroup" aria-label="Payment method">
				{#each data.methods as m}
					<label class:on={bank === m.bank}>
						<input type="radio" name="bank" value={m.bank} bind:group={bank} />
						{m.label}
					</label>
				{/each}
			</div>

			<div class="account">
				<div class="row">
					<span class="k">Amount</span>
					<span class="val amount">{formatPrice(art.price)}</span>
					<button type="button" class="copy" onclick={() => copy(String(art.price), 'amount')}>
						{copied === 'amount' ? 'Copied' : 'Copy'}
					</button>
				</div>
				<div class="row">
					<span class="k">{method.bank === 'telebirr' ? 'Phone' : 'Account'}</span>
					<span class="val mono">{method.account}</span>
					<button type="button" class="copy" onclick={() => copy(method.account, 'account')}>
						{copied === 'account' ? 'Copied' : 'Copy'}
					</button>
				</div>
				<div class="row">
					<span class="k">Name</span>
					<span class="val">{method.accountName}</span>
				</div>
			</div>
			<p class="hint">Send the exact amount from your {method.label} app, then come back here with your receipt.</p>
		</fieldset>

		<!-- Step 2 -->
		<fieldset>
			<legend><span class="n">2</span> Confirm your payment</legend>
			<div class="field" class:bad={err('reference')}>
				<label for="reference">{method.referenceLabel}</label>
				<input id="reference" name="reference" value={v('reference')} autocomplete="off" spellcheck="false" required placeholder={data.mode === 'mock' ? 'TEST' : ''} />
				<small>{err('reference') ?? method.referenceHint}</small>
			</div>
			{#if method.extra?.name === 'accountSuffix'}
				<div class="field" class:bad={err('accountSuffix')}>
					<label for="accountSuffix">{method.extra.label}</label>
					<input id="accountSuffix" name="accountSuffix" value={v('accountSuffix')} inputmode="numeric" required />
					<small>{err('accountSuffix') ?? method.extra.hint}</small>
				</div>
			{:else if method.extra?.name === 'phone'}
				<div class="field" class:bad={err('payerPhone')}>
					<label for="payerPhone">{method.extra.label}</label>
					<input id="payerPhone" name="payerPhone" value={v('payerPhone')} inputmode="tel" required />
					<small>{err('payerPhone') ?? method.extra.hint}</small>
				</div>
			{/if}
		</fieldset>

		<!-- Step 3 -->
		<fieldset>
			<legend><span class="n">3</span> Where should it go?</legend>
			<div class="two">
				<div class="field" class:bad={err('name')}>
					<label for="name">Full name</label>
					<input id="name" name="name" value={v('name')} autocomplete="name" required />
					{#if err('name')}<small>{err('name')}</small>{/if}
				</div>
				<div class="field" class:bad={err('phone')}>
					<label for="phone">Phone</label>
					<input id="phone" name="phone" value={v('phone')} autocomplete="tel" inputmode="tel" required />
					{#if err('phone')}<small>{err('phone')}</small>{/if}
				</div>
			</div>
			<div class="field" class:bad={err('email')}>
				<label for="email">Email</label>
				<input id="email" name="email" type="email" value={v('email')} autocomplete="email" required />
				{#if err('email')}<small>{err('email')}</small>{/if}
			</div>
			<div class="field" class:bad={err('address')}>
				<label for="address">Delivery address or city</label>
				<input id="address" name="address" value={v('address')} autocomplete="street-address" required />
				{#if err('address')}<small>{err('address')}</small>{/if}
			</div>
			<div class="field">
				<label for="note">Note <span class="opt">(optional)</span></label>
				<textarea id="note" name="note" rows="2">{v('note')}</textarea>
			</div>
		</fieldset>

		{#if form?.message}
			<p class="banner" class:warn={!form.pending} class:info={form.pending} role="alert">{form.message}</p>
		{/if}

		<button class="btn submit" disabled={submitting || data.mode === 'off'}>
			{#if submitting}
				<span class="spin" aria-hidden="true"></span> Checking with your bank…
			{:else}
				Verify payment & complete order
			{/if}
		</button>
		<p class="fine">By completing the order you agree that the painting is reserved for you once your payment is verified.</p>
	</form>
</section>

<style>
	.checkout {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 5fr);
		gap: clamp(2rem, 7vw, 7rem);
		padding-top: clamp(1.5rem, 4vw, 3rem);
		align-items: start;
	}

	.summary {
		position: sticky;
		top: 6rem;
	}

	.back {
		display: inline-block;
		font-size: 0.85rem;
		color: var(--muted);
		margin-bottom: 2rem;
	}

	.back:hover {
		color: var(--ink);
	}

	.item {
		display: grid;
		grid-template-columns: 112px 1fr;
		gap: 1.5rem;
		align-items: end;
		padding-bottom: 2rem;
	}

	.item img {
		width: 112px;
		aspect-ratio: 3 / 4;
		object-fit: cover;
	}

	h1 {
		font-size: clamp(2.4rem, 4.5vw, 3.5rem);
		margin: 0.5rem 0 0.4rem;
	}

	.sub {
		font-size: 0.86rem;
		color: var(--muted);
	}

	dl {
		margin: 0;
		border-top: 1px solid var(--line);
	}

	dl div {
		display: flex;
		justify-content: space-between;
		padding-block: 0.85rem;
		border-bottom: 1px solid var(--line);
		font-size: 0.92rem;
	}

	dt {
		color: var(--ink-2);
	}

	dd {
		margin: 0;
		font-variant-numeric: tabular-nums;
	}

	.total {
		font-weight: 500;
	}

	.total dd {
		font-family: var(--serif);
		font-size: 1.6rem;
		font-weight: 400;
		line-height: 1;
	}

	.assure {
		margin-top: 1.5rem;
		font-size: 0.82rem;
		color: var(--muted);
		max-width: 44ch;
	}

	/* Form */
	.flow {
		display: grid;
		gap: 1.25rem;
	}

	fieldset {
		margin: 0;
		padding: clamp(1.25rem, 3vw, 2rem);
		border: 1px solid var(--line);
		background: var(--card);
		display: grid;
		gap: 1.1rem;
		min-width: 0;
	}

	legend {
		float: left;
		width: 100%;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-family: var(--serif);
		font-size: 1.65rem;
		line-height: 1.1;
		padding: 0;
		margin-bottom: 0.2rem;
	}

	.n {
		display: inline-grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: 50%;
		border: 1px solid var(--ink);
		font-family: var(--sans);
		font-size: 0.78rem;
	}

	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.tabs label {
		padding: 0.55rem 1.1rem;
		border: 1px solid var(--line);
		border-radius: 999px;
		font-size: 0.88rem;
		cursor: pointer;
		transition: all 0.2s var(--ease);
	}

	.tabs label:hover {
		border-color: var(--ink);
	}

	.tabs label.on {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--paper);
	}

	.tabs input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}

	.tabs label:has(input:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.account {
		background: var(--paper);
		border: 1px solid var(--line);
	}

	.row {
		display: grid;
		grid-template-columns: 5.5rem 1fr auto;
		align-items: center;
		gap: 1rem;
		padding: 0.8rem 1rem;
		border-bottom: 1px solid var(--line);
		font-size: 0.95rem;
	}

	.row:last-child {
		border-bottom: 0;
	}

	.k {
		font-size: 0.78rem;
		color: var(--muted);
	}

	.val {
		overflow-wrap: anywhere;
	}

	.amount {
		font-weight: 500;
	}

	.mono {
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.04em;
	}

	.copy {
		border: 0;
		background: none;
		font: inherit;
		font-size: 0.78rem;
		color: var(--accent);
		cursor: pointer;
		padding: 0.25rem 0;
	}

	.hint {
		font-size: 0.84rem;
		color: var(--muted);
	}

	.field {
		display: grid;
		gap: 0.4rem;
	}

	.field label {
		font-size: 0.82rem;
		color: var(--ink-2);
	}

	.opt {
		color: var(--muted);
	}

	input:not([type='radio']),
	textarea {
		width: 100%;
		font: inherit;
		font-size: 1rem;
		padding: 0.8rem 0.9rem;
		background: var(--paper);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		color: var(--ink);
		transition: border-color 0.2s, box-shadow 0.2s;
	}

	input:focus,
	textarea:focus {
		outline: none;
		border-color: var(--ink);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent);
	}

	textarea {
		resize: vertical;
	}

	small {
		font-size: 0.8rem;
		color: var(--muted);
	}

	.bad input {
		border-color: var(--danger);
	}

	.bad small {
		color: var(--danger);
	}

	.two {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.1rem;
	}

	.banner {
		padding: 0.9rem 1.1rem;
		font-size: 0.9rem;
		border-left: 2px solid var(--ink);
		background: var(--paper-2);
	}

	.banner.warn {
		border-color: var(--danger);
		background: color-mix(in srgb, var(--danger) 7%, var(--paper));
	}

	.banner.info {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 7%, var(--paper));
	}

	.banner.dev {
		border-color: var(--accent-2);
		background: color-mix(in srgb, var(--accent-2) 10%, var(--paper));
	}

	code {
		font-size: 0.85em;
		padding: 0.1em 0.35em;
		background: var(--paper);
	}

	.submit {
		height: 3.75rem;
		font-size: 1rem;
		margin-top: 0.5rem;
	}

	.spin {
		width: 1rem;
		height: 1rem;
		border: 1.5px solid currentColor;
		border-right-color: transparent;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.fine {
		font-size: 0.78rem;
		color: var(--muted);
		text-align: center;
	}

	@media (max-width: 900px) {
		.checkout {
			grid-template-columns: 1fr;
		}
		.summary {
			position: static;
		}
	}

	@media (max-width: 520px) {
		.two {
			grid-template-columns: 1fr;
		}
		.row {
			grid-template-columns: 4.5rem 1fr auto;
		}
	}
</style>
