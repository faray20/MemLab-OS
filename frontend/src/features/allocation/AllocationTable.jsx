export default function AllocationTable({ allocations, step }) {
    return (
        <div className="table-wrap">
            <table className="table">
                <thead>
                    <tr>
                        <th>Process</th>
                        <th className="num">Size</th>
                        <th className="num">Block</th>
                        <th className="num">Left in block</th>
                        <th>Result</th>
                    </tr>
                </thead>
                <tbody>
                    {allocations.map((a, i) => {
                        const shown = i < step;
                        return (
                            <tr key={a.process} className={`${shown ? '' : 'row-pending'} ${i === step - 1 ? 'row-current' : ''}`}>
                                <td>P{a.process}</td>
                                <td className="num">{a.size}</td>
                                <td className="num">{shown && a.allocated ? a.block : '–'}</td>
                                <td className="num">{shown && a.allocated ? a.blockRemaining : '–'}</td>
                                <td>
                                    {!shown && <span className="muted">Waiting</span>}
                                    {shown && a.allocated && <span className="badge badge-good">Allocated</span>}
                                    {shown && !a.allocated && <span className="badge badge-bad">Not allocated</span>}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
