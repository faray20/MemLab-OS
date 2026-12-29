import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ErrorAlert, Notice } from '../components/ui/Alert';
import Field from '../components/ui/Field';
import { Spinner } from '../components/ui/Loader';
import { useAuth } from '../context/AuthContext';
import { useAction } from '../hooks/useApi';
import { fieldErrors } from '../utils/fieldErrors';
import AuthLayout from '../components/layout/AuthLayout';

export default function LoginPage() {
    const { login, notice } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: '', password: '' });
    const action = useAction(login);
    const errors = fieldErrors(action.error);

    const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    async function handleSubmit(e) {
        e.preventDefault();
        const user = await action.run(form);
        if (user)
            navigate(location.state?.from || '/', { replace: true });
    }

    return (
        <AuthLayout title="Log in" subtitle="Run allocation, paging and page replacement on the MemLab OS core.">
            {notice && <Notice tone="warning">{notice}</Notice>}
            <ErrorAlert error={action.error} hideDetails />

            <form onSubmit={handleSubmit} className="stack" noValidate>
                <Field label="Email" name="email" type="email" autoComplete="email" required
                    value={form.email} onChange={update} errors={errors.email} />
                <Field label="Password" name="password" type="password" autoComplete="current-password" required
                    value={form.password} onChange={update} errors={errors.password} />

                <button type="submit" className="btn btn-primary btn-block" disabled={action.loading}>
                    {action.loading ? <><Spinner small /> Logging in…</> : 'Log in'}
                </button>
            </form>

            <p className="auth-switch">
                No account yet? <Link to="/signup">Sign up</Link>
            </p>
            <p className="auth-demo">
                Demo account: <code>demo@memlab.com</code> / <code>demo1234</code>
                <button type="button" className="link-button"
                    onClick={() => setForm({ email: 'demo@memlab.com', password: 'demo1234' })}>
                    Fill in
                </button>
            </p>
        </AuthLayout>
    );
}
