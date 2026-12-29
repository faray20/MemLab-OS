import { StatCard, StatGrid } from '../../components/ui/StatCard';
import StepControls from '../../components/ui/StepControls';
import { useStepPlayer } from '../../hooks/useStepPlayer';
import { algorithmLabel } from '../../utils/algorithms';
import { formatPercent } from '../../utils/format';
import FrameGrid from './FrameGrid';
import FrameView from './FrameView';
import { countsUpTo, touchedFrame } from './steps';

function Caption({ current }) {
    if (!current)
        return <p className="caption">All frames are empty. Press Play to feed in the reference string.</p>;

    if (current.hit) {
        return (
            <p className="caption caption-good">
                Step {current.step}: page <strong>{current.page}</strong> is already in memory, a <strong>hit</strong>.
            </p>
        );
    }

    return (
        <p className="caption caption-bad">
            Step {current.step}: page <strong>{current.page}</strong> is not in memory, a <strong>page fault</strong>.
            {current.evicted !== null
                ? <> Page <strong>{current.evicted}</strong> is replaced.</>
                : <> It goes into a free frame.</>}
        </p>
    );
}

// Animated view of one page replacement result from the core.
export default function ReplacementResult({ result, autoPlay = false }) {
    const { steps, frameCount, summary } = result;
    const player = useStepPlayer(steps.length, { autoPlay });
    const { step } = player;

    const current = step > 0 ? steps[step - 1] : null;
    const frames = current ? current.frames : Array(frameCount).fill(null);
    const counts = countsUpTo(steps, step);

    return (
        <section className="card result-card" aria-label="Simulation result">
            <div className="card-head">
                <h2>Page frames · {algorithmLabel(result.algorithm)} · {frameCount} frames</h2>
                {result.runId && <span className="muted small">Saved as run #{result.runId}</span>}
            </div>

            <StepControls player={player} label="Reference" />
            <Caption current={current} />

            <FrameView frames={frames} touched={step > 0 ? touchedFrame(steps, step - 1) : -1} hit={current?.hit} />

            <StatGrid>
                <StatCard label="Hits" value={counts.hits} tone="good" />
                <StatCard label="Page faults" value={counts.faults} tone="bad" />
                <StatCard label="Hit ratio" value={counts.total ? formatPercent(counts.hits / counts.total) : '–'} />
                <StatCard
                    label="Final result"
                    value={`${summary.faults} faults`}
                    hint={`${summary.hits} hits of ${summary.totalReferences} · ${formatPercent(summary.faultRatio)} fault ratio`}
                    tone="accent"
                />
            </StatGrid>

            <FrameGrid steps={steps} frameCount={frameCount} step={step} onPick={player.goTo} />
        </section>
    );
}
