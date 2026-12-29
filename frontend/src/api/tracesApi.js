import { request } from './client';

export const listTraces = (category) => request('/traces', { query: { category } });

export const getTrace = (id) => request(`/traces/${id}`);

// { name, category, input }
export const createTrace = (trace) => request('/traces', { method: 'POST', body: trace });

// Uploads a .txt or .csv reference string as a replacement trace.
export function uploadTrace({ file, frames, name }) {
    const form = new FormData();
    form.append('file', file);
    form.append('frames', frames);
    if (name)
        form.append('name', name);
    return request('/traces/upload', { method: 'POST', body: form });
}

// overrides: { algorithm, frames, ... } replace fields of the saved input.
export const runTrace = (id, overrides = {}) =>
    request(`/traces/${id}/run`, { method: 'POST', body: overrides });

export const deleteTrace = (id) => request(`/traces/${id}`, { method: 'DELETE' });
