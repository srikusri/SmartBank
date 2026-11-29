import React, { useId } from 'react';

/**
 * SmartBank mark: a columned bank building with a gold ₹ coin in the pediment.
 * `tile` draws the rounded gradient app-icon background; without it only the
 * white mark and coin are drawn (for use on a coloured surface).
 */
const Logo = ({ size = 96, tile = false, style, className }) => {
    const uid = useId().replace(/:/g, '');
    const bg = `sb-bg-${uid}`;
    const coin = `sb-coin-${uid}`;

    return (
        <svg
            viewBox="0 0 512 512"
            width={size}
            height={size}
            role="img"
            aria-label="SmartBank"
            style={style}
            className={className}
        >
            <defs>
                <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#4f35e8" />
                    <stop offset="0.55" stopColor="#7c5cff" />
                    <stop offset="1" stopColor="#a78bfa" />
                </linearGradient>
                <linearGradient id={coin} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fcd34d" />
                    <stop offset="1" stopColor="#f59e0b" />
                </linearGradient>
            </defs>
            {tile && <rect width="512" height="512" rx="112" fill={`url(#${bg})`} />}
            <g fill="#fff">
                <polygon points="256,92 420,190 92,190" />
                <rect x="100" y="198" width="312" height="12" rx="6" />
                <rect x="118" y="222" width="40" height="144" rx="8" />
                <rect x="197" y="222" width="40" height="144" rx="8" />
                <rect x="275" y="222" width="40" height="144" rx="8" />
                <rect x="354" y="222" width="40" height="144" rx="8" />
                <rect x="100" y="372" width="312" height="14" rx="7" />
                <rect x="84" y="392" width="344" height="18" rx="9" />
            </g>
            <circle cx="256" cy="150" r="30" fill={`url(#${coin})`} />
            <circle cx="256" cy="150" r="24" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2" />
            <path
                d="M244 139H268M244 149H268M247 139H254a5 5 0 0 1 0 10H247M247 149H250L262 164"
                fill="none" stroke="#92400e" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"
            />
        </svg>
    );
};

export default Logo;
