import React from 'react';
import { CATEGORIES, categoryOf, formatINR, timeLabel } from '../utils/format';

export const TxIcon = ({ tx, size = 44 }) => {
    const cat = CATEGORIES[categoryOf(tx)];
    const Icon = cat.icon;
    return (
        <span
            className="sb-tx-icon"
            style={{ width: size, height: size, background: `${cat.color}22`, color: cat.color }}
            aria-hidden="true"
        >
            <Icon size={size * 0.45} />
        </span>
    );
};

const TransactionRow = ({ tx, onClick, showBalance = false }) => {
    const credit = tx.type === 'credit';
    return (
        <button className="sb-tx-row" onClick={() => onClick?.(tx)}>
            <TxIcon tx={tx} />
            <span className="sb-tx-main">
                <span className="sb-tx-title">{tx.description}</span>
                <span className="sb-tx-meta">{categoryOf(tx)} · {timeLabel(tx.date)}</span>
            </span>
            <span className="sb-tx-amt-wrap">
                <span className={`sb-tx-amt ${credit ? 'credit' : 'debit'}`}>
                    {credit ? '+' : '−'}{formatINR(tx.amount)}
                </span>
                {showBalance && tx.balanceAfter != null && (
                    <span className="sb-tx-bal">Bal {formatINR(tx.balanceAfter)}</span>
                )}
            </span>
        </button>
    );
};

export default TransactionRow;
