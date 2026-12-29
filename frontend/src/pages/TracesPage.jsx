import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteTrace, listTraces, runTrace } from '../api/tracesApi';
import { ErrorAlert, Notice } from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonRows } from '../components/ui/Loader';
import PageHeader from '../components/ui/PageHeader';
import TraceCard from '../features/traces/TraceCard';
import TraceUpload from '../features/traces/TraceUpload';
import { useAction, useApi } from '../hooks/useApi';
import { CATEGORIES } from '../utils/algorithms';

const FILTERS = [{ id: '', label: 'All' }, ...CATEGORIES];

export default function TracesPage() {
    const navigate = useNavigate();
    const [category, setCategory] = useState('');
    const [busy, setBusy] = useState({ id: null, kind: null });
    const [uploaded, setUploaded] = useState('');
    const traces = useApi(() => listTraces(category || undefined), [category]);
    const run = useAction(runTrace);
    const remove = useAction(deleteTrace);

    const list = traces.data?.traces || [];

    async function handleRun(trace, overrides) {
        setBusy({ id: trace.id, kind: 'run' });
        const data = await run.run(trace.id, overrides);
        setBusy({ id: null, kind: null });
        if (data)
            navigate(`/history/${data.runId}`);
    }

    async function handleDelete(trace) {
        if (!window.confirm(`Delete the trace “${trace.name}”? Runs made from it stay in your history.`))
            return;
        setBusy({ id: trace.id, kind: 'delete' });
        const ok = await remove.run(trace.id);
        setBusy({ id: null, kind: null });
        if (ok)
            traces.setData((d) => ({ ...d, traces: d.traces.filter((t) => t.id !== trace.id) }));
    }

    function handleUploaded(trace) {
        setUploaded(trace.name);
        if (category && category !== 'replacement')
            setCategory('replacement');
        else
            traces.reload();
    }

    return (
        <>
            <PageHeader title="Saved traces">
                A trace is a saved input. Run it again with any algorithm; the result goes into your history.
                Save new traces from the simulation pages, or upload a reference string file.
            </PageHeader>

            <div className="traces-layout">
                <div>
                    <div className="tabs" role="tablist" aria-label="Filter traces">
                        {FILTERS.map((f) => (
                            <button
                                key={f.id || 'all'}
                                type="button"
                                role="tab"
                                aria-selected={category === f.id}
                                className={category === f.id ? 'tab active' : 'tab'}
                                onClick={() => setCategory(f.id)}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    {uploaded && <Notice tone="success">Uploaded “{uploaded}”.</Notice>}
                    <ErrorAlert error={run.error} title="The trace did not run." />
                    <ErrorAlert error={remove.error} title="Could not delete the trace." />

                    {traces.loading && <div className="card"><SkeletonRows rows={3} /></div>}

                    {traces.error && (
                        <ErrorAlert error={traces.error} title="Could not load your traces." onRetry={traces.reload} />
                    )}

                    {!traces.loading && !traces.error && list.length === 0 && (
                        <div className="card">
                            <EmptyState title="No saved traces">
                                Use <strong>Save this input</strong> on a simulation page, or upload a file.
                            </EmptyState>
                        </div>
                    )}

                    {!traces.loading && !traces.error && list.length > 0 && (
                        <ul className="trace-list">
                            {list.map((trace) => (
                                <TraceCard
                                    key={trace.id}
                                    trace={trace}
                                    onRun={handleRun}
                                    onDelete={handleDelete}
                                    running={busy.id === trace.id && busy.kind === 'run'}
                                    deleting={busy.id === trace.id && busy.kind === 'delete'}
                                />
                            ))}
                        </ul>
                    )}
                </div>

                <aside>
                    <TraceUpload onUploaded={handleUploaded} />
                </aside>
            </div>
        </>
    );
}
