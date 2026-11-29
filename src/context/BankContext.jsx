/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useEffect, useContext } from 'react';
import { getStorage, setStorage, clearStorage } from '../utils/storage';
import { categoryOf, generateRef } from '../utils/format';
import { useToast } from './ToastContext';

const BankContext = createContext();

export const ACHIEVEMENTS = [
    { id: 'first_save', name: 'First Saver', icon: '🐷', description: 'Deposit money into savings' },
    { id: 'big_spender', name: 'Big Spender', icon: '🛍️', description: 'Buy an item costing ₹100+' },
    { id: 'math_whiz', name: 'Math Whiz', icon: '🤓', description: 'Complete 5 Math Quests' },
    { id: 'social_butterfly', name: 'Social Butterfly', icon: '🦋', description: 'Send money to a friend' }
];

const INITIAL_STATE = {
    user: null,
    balance: 0,
    savings: 0,
    fds: [], // { id, amount, interestRate, durationMonths, maturityDate, isRedeemed }
    // { id, ref, type, amount, description, category, date, balanceAfter }
    transactions: [],
    unlockedBadges: [],
    stats: {
        questsCompleted: 0,
        moneySent: 0
    },
    pin: null, // 4-digit PIN for transactions
    loans: [], // { id, amount, interestRate, dueDate, isPaid }
    subscriptions: [], // { id, name, amount, frequency, nextPaymentDate }
    savingsGoals: [], // { id, name, targetAmount, currentAmount, icon }
    hasSeenHelp: false // Track if user has seen the first-time help carousel
};

/**
 * Build a transaction record. `balanceAfter` is the account balance once this
 * transaction has been applied, so statements can show a running balance.
 */
const makeTxn = ({ type, amount, description, balanceAfter, category, id, ref, date }) => ({
    id: id ?? Date.now() + Math.floor(Math.random() * 1000),
    ref: ref ?? generateRef(),
    type,
    amount,
    description,
    category: category ?? categoryOf({ description }),
    date: date ?? new Date().toISOString(),
    balanceAfter
});

