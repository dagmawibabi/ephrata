<script lang="ts">
	import { page } from '$app/state';
</script>

<section class="wrap err">
	<span class="eyebrow">{page.status}</span>
	<h1>{page.status === 404 ? 'Nothing hanging here.' : 'Something went wrong.'}</h1>
	<p>{page.error?.message}</p>
	<a href="/works" class="btn">Back to the works</a>
</section>

<style>
	.err {
		padding-top: clamp(4rem, 12vw, 9rem);
	}
	h1 {
		font-size: clamp(3rem, 8vw, 6rem);
		margin: 1rem 0 1.25rem;
	}
	p {
		color: var(--ink-2);
		margin-bottom: 2rem;
	}
</style>
