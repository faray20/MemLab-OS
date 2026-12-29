// Quick buttons that fill a form with an example input.
export default function PresetButtons({ presets, onPick }) {
    return (
        <div className="presets">
            <span className="presets-label">Examples:</span>
            {presets.map((p) => (
                <button key={p.name} type="button" className="chip" onClick={() => onPick(p.input)}>
                    {p.name}
                </button>
            ))}
        </div>
    );
}
