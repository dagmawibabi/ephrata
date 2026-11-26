const birr = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function formatPrice(amount: number) {
	return `ETB ${birr.format(amount)}`;
}

export function formatDate(iso: string) {
	return new Date(iso).toLocaleString('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
}
