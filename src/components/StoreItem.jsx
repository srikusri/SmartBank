import React from 'react';
import { formatINRShort } from '../utils/format';

const StoreItem = ({ item, onBuy, canAfford }) => {
    return (
        <div style={{
            background: 'var(--bg-card)',
            borderRadius: '16px',
            padding: '15px',
            textAlign: 'center',
            boxShadow: '0 2px 8px var(--shadow-color)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
        }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>{item.icon}</div>
            <h3 style={{ margin: '0 0 5px', fontSize: '16px' }}>{item.name}</h3>
            <p style={{ color: 'var(--text-secondary)', margin: '0 0 10px', fontSize: '14px' }}>{formatINRShort(item.price)}</p>

            <button
                onClick={() => onBuy(item)}
                disabled={!canAfford}
                style={{
                    background: canAfford ? 'linear-gradient(135deg, #5b3df5, #7c5cff)' : 'var(--border-color)',
                    color: canAfford ? 'white' : 'var(--text-secondary)',
                    border: 'none',
                    padding: '10px',
                    borderRadius: '10px',
                    cursor: canAfford ? 'pointer' : 'not-allowed',
                    fontWeight: 'bold'
                }}
            >
                {canAfford ? 'Buy' : 'Insufficient balance'}
            </button>
        </div>
    );
};

export default StoreItem;
