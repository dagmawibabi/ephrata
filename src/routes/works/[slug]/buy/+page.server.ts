import { error, fail, redirect } from '@sveltejs/kit';
import { getArtwork } from '#lib/artworks.ts';
import { getPaymentMethod, paymentMethods, site, type PaymentMethod } from '#lib/site.ts';
import { isReferenceUsed, recordOrder, soldSlugs, storageKind } from '#lib/server/orders.ts';
import { verificationMode, verifyPayment, type VerifiedPayment } from '#lib/server/verify.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const art = getArtwork(params.slug);
	if (!art) error(404, 'That painting could not be found.');
	if (art.sold || (await soldSlugs()).has(art.slug)) redirect(303, `/works/${art.slug}`);
	// Checkout stays closed unless both payment checking and order saving work,
	// so nobody pays for an order that can't be confirmed.
	const mode = storageKind === 'unavailable' ? 'off' : verificationMode();
	return { art, methods: paymentMethods, mode };
};

const str = (fd: FormData, key: string) => String(fd.get(key) ?? '').trim();

export const actions: Actions = {
	default: async ({ request, params }) => {
		const art = getArtwork(params.slug);
		if (!art) error(404, 'That painting could not be found.');

		const fd = await request.formData();
		const values = {
			name: str(fd, 'name'),
			email: str(fd, 'email'),
			phone: str(fd, 'phone'),
			address: str(fd, 'address'),
			note: str(fd, 'note'),
			bank: str(fd, 'bank'),
			reference: str(fd, 'reference'),
			accountSuffix: str(fd, 'accountSuffix'),
			payerPhone: str(fd, 'payerPhone')
		};

		const errors: Record<string, string> = {};
		if (values.name.length < 2) errors.name = 'Please enter your name.';
		if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Please enter a valid email.';
		if (values.phone.replace(/\D/g, '').length < 9) errors.phone = 'Please enter a phone number we can call.';
		if (values.address.length < 3) errors.address = 'Where should we deliver?';
		const method = getPaymentMethod(values.bank);
		if (!method) errors.bank = 'Choose how you paid.';
		if (values.reference.length < 4) errors.reference = 'Paste the reference from your receipt.';
		if (method?.extra?.name === 'accountSuffix' && !/^\d{5,8}$/.test(values.accountSuffix))
			errors.accountSuffix = 'Enter the last digits of the account you paid from.';
		if (method?.extra?.name === 'phone' && values.payerPhone.replace(/\D/g, '').length < 9)
			errors.payerPhone = 'Enter the phone number you paid from.';

		if (storageKind === 'unavailable' || verificationMode() === 'off') {
			return fail(503, { values, errors, message: `Online checkout isn’t switched on yet. Please email ${site.email} to buy this painting.` });
		}

		if (Object.keys(errors).length || !method) {
			return fail(400, { values, errors, message: 'A few details need attention.' });
		}

		if (art.sold || (await soldSlugs()).has(art.slug)) {
			return fail(409, {
				values,
				errors,
				message: `Sorry — ${art.title} was just bought by someone else. If you already paid, don’t worry: email ${site.email} and you’ll be refunded.`
			});
		}

		if (await isReferenceUsed(values.reference)) {
			return fail(409, { values, errors: { reference: 'This receipt has already been used for an order.' }, message: 'That payment is already linked to an order.' });
		}

		const result = await verifyPayment(
			{
				bank: method.bank,
				reference: values.reference,
				accountSuffix: method.extra?.name === 'accountSuffix' ? values.accountSuffix : undefined,
				phone: method.extra?.name === 'phone' ? values.payerPhone : undefined,
				settlementAccount: method.account
			},
			art.price
		);

		if (!result.ok) {
			return fail(result.kind === 'invalid' || result.kind === 'not_verified' ? 422 : 503, {
				values,
				errors: result.kind === 'invalid' || result.kind === 'not_verified' ? { reference: result.message } : {},
				message: result.message,
				pending: result.kind === 'pending'
			});
		}

		const p = result.payment;
		const problem = checkPayment(p, method, art.price);
		if (problem) return fail(422, { values, errors: { reference: problem }, message: problem });

		// The same transaction can be referred to by its FT number or its receipt ID.
		if (await isReferenceUsed(p.referenceNumber, p.receiptNumber)) {
			return fail(409, { values, errors: { reference: 'This receipt has already been used for an order.' }, message: 'That payment is already linked to an order.' });
		}

		const receiverChecked = p.settlementMatched !== null || !!p.receiverAccount || !!p.receiverName;

		const saved = await recordOrder({
			artwork: { slug: art.slug, title: art.title, price: art.price },
			buyer: {
				name: values.name,
				email: values.email,
				phone: values.phone,
				address: values.address,
				note: values.note || undefined
			},
			payment: { ...p, submittedReference: values.reference },
			review: receiverChecked ? undefined : 'The bank receipt did not include the receiver, so confirm the money arrived.'
		});

		if (saved.duplicate) {
			// Same buyer resubmitting (e.g. a double click): take them to their order.
			// Anyone else: the receipt is already spent.
			const prior = saved.order;
			if (prior && prior.buyer.email.toLowerCase() === values.email.toLowerCase()) redirect(303, `/orders/${prior.id}`);
			return fail(409, { values, errors: { reference: 'This receipt has already been used for an order.' }, message: 'That payment is already linked to an order.' });
		}

		redirect(303, `/orders/${saved.order.id}`);
	}
};

