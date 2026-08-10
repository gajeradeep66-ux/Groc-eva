import React, { createContext, useState, useContext } from 'react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const showToast = (message, type = 'success') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3500);
    };

    const removeToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed bottom-6 right-6 z-9999 flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        onClick={() => removeToast(toast.id)}
                        className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-2xl border backdrop-blur-md animate-toast transition-all duration-300 cursor-pointer ${
                            toast.type === 'error'
                                ? 'bg-red-950/90 border-red-500/40 text-red-200 shadow-red-950/50'
                                : toast.type === 'info'
                                ? 'bg-cyan-950/90 border-cyan-500/40 text-cyan-200 shadow-cyan-950/50'
                                : 'bg-blue-950/90 border-blue-500/40 text-blue-100 shadow-blue-950/50'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <span className="text-xl">
                                {toast.type === 'error' ? '⚠️' : toast.type === 'info' ? 'ℹ️' : '🛒'}
                            </span>
                            <p className="text-sm font-medium leading-snug">{toast.message}</p>
                        </div>
                        <button className="text-xs opacity-70 hover:opacity-100 ml-4 font-bold">✕</button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => useContext(ToastContext);
