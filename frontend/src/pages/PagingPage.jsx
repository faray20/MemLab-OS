import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { runPaging } from '../api/simulationApi';
import { ErrorAlert } from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import PagingForm from '../features/paging/PagingForm';
import PagingResult from '../features/paging/PagingResult';
import TraceTools from '../features/traces/TraceTools';
import { useAction } from '../hooks/useApi';
import { fieldErrors } from '../utils/fieldErrors';
import { toFormValues } from '../utils/format';
import { scrollToResult } from '../utils/scroll';
import { PAGING_PRESETS } from '../utils/presets';

export default function PagingPage() {
    const location = useLocation();
    const initial = location.state;
    const outputRef = useRef(null);

    const [values, setValues] = useState(
        initial?.input ? toFormValues(initial.input) : PAGING_PRESETS[0].input
    );
    // The input that produced the result, so editing the form does not change the picture.
    const [run, setRun] = useState(null);
    const action = useAction(runPaging);
    const errors = fieldErrors(action.error);

    async function handleRun() {
        const submitted = { ...values };
        const data = await action.run(submitted);
        if (data) {
            setRun({ result: data, input: submitted });
            scrollToResult(outputRef.current);
        }
    }

    return (
        <>
            <PageHeader title="Paging and address translation">
                A logical address is split into a page number and an offset. The TLB and the page table
                give the frame, and the frame plus the offset give the physical address.
            </PageHeader>

            <div className="sim-layout">
                <div className="sim-input">
                    <PagingForm
                        values={values}
                        onChange={setValues}
                        onSubmit={handleRun}
                        loading={action.loading}
                        errors={errors}
                    />
                    <TraceTools category="paging" values={values} onLoad={setValues} />
                </div>

                <div className="sim-output" ref={outputRef}>
                    <ErrorAlert error={action.error} title="The translation did not run." hideDetails={Object.keys(errors).length > 0} />

                    {!run && !action.error && (
                        <EmptyState title="No translation yet">
                            Fill in the page table and addresses, then press <strong>Translate addresses</strong>.
                        </EmptyState>
                    )}

                    {run && <PagingResult key={run.result.runId} result={run.result} input={run.input} autoPlay />}
                </div>
            </div>
        </>
    );
}
