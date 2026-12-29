import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/authApi';
import { onUnauthorized, tokenStore } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    // Only wait for /auth/me when a token was saved from an earlier visit.
    const [checking, setChecking] = useState(() => Boolean(tokenStore.get()));
    const [notice, setNotice] = useState('');

    useEffect(() => {
        onUnauthorized(() => {
            tokenStore.clear();
            setUser(null);
            setNotice('Your session has expired. Please log in again.');
        });

        if (!tokenStore.get())
            return;

        authApi.getMe()
            .then((data) => setUser(data.user))
            .catch((err) => {
                if (err.status === 401)
                    tokenStore.clear();
            })
            .finally(() => setChecking(false));
    }, []);

    const startSession = useCallback((data) => {
        tokenStore.set(data.token);
        setUser(data.user);
        setNotice('');
        return data.user;
    }, []);

    const login = useCallback(
        async (credentials) => startSession(await authApi.login(credentials)),
        [startSession]
    );

    const signup = useCallback(
        async (details) => startSession(await authApi.signup(details)),
        [startSession]
    );

    const logout = useCallback(() => {
        tokenStore.clear();
        setUser(null);
        setNotice('');
    }, []);

    const value = useMemo(
        () => ({ user, checking, notice, login, signup, logout }),
        [user, checking, notice, login, signup, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context)
        throw new Error('useAuth must be used inside AuthProvider');
    return context;
}
