import React from 'react';
import { FiCheck, FiShare2 } from 'react-icons/fi';
import { useToast } from '../context/ToastContext';
import { useBank } from '../context/BankContext';
import { dateTimeLabel, formatINR } from '../utils/format';
import { receiptText, shareText } from '../utils/receipt';

/** Animated "payment successful" screen with a receipt summary. */
const SuccessReceipt = ({ amount, description, to, tx, children, onDone, doneLabel = 'Done' }) => {
    const { toast } = useToast();
    const { state } = useBank();

    const receipt = tx || { type: 'debit', amount, description, date: new Date().toISOString() };

    return (
        <div className="sb-success">
            <div className="sb-success-tick" aria-hidden="true">
                <FiCheck size={44} strokeWidth={3} />
            </div>
            <h2 className="sb-success-title">Payment successful</h2>
            <div className="sb-success-amount">{formatINR(amount)}</div>
            {to && <p className="sb-success-to">Paid to <strong>{to}</strong></p>}

            <div className="sb-detail-card" style={{ width: '100%' }}>
                <div className="sb-detail-row">
                    <span className="sb-detail-label">Date & time</span>
                    <span className="sb-detail-value">{dateTimeLabel(receipt.date)}</span>
                </div>
                {receipt.ref && (
                    <div className="sb-detail-row">
                        <span className="sb-detail-label">Reference no.</span>
                        <span className="sb-detail-value">{receipt.ref}</span>
                    </div>
                )}
                <div className="sb-detail-row">
                    <span className="sb-detail-label">From</span>
                    <span className="sb-detail-value">{state.user?.name}</span>
                </div>
            </div>

            {children}

            <div className="sb-success-actions">
                <button className="sb-btn sb-btn-secondary" onClick={() => shareText(receiptText(receipt, state.user), toast)}>
                    <FiShare2 size={18} /> Share
                </button>
                <button className="sb-btn sb-btn-primary" onClick={onDone}>{doneLabel}</button>
            </div>
        </div>
    );
};

export default SuccessReceipt;
