const WIDTH = 640;
const HEIGHT = 280;
const PAD = { left: 44, right: 16, top: 28, bottom: 44 };

function ticks(max) {
    const step = Math.max(1, Math.ceil(max / 4));
    const list = [];
    for (let v = 0; v <= max; v += step)
        list.push(v);
    if (list[list.length - 1] < max)
        list.push(list[list.length - 1] + step);
    return list;
}

// Bar chart of page faults per frame count. Bars where adding a frame
// gave MORE faults (Belady's anomaly) are drawn in the fault colour.
export default function BeladyChart({ results, anomalies }) {
    const yTicks = ticks(Math.max(...results.map((r) => r.faults), 1));
    const yMax = yTicks[yTicks.length - 1];
    const innerW = WIDTH - PAD.left - PAD.right;
    const innerH = HEIGHT - PAD.top - PAD.bottom;
    const slot = innerW / results.length;
    const barW = Math.min(52, slot * 0.6);
    const anomalyTo = new Set(anomalies.map((a) => a.toFrames));

    const y = (v) => PAD.top + innerH - (v / yMax) * innerH;
    const xCenter = (i) => PAD.left + i * slot + slot / 2;

    const summary = results.map((r) => `${r.frames} frames: ${r.faults} faults`).join(', ');

    return (
        <svg
            className="belady-chart"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={`Page faults by number of frames. ${summary}`}
        >
            {yTicks.map((t) => (
                <g key={t}>
                    <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(t)} y2={y(t)} className="grid-line" />
                    <text x={PAD.left - 8} y={y(t)} className="axis-text" textAnchor="end" dominantBaseline="middle">{t}</text>
                </g>
            ))}

            {results.map((r, i) => {
                const isAnomaly = anomalyTo.has(r.frames);
                const top = y(r.faults);
                return (
                    <g key={r.frames}>
                        <rect
                            x={xCenter(i) - barW / 2}
                            y={top}
                            width={barW}
                            height={PAD.top + innerH - top}
                            rx={4}
                            className={isAnomaly ? 'bar bar-anomaly' : 'bar'}
                        />
                        <text x={xCenter(i)} y={top - 8} textAnchor="middle" className={`value-text ${isAnomaly ? 'value-anomaly' : ''}`}>
                            {r.faults}
                        </text>
                        <text x={xCenter(i)} y={HEIGHT - PAD.bottom + 18} textAnchor="middle" className="axis-text">
                            {r.frames}
                        </text>
                    </g>
                );
            })}

            <polyline
                className="trend-line"
                points={results.map((r, i) => `${xCenter(i)},${y(r.faults)}`).join(' ')}
            />

            <text x={PAD.left + innerW / 2} y={HEIGHT - 6} textAnchor="middle" className="axis-title">Number of frames</text>
            <text x={12} y={PAD.top + innerH / 2} textAnchor="middle" className="axis-title"
                transform={`rotate(-90 12 ${PAD.top + innerH / 2})`}>Page faults</text>
        </svg>
    );
}
