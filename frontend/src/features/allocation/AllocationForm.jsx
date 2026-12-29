import AlgorithmPicker from '../../components/ui/AlgorithmPicker';
import Field from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Loader';
import PresetButtons from '../../components/ui/PresetButtons';
import { ALLOCATION_ALGORITHMS } from '../../utils/algorithms';
import { ALLOCATION_PRESETS } from '../../utils/presets';

export default function AllocationForm({ values, onChange, algorithm, onAlgorithmChange, onSubmit, onCompare, loading, errors = {} }) {
    const update = (e) => onChange({ ...values, [e.target.name]: e.target.value });

    function handleSubmit(e) {
        e.preventDefault();
        onSubmit();
    }

    return (
        <form className="card form-card" onSubmit={handleSubmit} noValidate>
            <AlgorithmPicker algorithms={ALLOCATION_ALGORITHMS} value={algorithm} onChange={onAlgorithmChange} />

            <PresetButtons presets={ALLOCATION_PRESETS} onPick={onChange} />

            <div className="form-grid">
                <Field
                    label="Memory blocks"
                    name="blocks"
                    multiline
                    rows={2}
                    placeholder="100 500 200 300 600"
                    hint="Free block sizes in memory order, separated by spaces or commas (up to 50)."
                    value={values.blocks}
                    onChange={update}
                    errors={errors.blocks}
                />
                <Field
                    label="Processes"
                    name="processes"
                    multiline
                    rows={2}
                    placeholder="212 417 112 426"
                    hint="Process sizes in the order they arrive (up to 50)."
                    value={values.processes}
                    onChange={update}
                    errors={errors.processes}
                />
            </div>

            <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <><Spinner small /> Running…</> : 'Run simulation'}
                </button>
                <button type="button" className="btn" onClick={onCompare} disabled={loading}>
                    Compare all 4 algorithms
                </button>
            </div>
        </form>
    );
}
