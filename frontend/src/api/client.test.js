import { afterEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse } from '../test/fixtures';
import { ApiError, onUnauthorized, request, tokenStore } from './client';

afterEach(() => {
    vi.unstubAllGlobals();
    onUnauthorized(null);
});

describe('api client', () => {
    it('returns data and sends the saved token', async () => {
        const fetchMock = vi.fn(() => jsonResponse({ success: true, data: { ok: 1 } }));
        vi.stubGlobal('fetch', fetchMock);
        tokenStore.set('abc');

        const data = await request('/runs', { query: { limit: 5, category: undefined } });

        expect(data).toEqual({ ok: 1 });
        const [url, options] = fetchMock.mock.calls[0];
        expect(String(url)).toMatch(/\/api\/runs\?limit=5$/);
        expect(options.headers.Authorization).toBe('Bearer abc');
    });

    it('sends JSON bodies', async () => {
        const fetchMock = vi.fn(() => jsonResponse({ success: true, data: {} }));
        vi.stubGlobal('fetch', fetchMock);

        await request('/replacement/fifo', { method: 'POST', body: { frames: 3 } });

        const options = fetchMock.mock.calls[0][1];
        expect(options.headers['Content-Type']).toBe('application/json');
        expect(options.body).toBe('{"frames":3}');
    });

    it('throws ApiError with the backend message and details', async () => {
        vi.stubGlobal('fetch', vi.fn(() => jsonResponse({
            success: false,
            error: { message: 'Invalid input', details: [{ field: 'frames', message: 'too big' }] },
        }, 400)));

        const error = await request('/replacement/fifo', { method: 'POST', body: {} }).catch((e) => e);

        expect(error).toBeInstanceOf(ApiError);
        expect(error.status).toBe(400);
        expect(error.message).toBe('Invalid input');
        expect(error.details).toEqual([{ field: 'frames', message: 'too big' }]);
    });

    it('explains when the server cannot be reached', async () => {
        vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))));

        const error = await request('/health').catch((e) => e);

        expect(error.message).toMatch(/Cannot reach the MemLab server/);
    });

    it('calls the unauthorized handler when a logged in request gets 401', async () => {
        vi.stubGlobal('fetch', vi.fn(() => jsonResponse({ success: false, error: { message: 'Session expired' } }, 401)));
        const handler = vi.fn();
        onUnauthorized(handler);
        tokenStore.set('old-token');

        await request('/runs').catch(() => {});

        expect(handler).toHaveBeenCalledTimes(1);
    });
});
