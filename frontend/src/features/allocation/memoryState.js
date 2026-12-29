// Rebuilds what memory looks like after the first `step` processes were handled,
// using the allocations the C++ core returned. Nothing is re-computed here,
// the core already decided which block each process went to.
export function buildMemoryState(result, step) {
    const blocks = result.initialBlocks.map((size, i) => ({
        index: i + 1,
        size,
        free: size,
        parts: [],
    }));

    result.allocations.slice(0, step).forEach((a) => {
        if (!a.allocated)
            return;
        const block = blocks[a.block - 1];
        block.parts.push({ process: a.process, size: a.size });
        block.free -= a.size;
    });

    return blocks;
}

// The same numbers as the core's summary, but for any step of the animation.
export function memoryStats(blocks, allocations, step) {
    const done = allocations.slice(0, step);
    const totalFree = blocks.reduce((sum, b) => sum + b.free, 0);
    const largestFree = blocks.reduce((max, b) => Math.max(max, b.free), 0);

    return {
        placed: done.filter((a) => a.allocated).length,
        failed: done.filter((a) => !a.allocated).length,
        totalFree,
        largestFree,
        externalFragmentation: totalFree - largestFree,
    };
}

// Colour slot for a process, so P1 always has the same colour.
export const processColor = (process) => `seg-${(process - 1) % 8}`;
