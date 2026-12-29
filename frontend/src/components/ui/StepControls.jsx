const SPEEDS = [0.5, 1, 2, 4];

// Play, pause and step buttons for a useStepPlayer() player.
export default function StepControls({ player, label = 'Step' }) {
    const { step, total, isPlaying } = player;

    return (
        <div className="step-controls">
            <div className="step-buttons">
                <button type="button" className="btn btn-icon" onClick={player.first} disabled={step === 0} aria-label="First step">⏮</button>
                <button type="button" className="btn btn-icon" onClick={player.prev} disabled={step === 0} aria-label="Previous step">◀</button>
                <button type="button" className="btn btn-primary btn-play" onClick={player.toggle} disabled={total === 0}>
                    {isPlaying ? 'Pause' : step >= total ? 'Replay' : 'Play'}
                </button>
                <button type="button" className="btn btn-icon" onClick={player.next} disabled={step >= total} aria-label="Next step">▶</button>
                <button type="button" className="btn btn-icon" onClick={player.last} disabled={step >= total} aria-label="Last step">⏭</button>
            </div>

            <input
                type="range"
                className="step-range"
                min={0}
                max={total}
                value={step}
                onChange={(e) => player.goTo(Number(e.target.value))}
                aria-label={`${label} position`}
            />

            <div className="step-meta">
                <span className="step-count">{label} {step} of {total}</span>
                <label className="speed">
                    Speed
                    <select value={player.speed} onChange={(e) => player.setSpeed(Number(e.target.value))}>
                        {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
                    </select>
                </label>
            </div>
        </div>
    );
}
