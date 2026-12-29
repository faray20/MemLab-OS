import { useEffect, useRef } from 'react';
import { touchedFrame } from './steps';

// The whole run as a table: one column per reference, one row per frame.
// Columns after the current step are greyed out; click a page to jump there.
export default function FrameGrid({ steps, frameCount, step, onPick }) {
    const wrapRef = useRef(null);

    // Keep the current column in view while the animation plays.
    useEffect(() => {
        const wrap = wrapRef.current;
        const cell = wrap?.querySelector(`[data-col="${step}"]`);
        if (cell)
            wrap.scrollLeft = cell.offsetLeft - wrap.clientWidth / 2 + cell.clientWidth / 2;
    }, [step]);

    const rows = Array.from({ length: frameCount }, (_, i) => i);

    return (
        <div className="table-wrap frame-grid-wrap" ref={wrapRef}>
            <table className="frame-grid">
                <thead>
                    <tr>
                        <th scope="row">Page</th>
                        {steps.map((s, i) => (
                            <th
                                key={i}
                                data-col={i + 1}
                                className={colClass(i, step)}
                            >
                                <button type="button" onClick={() => onPick(i + 1)} aria-label={`Go to step ${i + 1}`}>
                                    {s.page}
                                </button>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row}>
                            <th scope="row">F{row + 1}</th>
                            {steps.map((s, i) => {
                                const touched = touchedFrame(steps, i) === row;
                                const tone = touched ? (s.hit ? 'cell-hit' : 'cell-fault') : '';
                                return (
                                    <td key={i} className={`${colClass(i, step)} ${tone}`}>
                                        {i < step && s.frames[row] !== null ? s.frames[row] : ''}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                    <tr className="grid-result">
                        <th scope="row">Result</th>
                        {steps.map((s, i) => (
                            <td key={i} className={colClass(i, step)}>
                                {i < step && (s.hit
                                    ? <span className="mark mark-hit" title="Hit">H</span>
                                    : <span className="mark mark-fault" title="Fault">F</span>)}
                            </td>
                        ))}
                    </tr>
                    <tr className="grid-evicted">
                        <th scope="row">Out</th>
                        {steps.map((s, i) => (
                            <td key={i} className={colClass(i, step)}>
                                {i < step && s.evicted !== null ? s.evicted : ''}
                            </td>
                        ))}
                    </tr>
                </tbody>
            </table>
        </div>
    );
}

function colClass(index, step) {
    if (index === step - 1)
        return 'col-current';
    return index >= step ? 'col-future' : '';
}
