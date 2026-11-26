/**
 * Everything about the artist and how buyers pay lives here.
 * Edit the values marked TODO before going live.
 */

export const site = {
	name: 'Ephrata',
	tagline: 'Original paintings',
	// TODO: your real details
	email: 'hello@example.com',
	instagram: 'https://instagram.com/',
	location: 'Addis Ababa, Ethiopia',
	/** A payment older than this is not accepted for a new order. */
	maxPaymentAgeDays: 14
};

export type BankCode = 'cbe' | 'telebirr' | 'boa' | 'cbebirr' | 'dashen' | 'awash' | 'mpesa';

export interface PaymentMethod {
	bank: BankCode;
	label: string;
	/** Name the money should arrive under. Also used to check the receipt. */
	accountName: string;
	/** Account number or phone the buyer sends to. Also sent to verify.et as settlementAccount. */
	account: string;
	/** What the buyer should paste after paying. */
	referenceLabel: string;
	referenceHint: string;
	/** Extra field some banks need to find the receipt. */
	extra?: { name: 'accountSuffix' | 'phone'; label: string; hint: string };
}

// TODO: replace with your real accounts. Only list the ones you actually use.
export const paymentMethods: PaymentMethod[] = [
	{
		bank: 'cbe',
		label: 'CBE',
		accountName: 'Ephrata',
		account: '1000000000000',
		referenceLabel: 'Transaction ID',
		referenceHint: 'From your CBE SMS or receipt, e.g. FT25… or the receipt link.'
	},
	{
		bank: 'telebirr',
		label: 'telebirr',
		accountName: 'Ephrata',
		account: '0900000000',
		referenceLabel: 'Transaction number',
		referenceHint: 'The 10-character number in your telebirr SMS, e.g. CJK1ABC2DE.'
	},
	{
		bank: 'boa',
		label: 'Bank of Abyssinia',
		accountName: 'Ephrata',
		account: '00000000',
		referenceLabel: 'Transaction reference',
		referenceHint: 'From your BoA SMS or receipt.',
		extra: {
			name: 'accountSuffix',
			label: 'Last 5 digits of your account',
			hint: 'The account you paid from.'
		}
	}
];

export function getPaymentMethod(bank: string) {
	return paymentMethods.find((m) => m.bank === bank);
}
