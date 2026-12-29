import { request } from './client';

export const signup = ({ name, email, password }) =>
    request('/auth/signup', { method: 'POST', body: { name, email, password } });

export const login = ({ email, password }) =>
    request('/auth/login', { method: 'POST', body: { email, password } });

export const getMe = () => request('/auth/me');
