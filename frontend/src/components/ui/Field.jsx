import { useId } from 'react';

// A labelled input with an optional hint and the backend's messages for this field.
export default function Field({ label, hint, errors, multiline = false, className = '', ...inputProps }) {
    const id = useId();
    const messages = errors || [];
    const describedBy = [hint && `${id}-hint`, messages.length && `${id}-error`].filter(Boolean).join(' ');
    const Input = multiline ? 'textarea' : 'input';

    return (
        <div className={`field ${messages.length ? 'field-invalid' : ''} ${className}`}>
            <label htmlFor={id}>{label}</label>
            <Input
                id={id}
                aria-invalid={messages.length > 0}
                aria-describedby={describedBy || undefined}
                {...inputProps}
            />
            {hint && <small id={`${id}-hint`} className="field-hint">{hint}</small>}
            {messages.length > 0 && (
                <ul id={`${id}-error`} className="field-errors">
                    {messages.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
            )}
        </div>
    );
}
