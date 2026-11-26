import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => (value && value.trim() ? value.trim() : undefined);

export const variables = defineEnvVars({
	VERIFY_ET_API_KEY: {
		description:
			'verify.et API key (starts with VERIFY_BANK_ET_). Needs the verification:write permission. Server-side only.',
		schema: optional
	},
	VERIFY_ET_MOCK: {
		description:
			'Set to "true" to fake payment verification while developing. Receipt references starting with TEST are accepted. Ignored in production.',
		schema: (value) => value === 'true'
	},
	ORDERS_FILE: {
		description: 'Where orders are stored (JSON). Defaults to data/orders.json.',
		schema: (value) => optional(value) ?? 'data/orders.json'
	},
	// Order storage on Vercel (no permanent disk there). Adding the Upstash Redis
	// integration in the Vercel dashboard sets the KV_* pair automatically.
	KV_REST_API_URL: {
		description: 'Upstash Redis REST URL (set by the Vercel ↔ Upstash integration). Stores orders when present.',
		schema: optional
	},
	KV_REST_API_TOKEN: {
		description: 'Upstash Redis REST token (set by the Vercel ↔ Upstash integration).',
		schema: optional
	},
	UPSTASH_REDIS_REST_URL: {
		description: 'Same as KV_REST_API_URL, under the name Upstash uses when you create a database yourself.',
		schema: optional
	},
	UPSTASH_REDIS_REST_TOKEN: {
		description: 'Same as KV_REST_API_TOKEN, under the name Upstash uses.',
		schema: optional
	},
	VERCEL: {
		description: 'Set to "1" by Vercel at runtime. Used to refuse the file store there, since files don’t persist.',
		schema: (value) => value === '1'
	},
	ADMIN_PASSWORD: {
		description:
			'Password for the /studio login. Leave unset to disable the studio. Changing it signs everyone out.',
		schema: optional
	}
});
