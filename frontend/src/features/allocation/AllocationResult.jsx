import { useMemo } from 'react';
import { StatCard, StatGrid } from '../../components/ui/StatCard';
import StepControls from '../../components/ui/StepControls';
import { useStepPlayer } from '../../hooks/useStepPlayer';
import { algorithmLabel } from '../../utils/algorithms';
import AllocationTable from './AllocationTable';
import MemoryMap from './MemoryMap';
import { buildMemoryState, memoryStats } from './memoryState';
import ProcessQueue from './ProcessQueue';

function Caption({ current, stats }) {
    if (!current)
        return <p className="caption">All blocks are free. Press Play to place the processes one at a time.</p>;

    if (current.allocated) {
        return (
            <p className="caption caption-good">
                <strong>P{current.process}</strong> ({current.size}) goes into <strong>Block {current.block}</strong>, leaving {current.blockRemaining} free in that block.
            </p>
        );
    }

    return (
        <p className="caption caption-bad">
            <strong>P{current.process}</strong> ({current.size}) cannot be placed: the largest free block is only {stats.largestFree}.
        </p>
    );
}

// Animated view of one allocation result from the core.
export default function AllocationResult({ result, autoPlay = false }) {
    const { allocations } = result;
    const player = useStepPlayer(allocations.length, { autoPlay });
    const { step } = player;

    const blocks = useMemo(() => buildMemoryState(result, step), [result, step]);
    const stats = memoryStats(blocks, allocations, step);
    const current = step > 0 ? allocations[step - 1] : null;

    return (
        <section className="card result-card" aria-label="Simulation result">
            <div className="card-head">
                <h2>Memory map · {algorithmLabel(result.algorithm)}</h2>
                {result.runId && <span className="muted small">Saved as run #{result.runId}</span>}
            </div>

            <StepControls player={player} label="Process" />
            <Caption current={current} stats={stats} />

            <ProcessQueue allocations={allocations} step={step} />
            <MemoryMap blocks={blocks} current={current} />

            <StatGrid>
                <StatCard label="Allocated" value={`${stats.placed} / ${allocations.length}`} tone="good" />
                <StatCard label="Not allocated" value={stats.failed} tone={stats.failed ? 'bad' : 'neutral'} />
                <StatCard label="Total free memory" value={stats.totalFree} />
                <StatCard label="Largest free block" value={stats.largestFree} />
                <StatCard
                    label="External fragmentation"
                    value={stats.externalFragmentation}
                    hint="Total free − largest free block"
                    tone="accent"
                />
            </StatGrid>

            <AllocationTable allocations={allocations} step={step} />
        </section>
    );
}
