// A row of radio buttons styled as segments. Shows the chosen algorithm's description.
export default function AlgorithmPicker({ algorithms, value, onChange, name = 'algorithm' }) {
    const current = algorithms.find((a) => a.id === value);

    return (
        <fieldset className="picker">
            <legend>Algorithm</legend>
            <div className="segmented">
                {algorithms.map((a) => (
                    <label key={a.id} className={a.id === value ? 'active' : ''}>
                        <input
                            type="radio"
                            name={name}
                            value={a.id}
                            checked={a.id === value}
                            onChange={() => onChange(a.id)}
                        />
                        {a.label}
                    </label>
                ))}
            </div>
            {current && <p className="picker-description">{current.description}</p>}
        </fieldset>
    );
}
