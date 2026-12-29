import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createTrace, listTraces } from '../../api/tracesApi';
import { ErrorAlert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Loader';
import { useAction, useApi } from '../../hooks/useApi';
import { toFormValues } from '../../utils/format';

// Load a saved trace of this category into the form, or save the current form as a trace.
// refreshKey changes after a save, so the list shows the new trace.
export default function TraceTools({ category, values, onLoad }) {
    const [refreshKey, setRefreshKey] = useState(0);
    const [selectedId, setSelectedId] = useState('');
    const [name, setName] = useState('');
    const [savedName, setSavedName] = useState('');
    const traces = useApi(() => listTraces(category), [category, refreshKey]);
    const save = useAction(createTrace);

    const list = traces.data?.traces || [];

    function handleLoad() {
        const trace = list.find((t) => String(t.id) === selectedId);
        if (trace)
            onLoad(toFormValues(trace.input), trace);
    }

    async function handleSave(e) {
        e.preventDefault();
        const result = await save.run({ name: name.trim(), category, input: values });
        if (result) {
            setSavedName(result.trace.name);
            setName('');
            setRefreshKey((k) => k + 1);
        }
    }

    return (
        <div className="trace-tools">
            <div className="trace-load">
                <label htmlFor={`trace-${category}`}>Saved traces</label>
                <div className="inline-row">
                    <select
                        id={`trace-${category}`}
                        value={selectedId}
                        onChange={(e) => setSelectedId(e.target.value)}
                        disabled={traces.loading || list.length === 0}
                    >
                        {traces.loading && <option value="">Loading…</option>}
                        {!traces.loading && list.length === 0 && <option value="">No saved traces yet</option>}
                        {!traces.loading && list.length > 0 && <option value="">Choose a trace</option>}
                        {list.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <button type="button" className="btn" onClick={handleLoad} disabled={!selectedId}>Load</button>
                </div>
                {traces.error && <small className="field-error-text">Could not load traces: {traces.error.message}</small>}
            </div>

            <form className="trace-save" onSubmit={handleSave}>
                <label htmlFor={`trace-name-${category}`}>Save this input</label>
                <div className="inline-row">
                    <input
                        id={`trace-name-${category}`}
                        placeholder="Trace name"
                        value={name}
                        maxLength={100}
                        onChange={(e) => { setName(e.target.value); setSavedName(''); }}
                    />
                    <button type="submit" className="btn" disabled={!name.trim() || save.loading}>
                        {save.loading ? <Spinner small /> : 'Save'}
                    </button>
                </div>
                {savedName && (
                    <small className="success-text">
                        Saved “{savedName}”. <Link to="/traces">See all traces</Link>
                    </small>
                )}
            </form>

            {save.error && <ErrorAlert error={save.error} title="Could not save the trace." />}
        </div>
    );
}
