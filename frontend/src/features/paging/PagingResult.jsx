import { StatCard, StatGrid } from '../../components/ui/StatCard';
import StepControls from '../../components/ui/StepControls';
import { useStepPlayer } from '../../hooks/useStepPlayer';
import { formatPercent, toNumberList } from '../../utils/format';
import AddressFlow from './AddressFlow';
import { PageTableView, PhysicalMemoryView } from './MemoryTables';
import TranslationTable from './TranslationTable';

// Animated view of one paging result. The core result does not repeat the page table,
// so it comes from the input (the form values, or the saved run's input).
export default function PagingResult({ result, input, autoPlay = false }) {
    const { translations, pageSize, frameCount, pageCount, tlbSize } = result;
    const pageTable = toNumberList(input.pageTable);
    const player = useStepPlayer(translations.length, { autoPlay });
    const { step } = player;

    const current = step > 0 ? translations[step - 1] : null;
    const done = translations.slice(0, step);
    const valid = done.filter((t) => t.valid);
    const tlbHits = valid.filter((t) => t.tlbHit).length;

    return (
        <section className="card result-card" aria-label="Translation result">
            <div className="card-head">
                <h2>Address translation · page size {pageSize} · TLB {tlbSize}</h2>
                {result.runId && <span className="muted small">Saved as run #{result.runId}</span>}
            </div>

            <StepControls player={player} label="Address" />

            <AddressFlow
                translation={current}
                pageSize={pageSize}
                pageCount={pageCount}
                tlbSize={tlbSize}
                pageTable={pageTable}
            />

            <StatGrid>
                <StatCard label="TLB hits" value={tlbHits} tone="good" />
                <StatCard label="TLB misses" value={valid.length - tlbHits} />
                <StatCard label="Page faults" value={done.filter((t) => t.pageFault).length} tone="bad" />
                <StatCard label="Invalid addresses" value={done.length - valid.length} />
                <StatCard
                    label="TLB hit ratio"
                    value={formatPercent(result.summary.tlbHitRatio)}
                    hint="For the whole run"
                    tone="accent"
                />
            </StatGrid>

            <div className="paging-tables">
                <PageTableView pageTable={pageTable} currentPage={current?.valid ? current.page : null} />
                <PhysicalMemoryView pageTable={pageTable} frameCount={frameCount} currentFrame={current?.frame ?? null} />
            </div>

            <TranslationTable translations={translations} step={step} onPick={player.goTo} />
        </section>
    );
}