/** Returns a message if the verified payment can't be accepted for this painting, otherwise null. */
function checkPayment(p: VerifiedPayment, method: PaymentMethod, price: number): string | null {
	if (p.currency && p.currency.toUpperCase() !== 'ETB') return 'This payment was not made in birr.';

	if (!Number.isFinite(p.amount) || p.amount + 0.001 < price) {
		return `This payment is for ETB ${p.amount.toLocaleString()}, but the painting is ETB ${price.toLocaleString()}. Please contact ${site.email} and we’ll sort it out.`;
	}

	if (p.timestamp) {
		const age = Date.now() - new Date(p.timestamp).getTime();
		if (age > site.maxPaymentAgeDays * 86_400_000) {
			return 'This payment is too old to use for a new order. Please contact us.';
		}
	}

	if (!paidToUs(p, method)) {
		return 'This payment wasn’t sent to the account shown above. Please check you paid the right account.';
	}

	return null;
}

function paidToUs(p: VerifiedPayment, method: PaymentMethod): boolean {
	// Best signal: verify.et compared the receiver against our account.
	if (p.settlementMatched !== null) return p.settlementMatched;

	// Next: a masked account like 1****7441. Visible digits must line up with ours.
	if (p.receiverAccount) {
		const masked = p.receiverAccount.replace(/[^\d*xX]/g, '').replace(/[xX]/g, '*');
		const ours = method.account.replace(/\D/g, '');
		const head = masked.match(/^\d*/)![0];
		const tail = masked.match(/\d*$/)![0];
		const normalize = (s: string) => s.replace(/^(251|0)/, '');
		const oursN = method.bank === 'telebirr' ? normalize(ours) : ours;
		const headN = method.bank === 'telebirr' ? normalize(head) : head;
		if (tail && !oursN.endsWith(tail)) return false;
		if (headN && !oursN.startsWith(headN)) return false;
		if (head || tail) return true;
	}

	// Last: the receiver's name should contain the account holder's name.
	if (p.receiverName) {
		const clean = (s: string) => s.toLowerCase().replace(/[^a-zሀ-፿ ]/g, ' ').split(/\s+/).filter(Boolean);
		const theirs = clean(p.receiverName);
		return clean(method.accountName).every((w) => theirs.includes(w));
	}

	// Nothing to compare: accept, and the order is flagged for the artist to double-check.
	return true;
}
