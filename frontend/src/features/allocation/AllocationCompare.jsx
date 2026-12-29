import { algorithmLabel } from '../../utils/algorithms';

// Results of all four algorithms on the same input, side by side.
// The best value of each column is highlighted.
export default function AllocationCompare({ results, selected, onSelect }) {
    const mostPlaced = Math.max(...results.map((r) => r.summary.allocatedProcesses));
    const leastFragmentation = Math.min(...results.map((r) => r.summary.externalFragmentation));

    return (
        <section className="card">
            <div className="card-head">
                <h2>All four algorithms</h2>
                <span className="muted small">Pick a row to animate it</span>
            </div>
            <div className="table-wrap">
                <table className="table table-clickable">
                    <thead>
                        <tr>
                            <th>Algorithm</th>
                            <th>Blocks chosen</th>
                            <th className="num">Allocated</th>
                            <th className="num">Largest free</th>
                            <th className="num">External fragmentation</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map((r) => (
                            <tr
                                key={r.algorithm}
                                className={r.algorithm === selected ? 'row-selected' : ''}
                                onClick={() => onSelect(r.algorithm)}
                                tabIndex={0}
                                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(r.algorithm)}
                                aria-selected={r.algorithm === selected}
                            >
                                <td><strong>{algorithmLabel(r.algorithm)}</strong></td>
                                <td className="mono">{r.allocations.map((a) => (a.allocated ? a.block : '✕')).join(' · ')}</td>
                                <td className={`num ${r.summary.allocatedProcesses === mostPlaced ? 'best' : ''}`}>
                                    {r.summary.allocatedProcesses} / {r.allocations.length}
                                </td>
                                <td className="num">{r.summary.largestFreeBlock}</td>
                                <td className={`num ${r.summary.externalFragmentation === leastFragmentation ? 'best' : ''}`}>
                                    {r.summary.externalFragmentation}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
