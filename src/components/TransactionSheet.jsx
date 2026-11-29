import React from 'react';
import { FiCopy, FiShare2, FiCheck } from 'react-icons/fi';
import BottomSheet from './BottomSheet';
import { TxIcon } from './TransactionRow';
import { useToast } from '../context/ToastContext';
import { useBank } from '../context/BankContext';
import { categoryOf, dateTimeLabel, formatINR, maskAccount } from '../utils/format';
import { receiptText, shareText } from '../utils/receipt';

const Row = ({ label, children }) => (
    <div className="sb-detail-row">
        <span className="sb-detail-label">{label}</span>
        <span className="sb-detail-value">{children}</span>
    </div>
);

const TransactionSheet = ({ tx, onClose }) => {
    const { toast } = useToast();
    const { state } = useBank();
    const { user } = state;

    const copyRef = async () => {
        try {
            await navigator.clipboard.writeText(tx.ref);
            toast('Reference copied', 'success');
        } catch {
            toast('Could not copy', 'error');
        }
    };

    return (
        <BottomSheet open={!!tx} onClose={onClose} title="Transaction details">
            {tx && (
                <>
                    <div className="sb-receipt-top">
                        <TxIcon tx={tx} size={56} />
                        <div className={`sb-receipt-amount ${tx.type}`}>
                            {tx.type === 'credit' ? '+' : '−'}{formatINR(tx.amount)}
                        </div>
                        <div className="sb-status-pill"><FiCheck size={14} /> Successful</div>
                    </div>

                    <div className="sb-detail-card">
                        <Row label="Description">{tx.description}</Row>
                        <Row label="Category">{categoryOf(tx)}</Row>
                        <Row label="Type">{tx.type === 'credit' ? 'Money in' : 'Money out'}</Row>
                        <Row label="Date & time">{dateTimeLabel(tx.date)}</Row>
                        {tx.balanceAfter != null && <Row label="Balance after">{formatINR(tx.balanceAfter)}</Row>}
                        {user && <Row label="Account">{maskAccount(user.accountNo)}</Row>}
                        {tx.ref && (
                            <Row label="Reference no.">
                                <button className="sb-inline-copy" onClick={copyRef} aria-label="Copy reference number">
                                    {tx.ref} <FiCopy size={13} />
                                </button>
                            </Row>
                        )}
                    </div>

                    <button className="sb-btn sb-btn-secondary" onClick={() => shareText(receiptText(tx, user), toast)}>
                        <FiShare2 size={18} /> Share receipt
                    </button>
                </>
            )}
        </BottomSheet>
    );
};

export default TransactionSheet;
