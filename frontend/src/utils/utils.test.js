import { describe, expect, it } from 'vitest';
import { fieldErrors } from './fieldErrors';
import { describeSummary, formatList, formatPercent, toFormValues, toNumberList } from './format';

describe('fieldErrors', () => {
    it('groups backend details by form field', () => {
        const errors = fieldErrors({
            details: [
                { field: 'blocks[1]', message: 'must be positive' },
                { field: 'blocks[2]', message: 'not a number' },
                { field: 'input.frames', message: 'too many' },
                { message: 'no field' },
            ],
        });
        expect(errors).toEqual({
            blocks: ['must be positive', 'not a number'],
            frames: ['too many'],
        });
    });

    it('returns an empty map without an error', () => {
        expect(fieldErrors(null)).toEqual({});
    });
});

describe('format helpers', () => {
    it('parses number lists from text or arrays', () => {
        expect(toNumberList('7, 0 1\n2')).toEqual([7, 0, 1, 2]);
        expect(toNumberList([3, 4])).toEqual([3, 4]);
        expect(toNumberList('2 -1 0')).toEqual([2, -1, 0]);
        expect(toNumberList(undefined)).toEqual([]);
    });

    it('formats ratios as percentages', () => {
        expect(formatPercent(0.25)).toBe('25%');
        expect(formatPercent(0.4286)).toBe('42.9%');
        expect(formatPercent(null)).toBe('–');
    });

    it('shortens long lists', () => {
        expect(formatList([1, 2, 3], 5)).toBe('1, 2, 3');
        expect(formatList([1, 2, 3, 4], 2)).toBe('1, 2 … (4 values)');
    });

    it('turns saved inputs into form values', () => {
        expect(toFormValues({ frames: 3, references: [1, 2, 3] })).toEqual({ frames: '3', references: '1 2 3' });
    });

    it('describes a run summary in one line', () => {
        expect(describeSummary('replacement', { faults: 15, hits: 5, hitRatio: 0.25 }))
            .toBe('15 faults · 5 hits · 25% hit ratio');
        expect(describeSummary('allocation', { allocatedProcesses: 3, unallocatedProcesses: 1, externalFragmentation: 659 }))
            .toBe('3/4 placed · fragmentation 659');
    });
});
