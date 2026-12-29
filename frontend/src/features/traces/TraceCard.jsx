import { useState } from 'react';
import { ALLOCATION_ALGORITHMS, categoryLabel, REPLACEMENT_ALGORITHMS } from '../../utils/algorithms';
import { formatDate, formatList } from '../../utils/format';
import { Spinner } from '../../components/ui/Loader';

const ALGORITHMS = {
    allocation: ALLOCATION_ALGORITHMS,
    replacement: REPLACEMENT_ALGORITHMS,
};

function InputLines({ trace }) {
    const { input } = trace;
    if (trace.category === 'allocation') {
        return (
            <>
                <div><dt>Blocks</dt><dd className="mono">{formatList(input.blocks)}</dd></div>
                <div><dt>Processes</dt><dd className="mono">{formatList(input.processes)}</dd></div>
            </>
        );
    }
    if (trace.category === 'replacement') {
        return (
            <>
                <div><dt>Frames</dt><dd className="mono">{input.frames}</dd></div>
                <div><dt>References</dt><dd className="mono">{formatList(input.references, 20)}</dd></div>
            </>
        );
    }
    return (
        <>
            <div><dt>Page size</dt><dd className="mono">{input.pageSize}, {input.frameCount} frames, TLB {input.tlbSize}</dd></div>
            <div><dt>Page table</dt><dd className="mono">{formatList(input.pageTable)}</dd></div>
            <div><dt>Addresses</dt><dd className="mono">{formatList(input.addresses)}</dd></div>
        </>
    );
}

// One saved trace with controls to run it with any algorithm of its category.
export default function TraceCard({ trace, onRun, onDelete, running, deleting }) {
    const algorithms = ALGORITHMS[trace.category];
    const [algorithm, setAlgorithm] = useState(algorithms ? algorithms[0].id : 'paging');
    const [frames, setFrames] = useState(String(trace.input.frames ?? ''));

    function handleRun(e) {
        e.preventDefault();
        const overrides = trace.category === 'paging' ? {} : { algorithm };
        if (trace.category === 'replacement' && frames !== String(trace.input.frames))
            overrides.frames = frames;
        onRun(trace, overrides);
    }

    return (
        <li className="card trace-card">
            <div className="trace-head">
                <div>
                    <span className={`tag tag-${trace.category}`}>{categoryLabel(trace.category)}</span>
                    <h3>{trace.name}</h3>
                </div>
                <time className="muted small" dateTime={trace.createdAt}>{formatDate(trace.createdAt)}</time>
            </div>

            <dl className="input-summary">
                <InputLines trace={trace} />
            </dl>

            <form className="trace-run" onSubmit={handleRun}>
                {algorithms && (
                    <select aria-label="Algorithm" value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
                        {algorithms.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                    </select>
                )}
                {trace.category === 'replacement' && (
                    <label className="inline-label">
                        Frames
                        <input type="number" min={1} max={20} value={frames} onChange={(e) => setFrames(e.target.value)} />
                    </label>
                )}
                <button type="submit" className="btn btn-primary btn-small" disabled={running}>
                    {running ? <><Spinner small /> Running…</> : 'Run'}
                </button>
                <button type="button" className="btn btn-small btn-danger-ghost" onClick={() => onDelete(trace)} disabled={deleting}>
                    {deleting ? 'Deleting…' : 'Delete'}
                </button>
            </form>
        </li>
    );
}
