import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { runAllocation } from '../api/simulationApi';
import { ErrorAlert } from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import AllocationCompare from '../features/allocation/AllocationCompare';
import AllocationForm from '../features/allocation/AllocationForm';
import AllocationResult from '../features/allocation/AllocationResult';
import TraceTools from '../features/traces/TraceTools';
import { useAction } from '../hooks/useApi';
import { ALLOCATION_ALGORITHMS } from '../utils/algorithms';
import { fieldErrors } from '../utils/fieldErrors';
import { toFormValues } from '../utils/format';
import { scrollToResult } from '../utils/scroll';
import { ALLOCATION_PRESETS } from '../utils/presets';

export default function AllocationPage() {
    // "Run again" from the history page passes the old input in the router state.
    const location = useLocation();
    const initial = location.state;
    const outputRef = useRef(null);

    const [algorithm, setAlgorithm] = useState(initial?.algorithm || 'first-fit');
    const [values, setValues] = useState(
        initial?.input ? toFormValues(initial.input) : ALLOCATION_PRESETS[0].input
    );
    const [result, setResult] = useState(null);
    const [compare, setCompare] = useState(null);

    const single = useAction(runAllocation);
    const all = useAction((input) =>
        Promise.all(ALLOCATION_ALGORITHMS.map((a) => runAllocation(a.id, input))));

    const loading = single.loading || all.loading;
    const error = single.error || all.error;
    const errors = fieldErrors(error);

    async function handleRun() {
        all.reset();
        const data = await single.run(algorithm, values);
        if (data) {
            setResult(data);
            setCompare(null);
            scrollToResult(outputRef.current);
        }
    }

    async function handleCompare() {
        single.reset();
        const results = await all.run(values);
        if (results) {
            setCompare(results);
            setResult(results.find((r) => r.algorithm === algorithm) || results[0]);
            scrollToResult(outputRef.current);
        }
    }

    function showFromCompare(id) {
        setAlgorithm(id);
        setResult(compare.find((r) => r.algorithm === id));
    }

    return (
        <>
            <PageHeader title="Contiguous memory allocation">
                Free memory is split into blocks. Each process asks for space, and the algorithm decides
                which block it gets. Watch the memory map fill up and see how much space is wasted.
            </PageHeader>

            <div className="sim-layout">
                <div className="sim-input">
                    <AllocationForm
                        values={values}
                        onChange={setValues}
                        algorithm={algorithm}
                        onAlgorithmChange={setAlgorithm}
                        onSubmit={handleRun}
                        onCompare={handleCompare}
                        loading={loading}
                        errors={errors}
                    />
                    <TraceTools category="allocation" values={values} onLoad={setValues} />
                </div>

                <div className="sim-output" ref={outputRef}>
                    <ErrorAlert error={error} title="The simulation did not run." hideDetails={Object.keys(errors).length > 0} />

                    {!result && !error && (
                        <EmptyState title="No simulation yet">
                            Pick an algorithm and press <strong>Run simulation</strong>, or try one of the examples.
                        </EmptyState>
                    )}

                    {compare && (
                        <AllocationCompare results={compare} selected={result?.algorithm} onSelect={showFromCompare} />
                    )}

                    {result && (
                        <AllocationResult
                            key={`${result.runId}-${result.algorithm}`}
                            result={result}
                            autoPlay
                        />
                    )}
                </div>
            </div>
        </>
    );
}
