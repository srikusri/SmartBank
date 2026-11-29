import {
    FiAward, FiShoppingBag, FiArchive, FiTrendingUp, FiSend, FiFileText,
    FiRepeat, FiDollarSign, FiCreditCard, FiPercent
} from 'react-icons/fi';

const inr = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

/** ₹1,23,456.00 (Indian digit grouping) */
export const formatINR = (value) => inr.format(Number(value) || 0);

/** ₹1,23,456 — no paise, for compact UI */
export const formatINRShort = (value) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
        .format(Number(value) || 0);

/** "•••• 1234" */
export const maskAccount = (accountNo = '') => {
    const s = String(accountNo);
    return s.length > 4 ? `•••• ${s.slice(-4)}` : s;
};

export const greeting = (date = new Date()) => {
    const h = date.getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
};

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Label for a statement group: Today / Yesterday / 12 Nov 2026 */
export const dayLabel = (iso) => {
    const d = new Date(iso);
    const diffDays = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86400000);
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const timeLabel = (iso) =>
    new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

export const dateTimeLabel = (iso) =>
    `${new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}, ${timeLabel(iso)}`;

/** Bank-style reference number, e.g. SB2611281045A7K3Q9 */
export const generateRef = () => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}`;
    const rand = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
    return `SB${stamp}${rand}`;
};

export const CATEGORIES = {
    Rewards: { icon: FiAward, color: '#F59E0B' },
    Shopping: { icon: FiShoppingBag, color: '#EC4899' },
    Savings: { icon: FiArchive, color: '#3B82F6' },
    Investments: { icon: FiTrendingUp, color: '#8B5CF6' },
    Transfers: { icon: FiSend, color: '#14B8A6' },
    Bills: { icon: FiRepeat, color: '#F97316' },
    Loans: { icon: FiCreditCard, color: '#EF4444' },
    Interest: { icon: FiPercent, color: '#10B981' },
    Others: { icon: FiDollarSign, color: '#64748B' }
};

export const receiptIcon = FiFileText;

/**
 * Work out a category from a transaction. New transactions store `category`;
 * older ones (saved before this field existed) are derived from the description.
 */
export const categoryOf = (tx) => {
    if (tx.category && CATEGORIES[tx.category]) return tx.category;
    const d = tx.description || '';
    if (d === 'Quest Reward') return 'Rewards';
    if (d === 'Interest Earned' || d.includes('Interest')) return 'Interest';
    if (/^(Bought|Sold) \d+ /.test(d)) return 'Investments';
    if (d.startsWith('Bought')) return 'Shopping';
    if (d.includes('Savings') || d.startsWith('Goal') || d.includes('FD')) return 'Savings';
    if (d.includes('Loan')) return 'Loans';
    if (d.startsWith('Sub:')) return 'Bills';
    if (d.startsWith('Sent') || d.startsWith('Received')) return 'Transfers';
    return 'Others';
};

/** Escape a value for CSV output */
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export const transactionsToCSV = (transactions) => {
    const rows = [['Date', 'Reference', 'Description', 'Category', 'Type', 'Amount (INR)', 'Balance (INR)']];
    transactions.forEach((tx) => {
        rows.push([
            new Date(tx.date).toLocaleString('en-IN'),
            tx.ref || '',
            tx.description,
            categoryOf(tx),
            tx.type === 'credit' ? 'Credit' : 'Debit',
            Number(tx.amount).toFixed(2),
            tx.balanceAfter != null ? Number(tx.balanceAfter).toFixed(2) : ''
        ]);
    });
    return rows.map((r) => r.map(csvCell).join(',')).join('\n');
};
