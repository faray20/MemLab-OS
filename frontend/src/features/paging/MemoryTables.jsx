// The page table (page → frame) and physical memory (frame → page),
// with the page and frame used by the current address highlighted.

export function PageTableView({ pageTable, currentPage }) {
    return (
        <div className="mini-table">
            <h3>Page table</h3>
            <div className="table-wrap table-scroll">
                <table className="table table-compact">
                    <thead>
                        <tr><th>Page</th><th>Frame</th></tr>
                    </thead>
                    <tbody>
                        {pageTable.map((frame, page) => (
                            <tr key={page} className={page === currentPage ? 'row-current' : ''}>
                                <td>{page}</td>
                                <td>{frame === -1 ? <span className="muted">not in memory</span> : frame}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export function PhysicalMemoryView({ pageTable, frameCount, currentFrame }) {
    const owner = Array(frameCount).fill(null);
    pageTable.forEach((frame, page) => {
        if (frame >= 0 && frame < frameCount)
            owner[frame] = page;
    });

    return (
        <div className="mini-table">
            <h3>Physical memory</h3>
            <div className="phys-grid">
                {owner.map((page, frame) => (
                    <div
                        key={frame}
                        className={`phys-frame ${page === null ? 'phys-free' : ''} ${frame === currentFrame ? 'phys-current' : ''}`}
                    >
                        <span className="phys-name">Frame {frame}</span>
                        <span className="phys-page">{page === null ? 'free' : `Page ${page}`}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
