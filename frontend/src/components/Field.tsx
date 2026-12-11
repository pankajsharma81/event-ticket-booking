import type { InputHTMLAttributes } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
}

export const Field = ({ label, ...rest }: FieldProps) => (
    <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
        <input className="input" {...rest} />
    </label>
);