import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';
import { tokenStore } from '../api/client';
import { jsonResponse, replacementResult } from '../test/fixtures';

const user = { id: 1, name: 'Ali', email: 'ali@example.com' };

// Fake backend: routes map "METHOD /path" to a response.
function mockBackend(routes) {
    const fetchMock = vi.fn((url, options = {}) => {
        const { pathname } = new URL(url);
        const key = `${options.method || 'GET'} ${pathname.replace(/^\/api/, '')}`;
        const route = routes[key];
        if (!route)
            return jsonResponse({ success: false, error: { message: `No mock for ${key}` } }, 404);
        return typeof route === 'function' ? route(options) : jsonResponse(route.body, route.status);
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
}

function renderApp(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <AuthProvider>
                <App />
            </AuthProvider>
        </MemoryRouter>
    );
}

afterEach(() => vi.unstubAllGlobals());

describe('authentication', () => {
    it('sends guests to the login page', async () => {
        mockBackend({});
        renderApp('/history');
        expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    });

    it('shows the error for a wrong password', async () => {
        mockBackend({
            'POST /auth/login': { status: 401, body: { success: false, error: { message: 'Invalid email or password' } } },
        });
        renderApp('/login');

        await userEvent.type(screen.getByLabelText('Email'), 'ali@example.com');
        await userEvent.type(screen.getByLabelText('Password'), 'wrong');
        await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    });

    it('logs in and opens the dashboard', async () => {
        mockBackend({
            'POST /auth/login': { body: { success: true, data: { user, token: 'tok' } } },
            'GET /health': { body: { success: true, data: { server: 'ok', core: 'ready', database: 'ok' } } },
            'GET /runs': { body: { success: true, data: { runs: [], limit: 5, offset: 0 } } },
        });
        renderApp('/login');

        await userEvent.type(screen.getByLabelText('Email'), 'ali@example.com');
        await userEvent.type(screen.getByLabelText('Password'), 'secret123');
        await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

        expect(await screen.findByRole('heading', { name: 'Hello, Ali' })).toBeInTheDocument();
        expect(await screen.findByText('No runs yet')).toBeInTheDocument();
        expect(tokenStore.get()).toBe('tok');
    });

    it('checks that passwords match on signup', async () => {
        const fetchMock = mockBackend({});
        renderApp('/signup');

        await userEvent.type(screen.getByLabelText('Name'), 'Ali');
        await userEvent.type(screen.getByLabelText('Email'), 'ali@example.com');
        await userEvent.type(screen.getByLabelText('Password'), 'secret123');
        await userEvent.type(screen.getByLabelText('Confirm password'), 'secret124');
        await userEvent.click(screen.getByRole('button', { name: 'Sign up' }));

        expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });
});

describe('simulation pages', () => {
    function loggedIn(routes) {
        tokenStore.set('tok');
        return mockBackend({
            'GET /auth/me': { body: { success: true, data: { user } } },
            'GET /traces': { body: { success: true, data: { traces: [] } } },
            ...routes,
        });
    }

    it('runs page replacement and shows the result', async () => {
        const fetchMock = loggedIn({
            'POST /replacement/lru': { body: { success: true, data: { ...replacementResult, algorithm: 'lru' } } },
        });
        renderApp('/replacement');

        await userEvent.click(await screen.findByRole('radio', { name: 'LRU' }));
        await userEvent.click(screen.getByRole('button', { name: 'Run simulation' }));

        expect(await screen.findByRole('heading', { name: /Page frames · LRU · 3 frames/ })).toBeInTheDocument();
        const call = fetchMock.mock.calls.find(([url]) => String(url).includes('/replacement/lru'));
        expect(JSON.parse(call[1].body)).toMatchObject({ frames: '3' });
    });

    it('shows backend validation messages next to the field', async () => {
        loggedIn({
            'POST /allocation/first-fit': {
                status: 400,
                body: {
                    success: false,
                    error: { message: 'Invalid input', details: [{ field: 'blocks[1]', message: 'memory block size must be a positive whole number (got -5)' }] },
                },
            },
        });
        renderApp('/allocation');

        await userEvent.click(await screen.findByRole('button', { name: 'Run simulation' }));

        expect(await screen.findByText(/got -5/)).toBeInTheDocument();
        expect(screen.getByLabelText('Memory blocks')).toHaveAttribute('aria-invalid', 'true');
    });

    it('shows an empty history', async () => {
        loggedIn({ 'GET /runs': { body: { success: true, data: { runs: [], limit: 10, offset: 0 } } } });
        renderApp('/history');
        expect(await screen.findByText('No runs yet')).toBeInTheDocument();
    });

    it('shows a friendly message for a run that does not exist', async () => {
        loggedIn({ 'GET /runs/999': { status: 404, body: { success: false, error: { message: 'Run not found' } } } });
        renderApp('/history/999');
        expect(await screen.findByText('Run not found')).toBeInTheDocument();
    });
});