export const BankProvider = ({ children }) => {
    const [state, setState] = useState(INITIAL_STATE);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        const loadedData = getStorage();
        if (loadedData) {
            // Merge with initial state to ensure new fields (stats) exist if loading old data
            setState(() => ({ ...INITIAL_STATE, ...loadedData, stats: { ...INITIAL_STATE.stats, ...(loadedData.stats || {}) } }));
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        if (!loading) {
            setStorage(state);
            checkAchievements();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state, loading]);

    const checkAchievements = () => {
        const newBadges = [];
        const { savings, stats, unlockedBadges } = state;

        if (savings > 0 && !unlockedBadges.includes('first_save')) newBadges.push('first_save');
        if (stats.questsCompleted >= 5 && !unlockedBadges.includes('math_whiz')) newBadges.push('math_whiz');
        if (stats.moneySent > 0 && !unlockedBadges.includes('social_butterfly')) newBadges.push('social_butterfly');

        // Check transactions for big spender
        const bigPurchase = state.transactions.find(t => t.type === 'debit' && t.amount >= 100 && t.description.startsWith('Bought'));
        if (bigPurchase && !unlockedBadges.includes('big_spender')) newBadges.push('big_spender');

        if (newBadges.length > 0) {
            setState(prev => ({
                ...prev,
                unlockedBadges: [...prev.unlockedBadges, ...newBadges]
            }));
            const badgeNames = newBadges.map(id => ACHIEVEMENTS.find(a => a.id === id).name).join(', ');
            setTimeout(() => toast(`🏆 New achievement unlocked: ${badgeNames}!`, 'success', 4500), 500);
        }
    };

    const login = (userData) => {
        setState(prev => ({ ...prev, user: userData, balance: 100 }));
    };

    /**
     * Credit or debit the main account. Returns { id, ref, date } for the new
     * transaction so callers can show a receipt.
     */
    const updateBalance = (amount, description, type = 'credit', category) => {
        const meta = { id: Date.now() + Math.floor(Math.random() * 1000), ref: generateRef(), date: new Date().toISOString() };

        setState(prev => {
            if (type !== 'credit' && prev.balance < amount) return prev;
            const newBalance = type === 'credit' ? prev.balance + amount : prev.balance - amount;
            const newTransaction = makeTxn({ ...meta, type, amount, description, category, balanceAfter: newBalance });

            const newStats = { ...prev.stats };
            if (description === 'Quest Reward') newStats.questsCompleted += 1;
            if (description.startsWith('Sent to')) newStats.moneySent += 1;

            return {
                ...prev,
                balance: newBalance,
                transactions: [newTransaction, ...prev.transactions],
                stats: newStats
            };
        });

        return meta;
    };

    const depositToSavings = (amount) => {
        setState(prev => {
            if (prev.balance < amount) return prev;
            const balance = prev.balance - amount;
            return {
                ...prev,
                balance,
                savings: prev.savings + amount,
                transactions: [
                    makeTxn({ type: 'debit', amount, description: 'Deposit to Savings', balanceAfter: balance }),
                    ...prev.transactions
                ]
            };
        });
    };

    const withdrawFromSavings = (amount) => {
        setState(prev => {
            if (prev.savings < amount) return prev;
            const balance = prev.balance + amount;
            return {
                ...prev,
                balance,
                savings: prev.savings - amount,
                transactions: [
                    makeTxn({ type: 'credit', amount, description: 'Withdraw from Savings', balanceAfter: balance }),
                    ...prev.transactions
                ]
            };
        });
    };

    const createFD = (amount, durationMonths) => {
        setState(prev => {
            if (prev.balance < amount) return prev;

            const interestRate = 0.05; // 5% flat for demo
            const maturityDate = new Date(Date.now() + durationMonths * 60 * 1000).toISOString(); // 1 month = 1 minute for demo

            const newFD = {
                id: Date.now(),
                amount,
                interestRate,
                durationMonths,
                maturityDate,
                isRedeemed: false
            };

            const balance = prev.balance - amount;
            return {
                ...prev,
                balance,
                fds: [...(prev.fds || []), newFD],
                transactions: [
                    makeTxn({ type: 'debit', amount, description: `Opened FD for ${durationMonths} mins`, balanceAfter: balance }),
                    ...prev.transactions
                ]
            };
        });
    };

    const redeemFD = (fdId) => {
        const target = state.fds.find(f => f.id === fdId);
        if (target && !target.isRedeemed && Date.now() < new Date(target.maturityDate).getTime()) {
            toast('FD has not matured yet!', 'error');
            return;
        }

        setState(prev => {
            const fd = prev.fds.find(f => f.id === fdId);
            if (!fd || fd.isRedeemed) return prev;
            if (Date.now() < new Date(fd.maturityDate).getTime()) return prev;

            const interest = fd.amount * fd.interestRate;
            const totalAmount = fd.amount + interest;
            const balance = prev.balance + totalAmount;

            return {
                ...prev,
                balance,
                fds: prev.fds.map(f => f.id === fdId ? { ...f, isRedeemed: true } : f),
                transactions: [
                    makeTxn({ type: 'credit', amount: totalAmount, description: 'FD Maturity + Interest', balanceAfter: balance }),
                    ...prev.transactions
                ]
            };
        });
    };

    const setWalletPin = (pin) => {
        setState(prev => ({ ...prev, pin }));
    };

    const verifyWalletPin = (inputPin) => {
        return state.pin === inputPin;
    };

    const resetApp = () => {
        if (window.confirm("Are you sure you want to reset everything? This cannot be undone.")) {
            clearStorage();
            try { sessionStorage.clear(); } catch { /* ignore */ }
            setState(INITIAL_STATE);
            window.location.href = import.meta.env.BASE_URL || './'; // Force reload to clear any other state
        }
    };

    // --- Advanced Banking Features ---

    const takeLoan = (amount) => {
        setState(prev => {
            const interestRate = 0.10; // 10% interest
            const newLoan = {
                id: Date.now(),
                amount,
                totalRepayment: Math.floor(amount * (1 + interestRate)),
                interestRate,
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
                isPaid: false
            };
            const balance = prev.balance + amount;
            return {
                ...prev,
                balance,
                loans: [...(prev.loans || []), newLoan],
                transactions: [makeTxn({ type: 'credit', amount, description: 'Bank Loan', balanceAfter: balance }), ...prev.transactions]
            };
        });
    };

    const repayLoan = (loanId) => {
        setState(prev => {
            const loan = prev.loans.find(l => l.id === loanId);
            if (!loan || loan.isPaid || prev.balance < loan.totalRepayment) return prev;

            const balance = prev.balance - loan.totalRepayment;
            return {
                ...prev,
                balance,
                loans: prev.loans.map(l => l.id === loanId ? { ...l, isPaid: true } : l),
                transactions: [makeTxn({ type: 'debit', amount: loan.totalRepayment, description: 'Loan Repayment', balanceAfter: balance }), ...prev.transactions]
            };
        });
    };

    const addSubscription = (name, amount) => {
        setState(prev => ({
            ...prev,
            subscriptions: [...(prev.subscriptions || []), { id: Date.now(), name, amount, active: true }]
        }));
    };

    const paySubscription = (subId) => {
        setState(prev => {
            const sub = prev.subscriptions.find(s => s.id === subId);
            if (!sub || prev.balance < sub.amount) return prev;

            const balance = prev.balance - sub.amount;
            return {
                ...prev,
                balance,
                transactions: [makeTxn({ type: 'debit', amount: sub.amount, description: `Sub: ${sub.name}`, balanceAfter: balance }), ...prev.transactions]
            };
        });
    };

    const createSavingsGoal = (name, targetAmount, icon) => {
        setState(prev => ({
            ...prev,
            savingsGoals: [...(prev.savingsGoals || []), { id: Date.now(), name, targetAmount, currentAmount: 0, icon }]
        }));
    };

    const contributeToGoal = (goalId, amount) => {
        setState(prev => {
            if (prev.balance < amount) return prev;
            const balance = prev.balance - amount;
            return {
                ...prev,
                balance,
                savingsGoals: prev.savingsGoals.map(g => g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g),
                transactions: [makeTxn({ type: 'debit', amount, description: `Goal Contribution`, balanceAfter: balance }), ...prev.transactions]
            };
        });
    };

    const markHelpAsSeen = () => {
        setState(prev => ({ ...prev, hasSeenHelp: true }));
    };

    return (
        <BankContext.Provider value={{
            state, login, updateBalance, depositToSavings, withdrawFromSavings, createFD, redeemFD, resetApp, loading, setWalletPin, verifyWalletPin,
            takeLoan, repayLoan, addSubscription, paySubscription, createSavingsGoal, contributeToGoal, markHelpAsSeen
        }}>
            {children}
        </BankContext.Provider>
    );
};

export const useBank = () => useContext(BankContext);
