import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader } from '../ui/Loader';

// Pages that need a login. Sends guests to /login and remembers where they wanted to go.
export function ProtectedRoute() {
    const { user, checking } = useAuth();
    const location = useLocation();

    if (checking)
        return <div className="center-screen"><Loader label="Checking your session…" /></div>;

    if (!user)
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;

    return <Outlet />;
}

// Login and signup: a logged in user goes straight to the app.
export function GuestRoute() {
    const { user, checking } = useAuth();

    if (checking)
        return <div className="center-screen"><Loader label="Checking your session…" /></div>;

    if (user)
        return <Navigate to="/" replace />;

    return <Outlet />;
}
