import { dateTimeLabel, formatINR, maskAccount } from './format';

export const receiptText = (tx, user) => [
    'SmartBank — Transaction Receipt',
    `${tx.type === 'credit' ? 'Credited' : 'Debited'}: ${formatINR(tx.amount)}`,
    `Description: ${tx.description}`,
    `Date: ${dateTimeLabel(tx.date)}`,
    tx.ref ? `Reference: ${tx.ref}` : null,
    user ? `Account: ${user.name} ${maskAccount(user.accountNo)}` : null
].filter(Boolean).join('\n');

/** Use the native share sheet when available, otherwise copy to clipboard. */
export const shareText = async (text, toast) => {
    try {
        if (navigator.share) {
            await navigator.share({ text });
        } else {
            await navigator.clipboard.writeText(text);
            toast('Receipt copied to clipboard', 'success');
        }
    } catch (e) {
        if (e?.name !== 'AbortError') toast('Could not share receipt', 'error');
    }
};
