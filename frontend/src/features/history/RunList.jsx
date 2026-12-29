import { Link } from 'react-router-dom';
import { algorithmLabel, categoryLabel } from '../../utils/algorithms';
import { describeSummary, formatDate, formatList } from '../../utils/format';

function inputPreview(run) {
    const input = run.input || {};
    if (run.category === 'allocation')
        return `Blocks ${formatList(input.blocks, 6)} · Processes ${formatList(input.processes, 6)}`;
    if (run.category === 'replacement')
        return `${input.frames} frames · ${formatList(input.references, 10)}`;
    if (run.category === 'paging')
        return `Page size ${input.pageSize} · ${formatList(input.addresses, 6)}`;
    return '';
}

// A list of saved runs. onDelete is optional (the dashboard shows the list read only).
export default function RunList({ runs, onDelete, deletingId }) {
    return (
        <ul className="run-list">
            {runs.map((run) => (
                <li key={run.id} className="run-item">
                    <Link to={`/history/${run.id}`} className="run-main">
                        <span className={`tag tag-${run.category}`}>{categoryLabel(run.category)}</span>
                        <strong className="run-title">{algorithmLabel(run.algorithm)}</strong>
                        <span className="run-summary">{describeSummary(run.category, run.summary)}</span>
                        <span className="run-input mono">{inputPreview(run)}</span>
                    </Link>
                    <div className="run-side">
                        <time className="muted small" dateTime={run.createdAt}>{formatDate(run.createdAt)}</time>
                        {onDelete && (
                            <button
                                type="button"
                                className="btn btn-small btn-danger-ghost"
                                onClick={() => onDelete(run)}
                                disabled={deletingId === run.id}
                            >
                                {deletingId === run.id ? 'Deleting…' : 'Delete'}
                            </button>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    );
}
