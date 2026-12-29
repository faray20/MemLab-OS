// The path one logical address takes: split into page and offset, TLB lookup,
// page table lookup, then the physical address (or a fault).
export default function AddressFlow({ translation: t, pageSize, pageCount, tlbSize, pageTable }) {
    if (!t)
        return <p className="caption">Press Play to translate the logical addresses one at a time.</p>;

    const entry = t.valid ? pageTable[t.page] : undefined;

    return (
        <div className="address-flow" aria-live="polite">
            <FlowBox label="Logical address" value={t.logicalAddress} />
            <Arrow />
            <div className="flow-box flow-split">
                <span className="flow-label">Page | Offset</span>
                <span className="flow-value">
                    <span className="split-page">{t.page}</span>
                    <span className="split-sep">|</span>
                    <span className="split-offset">{t.offset}</span>
                </span>
                <small>{t.logicalAddress} ÷ {pageSize} = {t.page}, remainder {t.offset}</small>
            </div>
            <Arrow />

            {!t.valid ? (
                <FlowBox
                    tone="bad"
                    label="Invalid address"
                    value="Out of range"
                    note={`Page ${t.page} is not in the page table (pages 0–${pageCount - 1}).`}
                />
            ) : (
                <>
                    <FlowBox
                        tone={t.tlbHit ? 'good' : 'muted'}
                        label="TLB"
                        value={tlbSize === 0 ? 'No TLB' : t.tlbHit ? 'Hit' : 'Miss'}
                        note={t.tlbHit ? `Page ${t.page} → frame ${t.frame}` : 'Look in the page table'}
                    />
                    {!t.tlbHit && (
                        <>
                            <Arrow />
                            <FlowBox
                                tone={t.pageFault ? 'bad' : 'neutral'}
                                label={`Page table [${t.page}]`}
                                value={entry === -1 ? '−1' : entry}
                                note={t.pageFault ? 'Not in memory: page fault' : `Frame ${t.frame}`}
                            />
                        </>
                    )}
                    {!t.pageFault && (
                        <>
                            <Arrow />
                            <FlowBox
                                tone="good"
                                label="Physical address"
                                value={t.physicalAddress}
                                note={`${t.frame} × ${pageSize} + ${t.offset}`}
                            />
                        </>
                    )}
                </>
            )}
        </div>
    );
}

function FlowBox({ label, value, note, tone = 'neutral' }) {
    return (
        <div className={`flow-box flow-${tone}`}>
            <span className="flow-label">{label}</span>
            <span className="flow-value">{value}</span>
            {note && <small>{note}</small>}
        </div>
    );
}

function Arrow() {
    return <span className="flow-arrow" aria-hidden="true">→</span>;
}
