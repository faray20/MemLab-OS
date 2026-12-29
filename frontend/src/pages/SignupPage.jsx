import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ErrorAlert } from '../components/ui/Alert';
import Field from '../components/ui/Field';
import { Spinner } from '../components/ui/Loader';
import { useAuth } from '../context/AuthContext';
import { useAction } from '../hooks/useApi';
import { fieldErrors } from '../utils/fieldErrors';
import AuthLayout from '../components/layout/AuthLayout';

export default function SignupPage() {
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
    const [mismatch, setMismatch] = useState(false);
    const action = useAction(signup);
    const errors = fieldErrors(action.error);

    const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    async function handleSubmit(e) {
        e.preventDefault();
        if (form.password !== form.confirm) {
            setMismatch(true);
            return;
        }
        setMismatch(false);
        const { confirm, ...details } = form;
        const user = await action.run(details);
        if (user)
            navigate('/', { replace: true });
    }

    return (
        <AuthLayout title="Create an account" subtitle="Your runs and traces are saved to your account.">
            <ErrorAlert error={action.error} hideDetails />

            <form onSubmit={handleSubmit} className="stack" noValidate>
                <Field label="Name" name="name" autoComplete="name" required
                    value={form.name} onChange={update} errors={errors.name} />
                <Field label="Email" name="email" type="email" autoComplete="email" required
                    value={form.email} onChange={update} errors={errors.email} />
                <Field label="Password" name="password" type="password" autoComplete="new-password" required
                    hint="At least 6 characters." value={form.password} onChange={update} errors={errors.password} />
                <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" required
                    value={form.confirm} onChange={update}
                    errors={mismatch ? ['Passwords do not match'] : undefined} />

                <button type="submit" className="btn btn-primary btn-block" disabled={action.loading}>
                    {action.loading ? <><Spinner small /> Creating account…</> : 'Sign up'}
                </button>
            </form>

            <p className="auth-switch">
                Already have an account? <Link to="/login">Log in</Link>
            </p>
        </AuthLayout>
    );
}
