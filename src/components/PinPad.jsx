import React, { useCallback, useEffect, useState } from 'react';
import { FiDelete } from 'react-icons/fi';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

/**
 * Numeric PIN entry like a real banking app.
 * `onComplete(pin)` is called once 4 digits are entered; return `false`
 * to signal a wrong PIN (the dots shake and clear).
 */
const PinPad = ({ title, subtitle, onComplete, length = 4, disabled = false }) => {
    const [pin, setPin] = useState('');
    const [shake, setShake] = useState(false);

    const press = useCallback((key) => {
        if (disabled) return;
        if (key === 'del') {
            setPin((p) => p.slice(0, -1));
        } else if (/^\d$/.test(key)) {
            setPin((p) => (p.length < length ? p + key : p));
        }
    }, [disabled, length]);

    // Submit when complete
    useEffect(() => {
        if (pin.length !== length) return undefined;
        const t = setTimeout(async () => {
            const ok = await onComplete(pin);
            if (ok === false) {
                setShake(true);
                if (navigator.vibrate) navigator.vibrate(120);
                setTimeout(() => { setShake(false); setPin(''); }, 450);
            }
        }, 120);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pin]);

    // Physical keyboard support (desktop)
    useEffect(() => {
        const onKey = (e) => {
            if (/^\d$/.test(e.key)) press(e.key);
            else if (e.key === 'Backspace') press('del');
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [press]);

    return (
        <div className="sb-pinpad">
            {title && <h2 className="sb-pin-title">{title}</h2>}
            {subtitle && <p className="sb-pin-sub">{subtitle}</p>}

            <div className={`sb-pin-dots ${shake ? 'sb-shake' : ''}`} aria-label={`${pin.length} of ${length} digits entered`}>
                {Array.from({ length }).map((_, i) => (
                    <span key={i} className={`sb-pin-dot ${i < pin.length ? 'filled' : ''}`} />
                ))}
            </div>

            <div className="sb-keypad">
                {KEYS.map((k, i) => (
                    k === '' ? <span key={i} /> : (
                        <button
                            key={i}
                            type="button"
                            className="sb-key"
                            onClick={() => press(k)}
                            disabled={disabled}
                            aria-label={k === 'del' ? 'Delete' : k}
                        >
                            {k === 'del' ? <FiDelete size={22} /> : k}
                        </button>
                    )
                ))}
            </div>
        </div>
    );
};

export default PinPad;
