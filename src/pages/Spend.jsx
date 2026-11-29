import React, { useState } from 'react';
import { useBank } from '../context/BankContext';
import { useToast } from '../context/ToastContext';
import StoreItem from '../components/StoreItem';
import Loans from '../components/Loans';
import Subscriptions from '../components/Subscriptions';
import BottomSheet from '../components/BottomSheet';
import PinPad from '../components/PinPad';
import SuccessReceipt from '../components/SuccessReceipt';
import { formatINR } from '../utils/format';

const ITEMS = [
    { id: 1, name: 'Ice Cream', price: 20, icon: '🍦' },
    { id: 2, name: 'Comic Book', price: 50, icon: '📚' },
    { id: 3, name: 'Toy Car', price: 100, icon: '🏎️' },
    { id: 4, name: 'Video Game', price: 500, icon: '🎮' },
    { id: 5, name: 'Headphones', price: 250, icon: '🎧' },
    { id: 6, name: 'Skateboard', price: 800, icon: '🛹' },
];

const Spend = () => {
    const { state, updateBalance, verifyWalletPin } = useBank();
    const { toast } = useToast();
    const { balance, pin } = state;

    const [item, setItem] = useState(null);   // item being purchased
    const [receipt, setReceipt] = useState(null); // { ref, date } after success

    const close = () => { setItem(null); setReceipt(null); };

    const pay = () => {
        if (!item || balance < item.price) {
            toast('Insufficient balance', 'error');
            return;
        }
        const meta = updateBalance(item.price, `Bought ${item.name}`, 'debit', 'Shopping');
        setReceipt(meta);
    };

    const handlePin = (entered) => {
        if (!verifyWalletPin(entered)) {
            toast('Incorrect PIN', 'error');
            return false;
        }
        pay();
        return true;
    };

    return (
        <div style={{ padding: '16px', paddingBottom: '110px', minHeight: '100vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h1 style={{ margin: 0, fontSize: '24px' }}>Store 🛍️</h1>
                <div style={{ background: 'var(--bg-card)', padding: '6px 12px', borderRadius: '12px', fontWeight: 'bold', fontSize: '14px', boxShadow: '0 2px 8px var(--shadow-color)' }}>
                    {formatINR(balance)}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
                {ITEMS.map(it => (
                    <StoreItem
                        key={it.id}
                        item={it}
                        onBuy={setItem}
                        canAfford={balance >= it.price}
                    />
                ))}
            </div>

            <div style={{ marginTop: '30px' }}>
                <Subscriptions />
                <Loans />
            </div>

            <BottomSheet open={!!item} onClose={close} title={receipt ? 'Payment' : 'Confirm purchase'}>
                {item && !receipt && (
                    <>
                        <div className="sb-detail-card">
                            <div className="sb-detail-row"><span className="sb-detail-label">Item</span><span className="sb-detail-value">{item.icon} {item.name}</span></div>
                            <div className="sb-detail-row"><span className="sb-detail-label">Amount</span><span className="sb-detail-value">{formatINR(item.price)}</span></div>
                            <div className="sb-detail-row"><span className="sb-detail-label">Balance after</span><span className="sb-detail-value">{formatINR(balance - item.price)}</span></div>
                        </div>
                        {pin ? (
                            <PinPad title="Enter PIN to pay" subtitle="Confirm this purchase with your Secret Key" onComplete={handlePin} />
                        ) : (
                            <>
                                <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center' }}>
                                    Tip: set a Secret Key in Pay to protect your purchases.
                                </p>
                                <button className="sb-btn sb-btn-primary" onClick={pay}>Pay {formatINR(item.price)}</button>
                            </>
                        )}
                    </>
                )}
                {item && receipt && (
                    <SuccessReceipt
                        amount={item.price}
                        to={`${item.icon} ${item.name}`}
                        tx={{ type: 'debit', amount: item.price, description: `Bought ${item.name}`, ...receipt }}
                        onDone={close}
                    />
                )}
            </BottomSheet>
        </div>
    );
};

export default Spend;
