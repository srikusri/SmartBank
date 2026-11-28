import React, { useMemo, useState } from 'react';
import { FiSearch, FiDownload } from 'react-icons/fi';
import { useBank } from '../context/BankContext';
import { useToast } from '../context/ToastContext';
import TransactionRow from '../components/TransactionRow';
import TransactionSheet from '../components/TransactionSheet';
import { categoryOf, dayLabel, formatINR, maskAccount, transactionsToCSV } from '../utils/format';

const FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'credit', label: 'Money in' },
    { id: 'debit', label: 'Money out' }
];

const Passbook = () => {
    const { state } = useBank();
    const { toast } = useToast();
    const { transactions, user, balance } = state;

    const [filter, setFilter] = useState('all');
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState(null);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return transactions.filter((t) => {
            if (filter !== 'all' && t.type !== filter) return false;
            if (!q) return true;
            return (
                t.description.toLowerCase().includes(q) ||
                categoryOf(t).toLowerCase().includes(q) ||
                (t.ref || '').toLowerCase().includes(q) ||
                String(t.amount).includes(q)
            );
        });
    }, [transactions, filter, query]);

    // Group by calendar day, newest first
    const groups = useMemo(() => {
        const map = new Map();
        filtered.forEach((t) => {
            const label = dayLabel(t.date);
            if (!map.has(label)) map.set(label, []);
            map.get(label).push(t);
        });
        return [...map.entries()];
    }, [filtered]);

    const exportCSV = () => {
        if (filtered.length === 0) { toast('Nothing to export', 'info'); return; }
        const blob = new Blob([transactionsToCSV(filtered)], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `smartbank-statement-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast('Statement downloaded', 'success');
    };

    return (
        <div style={{ padding: '16px', paddingBottom: '110px', minHeight: '100vh' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'left' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '24px' }}>Activity</h1>
                    <small style={{ color: 'var(--text-secondary)' }}>
                        {user?.name} · {maskAccount(user?.accountNo)} · Bal {formatINR(balance)}
                    </small>
                </div>
                <button className="sb-icon-btn" onClick={exportCSV} aria-label="Download statement as CSV" title="Download statement">
                    <FiDownload size={18} />
                </button>
            </div>

            <div className="sb-search" style={{ marginTop: '16px' }}>
                <FiSearch size={18} color="var(--text-secondary)" aria-hidden="true" />
                <input
                    type="search"
                    placeholder="Search by name, category, amount or ref"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search transactions"
                />
            </div>

            <div className="sb-chips" role="tablist" aria-label="Filter transactions">
                {FILTERS.map((f) => (
                    <button
                        key={f.id}
                        role="tab"
                        aria-selected={filter === f.id}
                        className={`sb-chip ${filter === f.id ? 'active' : ''}`}
                        onClick={() => setFilter(f.id)}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {groups.length === 0 ? (
                <div className="sb-empty">
                    {transactions.length === 0 ? 'No transactions yet.' : 'No transactions match your search.'}
                </div>
            ) : (
                groups.map(([label, items]) => (
                    <div key={label}>
                        <div className="sb-day">{label}</div>
                        <div className="sb-tx-list">
                            {items.map((tx) => (
                                <TransactionRow key={tx.id} tx={tx} onClick={setSelected} showBalance />
                            ))}
                        </div>
                    </div>
                ))
            )}

            <TransactionSheet tx={selected} onClose={() => setSelected(null)} />
        </div>
    );
};

export default Passbook;
