import AlgorithmPicker from '../../components/ui/AlgorithmPicker';
import Field from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Loader';
import PresetButtons from '../../components/ui/PresetButtons';
import { REPLACEMENT_ALGORITHMS } from '../../utils/algorithms';
import { REPLACEMENT_PRESETS } from '../../utils/presets';

export default function ReplacementForm({ values, onChange, algorithm, onAlgorithmChange, onSubmit, loading, errors = {} }) {
    const update = (e) => onChange({ ...values, [e.target.name]: e.target.value });

    function handleSubmit(e) {
        e.preventDefault();
        onSubmit();
    }

    return (
        <form className="card form-card" onSubmit={handleSubmit} noValidate>
            <AlgorithmPicker algorithms={REPLACEMENT_ALGORITHMS} value={algorithm} onChange={onAlgorithmChange} />

            <PresetButtons presets={REPLACEMENT_PRESETS} onPick={onChange} />

            <div className="form-grid">
                <Field
                    label="Number of frames"
                    name="frames"
                    type="number"
                    min={1}
                    max={20}
                    inputMode="numeric"
                    hint="1 to 20 page frames in memory."
                    value={values.frames}
                    onChange={update}
                    errors={errors.frames}
                />
                <Field
                    label="Reference string"
                    name="references"
                    multiline
                    rows={3}
                    placeholder="7 0 1 2 0 3 0 4"
                    hint="Page numbers 0 to 999 in the order they are used (up to 100)."
                    value={values.references}
                    onChange={update}
                    errors={errors.references}
                />
            </div>

            <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <><Spinner small /> Running…</> : 'Run simulation'}
                </button>
            </div>
        </form>
    );
}
