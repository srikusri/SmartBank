import React, { useEffect } from 'react';
import { FiX } from 'react-icons/fi';

const BottomSheet = ({ open, onClose, title, children }) => {
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
        document.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prev;
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="sb-sheet-backdrop" onClick={onClose}>
            <div
                className="sb-sheet"
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="sb-sheet-handle" />
                <div className="sb-sheet-head">
                    <h3>{title}</h3>
                    <button className="sb-icon-btn" onClick={onClose} aria-label="Close">
                        <FiX size={20} />
                    </button>
                </div>
                <div className="sb-sheet-body">{children}</div>
            </div>
        </div>
    );
};

export default BottomSheet;
