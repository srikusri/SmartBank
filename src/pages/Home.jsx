import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FiEye, FiEyeOff, FiCopy, FiSettings, FiSend, FiDownload, FiArchive, FiFileText,
    FiAward, FiBarChart2, FiBookOpen, FiHelpCircle, FiLock, FiShare2, FiRefreshCw
} from 'react-icons/fi';
import { useBank, ACHIEVEMENTS } from '../context/BankContext';
import { useToast } from '../context/ToastContext';
import BottomSheet from '../components/BottomSheet';
import TransactionRow from '../components/TransactionRow';
import TransactionSheet from '../components/TransactionSheet';
import { lockApp } from '../utils/lock';
import { CATEGORIES, categoryOf, formatINR, formatINRShort, greeting, maskAccount } from '../utils/format';

const HIDE_KEY = 'sb_hide_balance';

const Home = () => {
    const { state, resetApp } = useBank();
    const { toast } = useToast();
    const navigate = useNavigate();
    const { user, balance, savings, fds, transactions, pin } = state;

    const [hidden, setHidden] = useState(() => {
        try { return localStorage.getItem(HIDE_KEY) === '1'; } catch { return false; }
    });
    const [menuOpen, setMenuOpen] = useState(false);
    const [selectedTx, setSelectedTx] = useState(null);

    const toggleHidden = () => {
        setHidden((h) => {
            try { localStorage.setItem(HIDE_KEY, h ? '0' : '1'); } catch { /* ignore */ }
            return !h;
        });
    };

    const copy = async (text, label) => {
        try {
            await navigator.clipboard.writeText(text);
            toast(`${label} copied`, 'success');
        } catch {
            toast('Could not copy', 'error');
        }
    };

    // Money in / out and spending breakdown for the current month
    const insights = useMemo(() => {
        const now = new Date();
        const monthTx = transactions.filter((t) => {
            const d = new Date(t.date);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
        const moneyIn = monthTx.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
        const outTx = monthTx.filter((t) => t.type === 'debit');
        const moneyOut = outTx.reduce((s, t) => s + t.amount, 0);
        const byCat = {};
        outTx.forEach((t) => { const c = categoryOf(t); byCat[c] = (byCat[c] || 0) + t.amount; });
        const breakdown = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 4);
        return { moneyIn, moneyOut, breakdown };
    }, [transactions]);

    const fdTotal = (fds || []).filter((f) => !f.isRedeemed).reduce((s, f) => s + f.amount, 0);
    const goalAmount = Number(user.goalAmount) || 0;
    const goalProgress = goalAmount > 0 ? Math.min((savings / goalAmount) * 100, 100) : 0;
    const mask = (value) => (hidden ? '₹ ••••••' : value);

    const shareApp = async () => {
        const url = `${window.location.origin}${import.meta.env.BASE_URL || '/'}`;
        const text = `I'm learning money skills on SmartBank! 🏆 Try it: ${url}`;
        try {
            if (navigator.share) await navigator.share({ text });
            else { await navigator.clipboard.writeText(text); toast('Invite link copied', 'success'); }
        } catch (e) {
            if (e?.name !== 'AbortError') toast('Could not share', 'error');
        }
    };

    const go = (path) => { setMenuOpen(false); navigate(path); };

    return (
        <div style={{ paddingBottom: '110px' }}>
            {/* Top bar */}
            <div className="sb-topbar">
                <div className="sb-topbar-user">
                    <div className="sb-avatar">{user.avatar}</div>
                    <div>
                        <small>{greeting()}</small>
                        <strong>{user.name}</strong>
                    </div>
                </div>
                <button className="sb-icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
                    <FiSettings size={20} />
                </button>
            </div>

            {/* Account card */}
            <div style={{ padding: '0 16px' }}>
                <div className="sb-account-card">
                    <div className="sb-card-row">
                        <span className="sb-card-label">{user.bankName} · Savings Account</span>
                        <button className="sb-card-chip" onClick={toggleHidden} aria-label={hidden ? 'Show balance' : 'Hide balance'}>
                            {hidden ? <FiEye size={14} /> : <FiEyeOff size={14} />} {hidden ? 'Show' : 'Hide'}
                        </button>
                    </div>
                    <p className="sb-card-label" style={{ margin: '18px 0 0' }}>Available balance</p>
                    <p className="sb-card-balance">{mask(formatINR(balance))}</p>

                    <div className="sb-card-foot">
                        <button className="sb-card-chip" onClick={() => copy(String(user.accountNo), 'Account number')} aria-label="Copy account number">
                            A/c {maskAccount(user.accountNo)} <FiCopy size={12} />
                        </button>
                        {user.upiId && (
                            <button className="sb-card-chip" onClick={() => copy(user.upiId, 'UPI ID')} aria-label="Copy UPI ID">
                                {user.upiId} <FiCopy size={12} />
                            </button>
                        )}
                    </div>
                    <div className="sb-card-foot">
                        <div className="sb-card-stat">Savings vault<strong>{mask(formatINRShort(savings))}</strong></div>
                        <div className="sb-card-stat">Fixed deposits<strong>{mask(formatINRShort(fdTotal))}</strong></div>
                    </div>
                </div>
            </div>

            {/* Quick actions */}
            <div className="sb-section">
                <div className="sb-actions">
                    <Link to="/wallet" className="sb-action">
                        <span className="sb-action-icon"><FiSend size={22} /></span>Scan &amp; Pay
                    </Link>
                    <Link to="/wallet?mode=receive" className="sb-action">
                        <span className="sb-action-icon"><FiDownload size={22} /></span>Receive
                    </Link>
                    <Link to="/save" className="sb-action">
                        <span className="sb-action-icon"><FiArchive size={22} /></span>Save
                    </Link>
                    <Link to="/passbook" className="sb-action">
                        <span className="sb-action-icon"><FiFileText size={22} /></span>Statement
                    </Link>
                </div>
            </div>

            {/* This month */}
            <div className="sb-section">
                <div className="sb-section-head"><h3>This month</h3></div>
                <div className="sb-card">
                    <div className="sb-insight-nums">
                        <div><small>Money in</small><strong className="sb-in">{mask(formatINRShort(insights.moneyIn))}</strong></div>
                        <div style={{ textAlign: 'right' }}><small>Money out</small><strong className="sb-out">{mask(formatINRShort(insights.moneyOut))}</strong></div>
                    </div>
                    {insights.moneyOut > 0 ? (
                        <>
                            <div className="sb-bar" role="img" aria-label="Spending breakdown by category">
                                {insights.breakdown.map(([cat, amt]) => (
                                    <span key={cat} style={{ width: `${(amt / insights.moneyOut) * 100}%`, background: CATEGORIES[cat].color }} />
                                ))}
                            </div>
                            <div className="sb-legend">
                                {insights.breakdown.map(([cat, amt]) => (
                                    <span key={cat}><i style={{ background: CATEGORIES[cat].color }} />{cat} {mask(formatINRShort(amt))}</span>
                                ))}
                            </div>
                        </>
                    ) : (
                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>No spending yet this month.</p>
                    )}
                </div>
            </div>

            {/* Goal */}
            <div className="sb-section">
                <div className="sb-section-head"><h3>🎯 {user.goal}</h3><Link to="/save">Add</Link></div>
                <div className="sb-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
                        <span>{mask(formatINRShort(savings))} of {formatINRShort(goalAmount)}</span>
                        <strong style={{ color: 'var(--success)' }}>{Math.round(goalProgress)}%</strong>
                    </div>
                    <div className="sb-bar" role="progressbar" aria-valuenow={Math.round(goalProgress)} aria-valuemin={0} aria-valuemax={100}>
                        <span style={{ width: `${goalProgress}%`, background: 'var(--success)', transition: 'width 0.5s ease' }} />
                    </div>
                </div>
            </div>

            {/* Explore */}
            <div className="sb-section">
                <div className="sb-section-head"><h3>Explore</h3></div>
                <div className="sb-tiles">
                    <Link to="/earn" className="sb-tile"><FiAward size={22} />Earn</Link>
                    <Link to="/market" className="sb-tile"><FiBarChart2 size={22} />Market</Link>
                    <Link to="/learn" className="sb-tile"><FiBookOpen size={22} />Learn</Link>
                    <Link to="/help" className="sb-tile"><FiHelpCircle size={22} />Help</Link>
                </div>
            </div>

            {/* Badges */}
            {state.unlockedBadges.length > 0 && (
                <div className="sb-section">
                    <div className="sb-section-head"><h3>🏆 My badges</h3></div>
                    <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '4px' }}>
                        {state.unlockedBadges.map((id) => {
                            const badge = ACHIEVEMENTS.find((a) => a.id === id);
                            return (
                                <div key={id} className="sb-card" style={{ minWidth: '84px', textAlign: 'center', padding: '10px' }}>
                                    <div style={{ fontSize: '28px' }}>{badge.icon}</div>
                                    <div style={{ fontSize: '11px', fontWeight: 700, marginTop: '4px' }}>{badge.name}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Recent activity */}
            <div className="sb-section">
                <div className="sb-section-head"><h3>Recent activity</h3><Link to="/passbook">See all</Link></div>
                {transactions.length === 0 ? (
                    <div className="sb-card sb-empty">No transactions yet.<br />Complete a quest in Earn to get started!</div>
                ) : (
                    <div className="sb-tx-list">
                        {transactions.slice(0, 5).map((tx) => (
                            <TransactionRow key={tx.id} tx={tx} onClick={setSelectedTx} />
                        ))}
                    </div>
                )}
            </div>

            <TransactionSheet tx={selectedTx} onClose={() => setSelectedTx(null)} />

            {/* More menu */}
            <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu">
                <div>
                    <button className="sb-menu-item" onClick={() => go('/earn')}><FiAward size={20} />Earn money</button>
                    <button className="sb-menu-item" onClick={() => go('/market')}><FiBarChart2 size={20} />Marketopolis</button>
                    <button className="sb-menu-item" onClick={() => go('/learn')}><FiBookOpen size={20} />Learn</button>
                    <button className="sb-menu-item" onClick={() => go('/help')}><FiHelpCircle size={20} />Help</button>
                    {pin && (
                        <button className="sb-menu-item" onClick={() => { setMenuOpen(false); lockApp(); }}><FiLock size={20} />Lock app</button>
                    )}
                    <button className="sb-menu-item" onClick={() => { setMenuOpen(false); shareApp(); }}><FiShare2 size={20} />Invite a friend</button>
                    <button className="sb-menu-item danger" onClick={() => { setMenuOpen(false); resetApp(); }}><FiRefreshCw size={20} />Reset app</button>
                </div>
            </BottomSheet>
        </div>
    );
};

export default Home;
