import React, { useEffect, useRef, useState } from 'react';
import { useBank } from '../context/BankContext';
import { useToast } from '../context/ToastContext';
import PinPad from './PinPad';
import { SESSION_KEY, lockApp } from '../utils/lock';

const AUTO_LOCK_MS = 60 * 1000; // lock after 1 minute in the background
const MAX_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 30;

/** Full-screen PIN lock, shown when a Secret Key is set. */
const AppLock = () => {
    const { state, verifyWalletPin, resetApp } = useBank();
    const { toast } = useToast();
    const { user, pin } = state;

    const [locked, setLocked] = useState(() => {
        try { return sessionStorage.getItem(SESSION_KEY) !== '1'; } catch { return true; }
    });
    const [attempts, setAttempts] = useState(0);
    const [cooldown, setCooldown] = useState(0);
    const hiddenAt = useRef(null);

    // Re-lock on demand and after time in the background
    useEffect(() => {
        const onLock = () => setLocked(true);
        const onVisibility = () => {
            if (document.hidden) {
                hiddenAt.current = Date.now();
            } else if (hiddenAt.current && Date.now() - hiddenAt.current > AUTO_LOCK_MS) {
                lockApp();
            }
        };
        window.addEventListener('smartbank:lock', onLock);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            window.removeEventListener('smartbank:lock', onLock);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, []);

    // Cooldown ticker after too many wrong attempts
    useEffect(() => {
        if (cooldown <= 0) return undefined;
        const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(t);
    }, [cooldown]);

    if (!user || !pin || !locked) return null;

    const handleComplete = (entered) => {
        if (verifyWalletPin(entered)) {
            try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* ignore */ }
            setAttempts(0);
            setLocked(false);
            return true;
        }
        const next = attempts + 1;
        setAttempts(next);
        if (next >= MAX_ATTEMPTS) {
            setAttempts(0);
            setCooldown(COOLDOWN_SECONDS);
            toast(`Too many attempts. Try again in ${COOLDOWN_SECONDS}s.`, 'error');
        } else {
            toast(`Incorrect PIN. ${MAX_ATTEMPTS - next} attempt${MAX_ATTEMPTS - next === 1 ? '' : 's'} left.`, 'error');
        }
        return false;
    };

    return (
        <div className="sb-lock" role="dialog" aria-modal="true" aria-label="App locked">
            <div className="sb-lock-avatar">{user.avatar}</div>
            <p className="sb-lock-hello">Welcome back, {user.name}</p>
            <PinPad
                title="Enter your PIN"
                subtitle={cooldown > 0 ? `Locked for ${cooldown}s` : 'Unlock to view your account'}
                onComplete={handleComplete}
                disabled={cooldown > 0}
            />
            <button className="sb-link-btn" onClick={resetApp}>Forgot PIN?</button>
        </div>
    );
};

export default AppLock;
