import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { runReplacement } from '../api/simulationApi';
import { ErrorAlert } from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import BeladyPanel from '../features/replacement/BeladyPanel';
import ReplacementForm from '../features/replacement/ReplacementForm';
import ReplacementResult from '../features/replacement/ReplacementResult';
import TraceTools from '../features/traces/TraceTools';
import { useAction } from '../hooks/useApi';
import { fieldErrors } from '../utils/fieldErrors';
import { toFormValues } from '../utils/format';
import { scrollToResult } from '../utils/scroll';
import { REPLACEMENT_PRESETS } from '../utils/presets';

export default function ReplacementPage() {
    const location = useLocation();
    const initial = location.state;
    const outputRef = useRef(null);

    const [algorithm, setAlgorithm] = useState(initial?.algorithm || 'fifo');
    const [values, setValues] = useState(
        initial?.input ? toFormValues(initial.input) : REPLACEMENT_PRESETS[0].input
    );
    const [result, setResult] = useState(null);
    const action = useAction(runReplacement);
    const errors = fieldErrors(action.error);

    async function handleRun() {
        const data = await action.run(algorithm, values);
        if (data) {
            setResult(data);
            scrollToResult(outputRef.current);
        }
    }

    return (
        <>
            <PageHeader title="Page replacement">
                Memory has a few page frames. When a page is needed and memory is full, the algorithm picks
                a page to throw out. Step through the reference string and count the hits and faults.
            </PageHeader>

            <div className="sim-layout">
                <div className="sim-input">
                    <ReplacementForm
                        values={values}
                        onChange={setValues}
                        algorithm={algorithm}
                        onAlgorithmChange={setAlgorithm}
                        onSubmit={handleRun}
                        loading={action.loading}
                        errors={errors}
                    />
                    <TraceTools category="replacement" values={values} onLoad={setValues} />
                </div>

                <div className="sim-output" ref={outputRef}>
                    <ErrorAlert error={action.error} title="The simulation did not run." hideDetails={Object.keys(errors).length > 0} />

                    {!result && !action.error && (
                        <EmptyState title="No simulation yet">
                            Pick an algorithm and press <strong>Run simulation</strong>, or try one of the examples.
                        </EmptyState>
                    )}

                    {result && <ReplacementResult key={result.runId} result={result} autoPlay />}

                    <BeladyPanel
                        references={values.references}
                        onUseExample={(references) => setValues({ ...values, references })}
                    />
                </div>
            </div>
        </>
    );
}
