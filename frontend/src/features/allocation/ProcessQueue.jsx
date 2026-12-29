import { processColor } from './memoryState';

// The processes in arrival order: waiting, being placed now, placed or not placed.
export default function ProcessQueue({ allocations, step }) {
    return (
        <ol className="process-queue" aria-label="Processes">
            {allocations.map((a, i) => {
                let state = 'waiting';
                if (i < step)
                    state = a.allocated ? 'placed' : 'failed';
                const isCurrent = i === step - 1;

                return (
                    <li
                        key={a.process}
                        className={`proc proc-${state} ${state === 'placed' ? processColor(a.process) : ''} ${isCurrent ? 'proc-current' : ''}`}
                    >
                        <strong>P{a.process}</strong>
                        <span>{a.size}</span>
                        {state === 'placed' && <small>Block {a.block}</small>}
                        {state === 'failed' && <small>No fit</small>}
                    </li>
                );
            })}
        </ol>
    );
}
