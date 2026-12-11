import { useEffect } from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
    title: string;
    subtitle?: string;
    onClose: () => void;
    children: ReactNode;
}

export const Modal = ({ title, subtitle, onClose, children }: ModalProps) => {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-40 flex items-end justify-center overflow-y-auto bg-black/70 sm:items-center sm:p-4"
            onClick={onClose}
        >
            <div
                className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-white/10 bg-slate-900 p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-xl font-bold text-white">{title}</h2>
                {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
                <div className="mt-5">{children}</div>
            </div>
        </div>
    );
};