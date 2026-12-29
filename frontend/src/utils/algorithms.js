// Algorithm names match the backend routes. Descriptions are shown next to the picker.

export const ALLOCATION_ALGORITHMS = [
    { id: 'first-fit', label: 'First Fit', description: 'Places each process in the first block that is big enough.' },
    { id: 'best-fit', label: 'Best Fit', description: 'Places each process in the smallest block that is big enough.' },
    { id: 'worst-fit', label: 'Worst Fit', description: 'Places each process in the largest free block.' },
    { id: 'next-fit', label: 'Next Fit', description: 'Like First Fit, but keeps searching from where the last process was placed.' },
];

export const REPLACEMENT_ALGORITHMS = [
    { id: 'fifo', label: 'FIFO', description: 'Replaces the page that has been in memory the longest.' },
    { id: 'lru', label: 'LRU', description: 'Replaces the page that was used least recently.' },
    { id: 'optimal', label: 'Optimal', description: 'Replaces the page that will not be used for the longest time. Needs the future, so it is a benchmark.' },
    { id: 'clock', label: 'Clock', description: 'Second chance: a hand sweeps the frames and skips pages whose use bit is set.' },
];

export const CATEGORIES = [
    { id: 'allocation', label: 'Allocation', path: '/allocation' },
    { id: 'replacement', label: 'Page replacement', path: '/replacement' },
    { id: 'paging', label: 'Paging', path: '/paging' },
];

const ALL = [...ALLOCATION_ALGORITHMS, ...REPLACEMENT_ALGORITHMS, { id: 'paging', label: 'Paging' }];

export function algorithmLabel(id) {
    return ALL.find((a) => a.id === id)?.label || id;
}

export function categoryLabel(id) {
    return CATEGORIES.find((c) => c.id === id)?.label || id;
}

export function categoryPath(id) {
    return CATEGORIES.find((c) => c.id === id)?.path || '/';
}
