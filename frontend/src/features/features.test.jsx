import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { allocationResult, beladyCompare, pagingInput, pagingResult, replacementResult } from '../test/fixtures';
import AllocationResult from './allocation/AllocationResult';
import { buildMemoryState, memoryStats } from './allocation/memoryState';
import PagingResult from './paging/PagingResult';
import BeladyChart from './replacement/BeladyChart';
import ReplacementResult from './replacement/ReplacementResult';
import { countsUpTo, touchedFrame } from './replacement/steps';

describe('allocation memory state', () => {
    it('matches the core after every process is handled', () => {
        const blocks = buildMemoryState(allocationResult, 4);
        expect(blocks.map((b) => b.free)).toEqual(allocationResult.finalBlocks);
        expect(blocks[1].parts).toEqual([{ process: 1, size: 212 }, { process: 3, size: 112 }]);

        const stats = memoryStats(blocks, allocationResult.allocations, 4);
        expect(stats).toMatchObject({
            placed: 3,
            failed: 1,
            totalFree: allocationResult.summary.totalFreeMemory,
            largestFree: allocationResult.summary.largestFreeBlock,
            externalFragmentation: allocationResult.summary.externalFragmentation,
        });
    });

    it('starts with every block free', () => {
        const blocks = buildMemoryState(allocationResult, 0);
        expect(blocks.map((b) => b.free)).toEqual(allocationResult.initialBlocks);
    });
});

describe('replacement steps', () => {
    it('finds the frame each step used', () => {
        const { steps } = replacementResult;
        expect(touchedFrame(steps, 0)).toBe(0); // 7 into frame 1
        expect(touchedFrame(steps, 3)).toBe(0); // 2 replaces 7 in frame 1
        expect(touchedFrame(steps, 4)).toBe(1); // hit on 0 in frame 2
    });

    it('counts hits and faults up to a step', () => {
        expect(countsUpTo(replacementResult.steps, 5)).toEqual({ hits: 1, faults: 4, total: 5 });
        expect(countsUpTo(replacementResult.steps, 0)).toEqual({ hits: 0, faults: 0, total: 0 });
    });
});

describe('AllocationResult', () => {
    it('shows the final state and the failed process', () => {
        render(<AllocationResult result={allocationResult} />);
        expect(screen.getByText(/cannot be placed/)).toHaveTextContent('the largest free block is only 300');
        expect(screen.getByText('Process 4 of 4')).toBeInTheDocument();
        expect(screen.getByText('659')).toBeInTheDocument();
    });

    it('steps back to the start', async () => {
        const user = userEvent.setup();
        render(<AllocationResult result={allocationResult} />);
        await user.click(screen.getByLabelText('First step'));
        expect(screen.getByText(/All blocks are free/)).toBeInTheDocument();
        expect(screen.getByText('Process 0 of 4')).toBeInTheDocument();
    });

    it('plays the animation one process at a time', () => {
        vi.useFakeTimers();
        render(<AllocationResult result={allocationResult} autoPlay />);
        expect(screen.getByText('Process 0 of 4')).toBeInTheDocument();
        act(() => vi.advanceTimersByTime(950));
        expect(screen.getByText('Process 1 of 4')).toBeInTheDocument();
        expect(screen.getByText(/goes into/)).toHaveTextContent('Block 2');
        vi.useRealTimers();
    });
});

describe('ReplacementResult', () => {
    it('shows the hit on the last step and the counters', () => {
        render(<ReplacementResult result={replacementResult} />);
        expect(screen.getByText(/already in memory/)).toBeInTheDocument();
        expect(screen.getByText('4 faults')).toBeInTheDocument();
        expect(screen.getByText('20%')).toBeInTheDocument();
    });

    it('jumps to a step from the grid', async () => {
        const user = userEvent.setup();
        const { container } = render(<ReplacementResult result={replacementResult} />);
        await user.click(screen.getByLabelText('Go to step 4'));
        expect(container.querySelector('.caption')).toHaveTextContent('page 2 is not in memory, a page fault. Page 7 is replaced.');
    });
});

describe('PagingResult', () => {
    it('explains a page fault and an invalid address', async () => {
        const user = userEvent.setup();
        const { container } = render(<PagingResult result={pagingResult} input={pagingInput} />);

        expect(screen.getByText(/Page 9 is not in the page table/)).toBeInTheDocument();

        await user.click(screen.getByLabelText('Previous step'));
        expect(screen.getByText('Not in memory: page fault')).toBeInTheDocument();

        await user.click(screen.getByLabelText('Previous step'));
        const physical = container.querySelector('.address-flow .flow-good:last-child');
        expect(physical).toHaveTextContent('Physical address250');
        expect(physical).toHaveTextContent('2 × 100 + 50');
    });
});

describe('BeladyChart', () => {
    it('marks the bar where more frames gave more faults', () => {
        const { container } = render(<BeladyChart results={beladyCompare.results} anomalies={beladyCompare.anomalies} />);
        const bars = container.querySelectorAll('rect.bar');
        expect(bars).toHaveLength(5);
        expect(container.querySelectorAll('rect.bar-anomaly')).toHaveLength(1);
        expect(bars[3]).toHaveClass('bar-anomaly');
        expect(screen.getByRole('img')).toHaveAccessibleName(/4 frames: 10 faults/);
    });
});
