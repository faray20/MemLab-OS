import { request } from './client';

export const getHealth = () => request('/health');

// input: { blocks, processes }. Lists can be arrays or text like "100 500 200".
export const runAllocation = (algorithm, input) =>
    request(`/allocation/${algorithm}`, { method: 'POST', body: input });

// input: { frames, references }
export const runReplacement = (algorithm, input) =>
    request(`/replacement/${algorithm}`, { method: 'POST', body: input });

// input: { references, minFrames, maxFrames }. Not saved to history.
export const compareReplacement = (algorithm, input) =>
    request(`/replacement/${algorithm}/compare`, { method: 'POST', body: input });

// input: { pageSize, frameCount, pageTable, tlbSize, addresses }
export const runPaging = (input) =>
    request('/paging', { method: 'POST', body: input });
