<script lang="ts">
	import { enhance } from '$app/forms';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();

	let show = $state(false);
	let busy = $state(false);
	let value = $state('');
	let shakeKey = $state(0);
	let input: HTMLInputElement | undefined = $state();

	const focus = (node: HTMLInputElement) => {
		node.focus();
	};
</script>

<svelte:head>
	<title>Studio — {site.name}</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="login">
	<aside class="art" aria-hidden="true">
		<img src="/art/gold-and-indigo.jpg" alt="" />
		<div class="shade"></div>
		<div class="overlay">
			<span class="eyebrow">The studio</span>
			<p class="quote">“The colour comes first — the meaning <em>catches up later.</em>”</p>
			<span class="credit">Gold & Indigo, 2025</span>
		</div>
	</aside>

	<main class="panel">
		<a href="/" class="back">← Back to site</a>

		<div class="box">
			<span class="mark">{site.name}<span class="dot">.</span></span>
			<h1>Welcome <em>back.</em></h1>
			<p class="sub">Sign in to see your orders, buyers and payments.</p>

			<form
				method="POST"
				use:enhance={() => {
					busy = true;
					return async ({ update, result }) => {
						await update({ reset: false });
						busy = false;
						if (result.type === 'failure') {
							shakeKey++;
							value = '';
							input?.focus();
						}
					};
				}}
			>
				{#key shakeKey}
					<div class="field" class:bad={form?.message} class:shake={shakeKey > 0}>
						<input
							bind:this={input}
							bind:value
							id="password"
							name="password"
							type={show ? 'text' : 'password'}
							autocomplete="current-password"
							placeholder=" "
							required
							disabled={form?.locked}
							{@attach focus}
						/>
						<label for="password">Password</label>
						<button
							type="button"
							class="eye"
							onclick={() => {
								show = !show;
								input?.focus();
							}}
							aria-label={show ? 'Hide password' : 'Show password'}
							aria-pressed={show}
						>
							<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
								<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" fill="none" stroke="currentColor" stroke-width="1.4" />
								<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.4" />
								<line class="slash" class:on={!show} x1="4" y1="4" x2="20" y2="20" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
							</svg>
						</button>
					</div>
				{/key}

				<p class="msg" class:visible={form?.message} role="alert" aria-live="polite">
					{form?.message ?? ''}
				</p>

				<button class="btn submit" disabled={busy || form?.locked || !value}>
					{#if busy}
						<span class="spin" aria-hidden="true"></span> Checking…
					{:else}
						Enter studio <span class="arr">→</span>
					{/if}
				</button>
			</form>

			<p class="hint">
				<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.4" /></svg>
				Private area. You stay signed in on this device for 14 days.
			</p>
		</div>
	</main>
</div>

<style>
	.login {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		min-height: 100svh;
	}

	/* Painting side */
	.art {
		position: relative;
		overflow: hidden;
		background: #0b0a09;
	}

	.art img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 25%;
		animation:
			reveal 1.6s var(--ease-out) both,
			drift 30s ease-in-out 1.6s infinite alternate;
	}

	@keyframes reveal {
		from {
			opacity: 0;
			transform: scale(1.08);
		}
	}

	@keyframes drift {
		to {
			transform: scale(1.06) translateY(-1.5%);
		}
	}

	.shade {
		position: absolute;
		inset: 0;
		background:
			linear-gradient(to top, rgb(8 7 6 / 0.85), transparent 55%),
			linear-gradient(to right, transparent 60%, rgb(8 7 6 / 0.35));
	}

	.overlay {
		position: absolute;
		left: clamp(1.5rem, 4vw, 3.5rem);
		right: clamp(1.5rem, 4vw, 3.5rem);
		bottom: clamp(1.5rem, 4vw, 3.5rem);
		color: #efe9df;
		animation: up 1.2s 0.5s var(--ease-out) both;
	}

	.overlay .eyebrow {
		color: rgb(239 233 223 / 0.6);
	}

	.quote {
		margin: 1rem 0 1.25rem;
		font-family: var(--serif);
		font-size: clamp(1.8rem, 3.2vw, 2.8rem);
		line-height: 1.1;
		max-width: 20ch;
	}

	.quote em {
		color: #e0a45f;
	}

	.credit {
		font-size: 0.78rem;
		color: rgb(239 233 223 / 0.55);
	}

	/* Form side */
	.panel {
		position: relative;
		display: grid;
		place-items: center;
		padding: 5rem clamp(1.5rem, 5vw, 4rem);
		background:
			radial-gradient(ellipse 80% 60% at 70% 0%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 70%),
			var(--paper);
	}

	.back {
		position: absolute;
		top: 1.75rem;
		left: clamp(1.5rem, 5vw, 4rem);
		font-size: 0.84rem;
		color: var(--muted);
		transition:
			color 0.3s,
			transform 0.4s var(--ease-out);
		animation: up 0.9s var(--ease-out) both;
	}

	.back:hover {
		color: var(--ink);
		transform: translateX(-3px);
	}

	.box {
		width: 100%;
		max-width: 380px;
	}

	.box > * {
		animation: up 1s var(--ease-out) both;
	}

	.box > :nth-child(2) {
		animation-delay: 80ms;
	}
	.box > :nth-child(3) {
		animation-delay: 160ms;
	}
	.box > :nth-child(4) {
		animation-delay: 240ms;
	}
	.box > :nth-child(5) {
		animation-delay: 320ms;
	}

	@keyframes up {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}

	.mark {
		display: inline-block;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.6rem;
		line-height: 1;
	}

	.dot {
		color: var(--accent);
	}

	h1 {
		font-size: clamp(3rem, 5vw, 4rem);
		letter-spacing: -0.02em;
		margin: 2.5rem 0 0.75rem;
	}

	h1 em {
		color: var(--accent);
	}

	.sub {
		color: var(--ink-2);
		font-size: 0.95rem;
		margin-bottom: 2.25rem;
	}

	/* Floating-label password field */
	.field {
		position: relative;
	}

	.field input {
		width: 100%;
		height: 3.6rem;
		padding: 1.35rem 3.25rem 0.4rem 1rem;
		font: inherit;
		font-size: 1rem;
		letter-spacing: 0.04em;
		color: var(--ink);
		background: var(--card);
		border: 1px solid var(--line-2);
		border-radius: 10px;
		transition:
			border-color 0.3s,
			box-shadow 0.3s,
			background 0.3s;
	}

	.field input:hover {
		border-color: var(--muted);
	}

	.field input:focus {
		outline: none;
		border-color: var(--accent);
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 16%, transparent);
	}

	.field input:disabled {
		opacity: 0.5;
	}

	.field label {
		position: absolute;
		left: 1rem;
		top: 50%;
		translate: 0 -50%;
		font-size: 0.95rem;
		color: var(--muted);
		pointer-events: none;
		transform-origin: left center;
		transition:
			transform 0.35s var(--ease-out),
			translate 0.35s var(--ease-out),
			color 0.3s;
	}

	.field input:focus + label,
	.field input:not(:placeholder-shown) + label {
		translate: 0 -1.05rem;
		transform: scale(0.76);
		color: var(--ink-2);
	}

	.field input:focus + label {
		color: var(--accent);
	}

	.bad input {
		border-color: var(--danger);
	}

	.shake {
		animation: shake 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97);
	}

	@keyframes shake {
		20%,
		60% {
			transform: translateX(-7px);
		}
		40%,
		80% {
			transform: translateX(7px);
		}
	}

	.eye {
		position: absolute;
		right: 0.5rem;
		top: 50%;
		translate: 0 -50%;
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--muted);
		cursor: pointer;
		transition:
			color 0.3s,
			background 0.3s;
	}

	.eye:hover {
		color: var(--ink);
		background: var(--paper-2);
	}

	.slash {
		stroke-dasharray: 23;
		stroke-dashoffset: 23;
		transition: stroke-dashoffset 0.4s var(--ease-out);
	}

	.slash.on {
		stroke-dashoffset: 0;
	}

	.msg {
		min-height: 1.4rem;
		margin: 0.6rem 0 0.4rem;
		font-size: 0.84rem;
		color: var(--danger);
		opacity: 0;
		transform: translateY(-4px);
		transition:
			opacity 0.3s,
			transform 0.4s var(--ease-out);
	}

	.msg.visible {
		opacity: 1;
		transform: none;
	}

	.submit {
		width: 100%;
		height: 3.4rem;
		border-radius: 10px;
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

	.hint {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 2rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--line);
		font-size: 0.78rem;
		color: var(--muted);
	}

	.hint svg {
		flex: none;
	}

	@media (max-width: 860px) {
		.login {
			grid-template-columns: 1fr;
			grid-template-rows: 34svh 1fr;
		}
		.overlay {
			bottom: 1.25rem;
		}
		.quote {
			font-size: 1.6rem;
			margin-bottom: 0.5rem;
		}
		.credit {
			display: none;
		}
		.panel {
			place-items: start center;
			padding-top: 4.5rem;
		}
		h1 {
			margin-top: 1.75rem;
		}
	}
</style>
