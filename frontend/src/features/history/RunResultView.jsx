import AllocationResult from '../allocation/AllocationResult';
import PagingResult from '../paging/PagingResult';
import ReplacementResult from '../replacement/ReplacementResult';

// Shows a saved run with the same visualiser the simulation page uses.
export default function RunResultView({ run }) {
    const result = { ...run.result, algorithm: run.result.algorithm || run.algorithm };

    if (run.category === 'allocation')
        return <AllocationResult result={result} />;
    if (run.category === 'replacement')
        return <ReplacementResult result={result} />;
    if (run.category === 'paging')
        return <PagingResult result={result} input={run.input} />;

    return <p className="muted">This run type cannot be shown.</p>;
}
