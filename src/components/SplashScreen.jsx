import React, { useEffect, useState } from 'react';
import Logo from './Logo';

const SplashScreen = ({ onFinish }) => {
    const [fadeOut, setFadeOut] = useState(false);

    useEffect(() => {
        // Start fade out after 2 seconds
        const timer1 = setTimeout(() => {
            setFadeOut(true);
        }, 2000);

        // Call onFinish after fade out completes (0.5s transition)
        const timer2 = setTimeout(() => {
            onFinish();
        }, 2500);

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
        };
    }, [onFinish]);

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'linear-gradient(135deg, #4f35e8 0%, #7c5cff 55%, #a78bfa 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            opacity: fadeOut ? 0 : 1,
            transition: 'opacity 0.5s ease-in-out',
            color: 'white'
        }}>
            <div className="sb-splash-logo">
                <Logo size={168} />
            </div>
            <h1 className="sb-splash-word" style={{
                fontSize: '38px',
                fontWeight: 800,
                margin: '14px 0 0',
                letterSpacing: '1px'
            }}>
                SmartBank
            </h1>
            <p className="sb-splash-tag" style={{
                fontSize: '16px',
                opacity: 0.9,
                marginTop: '8px',
                letterSpacing: '0.5px'
            }}>
                Learn. Earn. Spend.
            </p>

            <style>
                {`
                    .sb-splash-logo { animation: sb-logo-in 0.7s cubic-bezier(0.2, 1.3, 0.4, 1) both; filter: drop-shadow(0 10px 24px rgba(20, 10, 80, 0.35)); }
                    .sb-splash-word { animation: sb-rise 0.6s 0.25s ease-out both; }
                    .sb-splash-tag { animation: sb-rise 0.6s 0.4s ease-out both; }
                    @keyframes sb-logo-in { from { transform: scale(0.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
                    @keyframes sb-rise { from { transform: translateY(12px); opacity: 0; } to { transform: none; opacity: 1; } }
                    @media (prefers-reduced-motion: reduce) {
                        .sb-splash-logo, .sb-splash-word, .sb-splash-tag { animation: none; }
                    }
                `}
            </style>
        </div>
    );
};

export default SplashScreen;
