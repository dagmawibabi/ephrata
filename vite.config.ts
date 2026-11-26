import adapterNode from '@sveltejs/adapter-node';
import adapterVercel from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// Vercel sets VERCEL=1 during its builds. Everywhere else (local, a VPS, Railway,
// Render, Fly…) we build a plain Node server.
const onVercel = !!process.env.VERCEL;

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			adapter: onVercel ? adapterVercel({ runtime: 'nodejs22.x' }) : adapterNode()
		})
	]
});
