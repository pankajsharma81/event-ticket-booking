import type { InputHTMLAttributes } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
}

export const Field = ({ label, ...rest }: FieldProps) => (
    <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-300">{label}</span>
        <input
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            {...rest}
        />
    </label>
);