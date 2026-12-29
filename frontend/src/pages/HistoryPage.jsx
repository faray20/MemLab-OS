import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { deleteRun, listRuns } from '../api/runsApi';
import { ErrorAlert } from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonRows } from '../components/ui/Loader';
import PageHeader from '../components/ui/PageHeader';
import RunList from '../features/history/RunList';
import { useAction, useApi } from '../hooks/useApi';
import { CATEGORIES } from '../utils/algorithms';

const PAGE_SIZE = 10;
const FILTERS = [{ id: '', label: 'All' }, ...CATEGORIES];

export default function HistoryPage() {
    // Filter and page live in the URL, so the back button and links keep them.
    const [params, setParams] = useSearchParams();
    const category = params.get('category') || '';
    const page = Math.max(1, Number(params.get('page')) || 1);
    const offset = (page - 1) * PAGE_SIZE;

    const runs = useApi(
        () => listRuns({ category: category || undefined, limit: PAGE_SIZE, offset }),
        [category, offset]
    );
    const remove = useAction(deleteRun);
    const [deletingId, setDeletingId] = useState(null);

    const list = runs.data?.runs || [];

    function setFilter(next) {
        setParams(next ? { category: next } : {});
    }

    function goToPage(next) {
        const nextParams = {};
        if (category)
            nextParams.category = category;
        if (next > 1)
            nextParams.page = String(next);
        setParams(nextParams);
    }

    async function handleDelete(run) {
        if (!window.confirm(`Delete run #${run.id}? This cannot be undone.`))
            return;
        setDeletingId(run.id);
        const ok = await remove.run(run.id);
        setDeletingId(null);
        if (ok) {
            if (list.length === 1 && page > 1)
                goToPage(page - 1);
            else
                runs.reload();
        }
    }

    return (
        <>
            <PageHeader title="Run history">
                Every simulation you run is saved here with its full result. Open one to replay it step by step.
            </PageHeader>

            <div className="tabs" role="tablist" aria-label="Filter runs">
                {FILTERS.map((f) => (
                    <button
                        key={f.id || 'all'}
                        type="button"
                        role="tab"
                        aria-selected={category === f.id}
                        className={category === f.id ? 'tab active' : 'tab'}
                        onClick={() => setFilter(f.id)}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            <ErrorAlert error={remove.error} title="Could not delete the run." />

            <section className="card">
                {runs.loading && <SkeletonRows rows={4} />}

                {runs.error && (
                    <ErrorAlert error={runs.error} title="Could not load your runs." onRetry={runs.reload} />
                )}

                {!runs.loading && !runs.error && list.length === 0 && (
                    <EmptyState
                        title={page > 1 ? 'No more runs' : 'No runs yet'}
                        action={page > 1
                            ? <button type="button" className="btn" onClick={() => goToPage(1)}>Back to the first page</button>
                            : <Link className="btn btn-primary" to="/replacement">Run a simulation</Link>}
                    >
                        {page > 1 ? 'There is nothing on this page.' : 'Runs appear here after you run a simulation.'}
                    </EmptyState>
                )}

                {!runs.loading && !runs.error && list.length > 0 && (
                    <RunList runs={list} onDelete={handleDelete} deletingId={deletingId} />
                )}
            </section>

            {!runs.error && (page > 1 || list.length === PAGE_SIZE) && (
                <nav className="pager" aria-label="Pages">
                    <button type="button" className="btn" disabled={page === 1 || runs.loading} onClick={() => goToPage(page - 1)}>
                        Newer
                    </button>
                    <span className="muted">Page {page}</span>
                    <button type="button" className="btn" disabled={list.length < PAGE_SIZE || runs.loading} onClick={() => goToPage(page + 1)}>
                        Older
                    </button>
                </nav>
            )}
        </>
    );
}
