// Which frame a step touched: on a hit the frame holding the page,
// on a fault the frame whose content changed.
export function touchedFrame(steps, index) {
    const step = steps[index];
    if (!step)
        return -1;
    if (step.hit)
        return step.frames.indexOf(step.page);

    const before = index > 0 ? steps[index - 1].frames : step.frames.map(() => null);
    return step.frames.findIndex((page, i) => page !== before[i]);
}

// Hits and faults counted up to (and including) step number `step` (1-based).
export function countsUpTo(steps, step) {
    const done = steps.slice(0, step);
    const hits = done.filter((s) => s.hit).length;
    return { hits, faults: done.length - hits, total: done.length };
}
