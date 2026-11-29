import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { FiCheckCircle, FiAlertCircle, FiInfo } from 'react-icons/fi';

const ToastContext = createContext({ toast: () => { } });

const ICONS = { success: FiCheckCircle, error: FiAlertCircle, info: FiInfo };

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);

    const dismiss = useCallback((id) => {
        setToasts((t) => t.filter((x) => x.id !== id));
    }, []);

    const toast = useCallback((message, type = 'info', duration = 3200) => {
        const id = ++idRef.current;
        setToasts((t) => [...t.slice(-2), { id, message, type }]);
        setTimeout(() => dismiss(id), duration);
        return id;
    }, [dismiss]);

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div className="sb-toast-stack" role="status" aria-live="polite">
                {toasts.map((t) => {
                    const Icon = ICONS[t.type] || FiInfo;
                    return (
                        <button key={t.id} className={`sb-toast sb-toast-${t.type}`} onClick={() => dismiss(t.id)}>
                            <Icon size={18} aria-hidden="true" />
                            <span>{t.message}</span>
                        </button>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
