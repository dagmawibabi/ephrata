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
	ADMIN_PASSWORD: {
		description:
			'Password for the /studio orders page (HTTP basic auth, any username). Leave unset to disable the page.',
		schema: optional
	}
});
