import { request } from './client';

export const listRuns = ({ category, limit = 10, offset = 0 } = {}) =>
    request('/runs', { query: { category, limit, offset } });

export const getRun = (id) => request(`/runs/${id}`);

export const deleteRun = (id) => request(`/runs/${id}`, { method: 'DELETE' });
