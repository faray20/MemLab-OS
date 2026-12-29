import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteRun, getRun } from '../api/runsApi';
import { ErrorAlert } from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import { Loader } from '../components/ui/Loader';
import PageHeader from '../components/ui/PageHeader';
import RunResultView from '../features/history/RunResultView';
import { useAction, useApi } from '../hooks/useApi';
import { algorithmLabel, categoryLabel, categoryPath } from '../utils/algorithms';
import { formatDate, formatList } from '../utils/format';

const INPUT_LABELS = {
    blocks: 'Memory blocks',
    processes: 'Processes',
    frames: 'Frames',
    references: 'Reference string',
    pageSize: 'Page size',
    frameCount: 'Physical frames',
    pageTable: 'Page table',
    tlbSize: 'TLB entries',
    addresses: 'Logical addresses',
};

function InputSummary({ input }) {
    return (
        <dl className="input-summary">
            {Object.entries(input).map(([key, value]) => (
                <div key={key}>
                    <dt>{INPUT_LABELS[key] || key}</dt>
                    <dd className="mono">{Array.isArray(value) ? formatList(value, 40) : String(value)}</dd>
                </div>
            ))}
        </dl>
    );
}

export default function RunDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data, error, loading, reload } = useApi(() => getRun(id), [id]);
    const remove = useAction(deleteRun);

    if (loading)
        return <Loader label="Loading the run…" />;

    if (error) {
        if (error.status === 404 || error.status === 400) {
            return (
                <EmptyState title="Run not found" action={<Link className="btn" to="/history">Back to history</Link>}>
                    This run does not exist or belongs to another account.
                </EmptyState>
            );
        }
        return <ErrorAlert error={error} title="Could not load the run." onRetry={reload} />;
    }

    const { run } = data;

    async function handleDelete() {
        if (!window.confirm(`Delete run #${run.id}? This cannot be undone.`))
            return;
        if (await remove.run(run.id))
            navigate('/history', { replace: true });
    }

    function runAgain() {
        navigate(categoryPath(run.category), { state: { algorithm: run.algorithm, input: run.input } });
    }

    return (
        <>
            <PageHeader
                title={`Run #${run.id}: ${algorithmLabel(run.algorithm)}`}
                actions={(
                    <>
                        <button type="button" className="btn" onClick={runAgain}>Open in simulator</button>
                        <button type="button" className="btn btn-danger-ghost" onClick={handleDelete} disabled={remove.loading}>
                            {remove.loading ? 'Deleting…' : 'Delete'}
                        </button>
                    </>
                )}
            >
                <span className={`tag tag-${run.category}`}>{categoryLabel(run.category)}</span>{' '}
                Saved {formatDate(run.createdAt)}
                {run.traceId && <> · from saved trace #{run.traceId}</>}
            </PageHeader>

            <ErrorAlert error={remove.error} title="Could not delete the run." />

            <section className="card">
                <h2 className="card-title">Input</h2>
                <InputSummary input={run.input} />
            </section>

            <RunResultView run={run} />

            <p><Link to="/history">← Back to history</Link></p>
        </>
    );
}
