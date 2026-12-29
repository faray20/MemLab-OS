function outcome(t) {
    if (!t.valid)
        return <span className="badge badge-bad">Invalid</span>;
    if (t.pageFault)
        return <span className="badge badge-bad">Page fault</span>;
    if (t.tlbHit)
        return <span className="badge badge-good">TLB hit</span>;
    return <span className="badge">Page table</span>;
}

export default function TranslationTable({ translations, step, onPick }) {
    return (
        <div className="table-wrap">
            <table className="table table-clickable">
                <thead>
                    <tr>
                        <th>#</th>
                        <th className="num">Logical</th>
                        <th className="num">Page</th>
                        <th className="num">Offset</th>
                        <th>Found in</th>
                        <th className="num">Frame</th>
                        <th className="num">Physical</th>
                    </tr>
                </thead>
                <tbody>
                    {translations.map((t, i) => {
                        const shown = i < step;
                        return (
                            <tr
                                key={i}
                                className={`${shown ? '' : 'row-pending'} ${i === step - 1 ? 'row-current' : ''}`}
                                onClick={() => onPick(i + 1)}
                            >
                                <td>{i + 1}</td>
                                <td className="num">{t.logicalAddress}</td>
                                <td className="num">{shown ? t.page : '–'}</td>
                                <td className="num">{shown ? t.offset : '–'}</td>
                                <td>{shown ? outcome(t) : <span className="muted">Waiting</span>}</td>
                                <td className="num">{shown && t.frame !== null ? t.frame : '–'}</td>
                                <td className="num">{shown && t.physicalAddress !== null ? t.physicalAddress : '–'}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
