// The only place that talks to the backend. Every API module uses request().
// The backend always answers { success, data } or { success: false, error: { message, details } }.

const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'memlab_token';

export class ApiError extends Error {
    constructor(message, status = 0, details = []) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
    }
}

export const tokenStore = {
    get: () => localStorage.getItem(TOKEN_KEY),
    set: (token) => localStorage.setItem(TOKEN_KEY, token),
    clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Called when a logged in request comes back 401 (token expired or invalid).
let unauthorizedHandler = null;
export function onUnauthorized(handler) {
    unauthorizedHandler = handler;
}

function buildUrl(path, query) {
    const url = new URL(BASE_URL + path, window.location.origin);
    if (query) {
        Object.entries(query).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '')
                url.searchParams.set(key, value);
        });
    }
    return url;
}

export async function request(path, { method = 'GET', body, query, signal } = {}) {
    const headers = {};
    const token = tokenStore.get();
    if (token)
        headers.Authorization = `Bearer ${token}`;

    let payload;
    if (body instanceof FormData) {
        payload = body; // the browser sets the multipart boundary itself
    } else if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        payload = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(buildUrl(path, query), { method, headers, body: payload, signal });
    } catch (err) {
        if (err.name === 'AbortError')
            throw err;
        throw new ApiError('Cannot reach the MemLab server. Check that the backend is running.');
    }

    let json = null;
    try {
        json = await response.json();
    } catch {
        // not JSON, handled below
    }

    if (!response.ok || !json || json.success === false) {
        const message = json?.error?.message || `Request failed with status ${response.status}`;
        const error = new ApiError(message, response.status, json?.error?.details || []);

        if (response.status === 401 && token && unauthorizedHandler)
            unauthorizedHandler(error);

        throw error;
    }

    return json.data;
}
