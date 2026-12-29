import { useState } from 'react';
import { compareReplacement } from '../../api/simulationApi';
import { ErrorAlert } from '../../components/ui/Alert';
import Field from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Loader';
import { useAction } from '../../hooks/useApi';
import { algorithmLabel, REPLACEMENT_ALGORITHMS } from '../../utils/algorithms';
import { fieldErrors } from '../../utils/fieldErrors';
import { BELADY_REFERENCES } from '../../utils/presets';
import BeladyChart from './BeladyChart';

// Runs the reference string with 1..N frames and shows whether more frames
// ever caused more faults (Belady's anomaly). This is the final demo proof.
export default function BeladyPanel({ references, onUseExample }) {
    const [algorithm, setAlgorithm] = useState('fifo');
    const [range, setRange] = useState({ minFrames: '1', maxFrames: '6' });
    const [data, setData] = useState(null);
    const action = useAction(compareReplacement);
    const errors = fieldErrors(action.error);

    async function handleSubmit(e) {
        e.preventDefault();
        const result = await action.run(algorithm, { references, ...range });
        if (result)
            setData(result);
    }

    const update = (e) => setRange({ ...range, [e.target.name]: e.target.value });

    return (
        <section className="card">
            <div className="card-head">
                <h2>Belady&apos;s anomaly</h2>
            </div>
            <p className="muted">
                Usually more frames means fewer page faults. With FIFO, some reference strings break that rule.
                This runs the reference string above once for each frame count.
            </p>

            <form className="belady-form" onSubmit={handleSubmit} noValidate>
                <div className="field">
                    <label htmlFor="belady-algorithm">Algorithm</label>
                    <select id="belady-algorithm" value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
                        {REPLACEMENT_ALGORITHMS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                    </select>
                </div>
                <Field label="From frames" name="minFrames" type="number" min={1} max={20}
                    value={range.minFrames} onChange={update} errors={errors.minFrames} />
                <Field label="To frames" name="maxFrames" type="number" min={1} max={20}
                    value={range.maxFrames} onChange={update} errors={errors.maxFrames} />
                <div className="belady-actions">
                    <button type="submit" className="btn btn-primary" disabled={action.loading}>
                        {action.loading ? <><Spinner small /> Comparing…</> : 'Compare frame counts'}
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => onUseExample(BELADY_REFERENCES)}>
                        Use the classic example
                    </button>
                </div>
            </form>

            <ErrorAlert error={action.error} title="The comparison did not run." hideDetails={Boolean(errors.minFrames || errors.maxFrames)} />

            {data && (
                <div className="belady-result">
                    {data.beladyAnomaly ? (
                        <p className="caption caption-bad">
                            <strong>Belady&apos;s anomaly found</strong> with {algorithmLabel(data.algorithm)}:{' '}
                            {data.anomalies.map((a) => {
                                const from = data.results.find((r) => r.frames === a.fromFrames);
                                const to = data.results.find((r) => r.frames === a.toFrames);
                                return `${a.fromFrames} → ${a.toFrames} frames raised faults from ${from.faults} to ${to.faults}`;
                            }).join('; ')}.
                        </p>
                    ) : (
                        <p className="caption caption-good">
                            No anomaly with {algorithmLabel(data.algorithm)}: adding a frame never increased the faults.
                        </p>
                    )}
                    <BeladyChart results={data.results} anomalies={data.anomalies} />
                </div>
            )}
        </section>
    );
}
