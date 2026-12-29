import Field from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Loader';
import PresetButtons from '../../components/ui/PresetButtons';
import { PAGING_PRESETS } from '../../utils/presets';

export default function PagingForm({ values, onChange, onSubmit, loading, errors = {} }) {
    const update = (e) => onChange({ ...values, [e.target.name]: e.target.value });

    function handleSubmit(e) {
        e.preventDefault();
        onSubmit();
    }

    return (
        <form className="card form-card" onSubmit={handleSubmit} noValidate>
            <PresetButtons presets={PAGING_PRESETS} onPick={onChange} />

            <div className="form-grid form-grid-3">
                <Field label="Page size" name="pageSize" type="number" min={1} max={65536} inputMode="numeric"
                    hint="1 to 65536" value={values.pageSize} onChange={update} errors={errors.pageSize} />
                <Field label="Physical frames" name="frameCount" type="number" min={1} max={256} inputMode="numeric"
                    hint="1 to 256" value={values.frameCount} onChange={update} errors={errors.frameCount} />
                <Field label="TLB entries" name="tlbSize" type="number" min={0} max={64} inputMode="numeric"
                    hint="0 means no TLB" value={values.tlbSize} onChange={update} errors={errors.tlbSize} />
            </div>

            <Field
                label="Page table"
                name="pageTable"
                multiline
                rows={2}
                placeholder="2 -1 0 3"
                hint="Frame for each page in order: page 0, page 1, … Use -1 for a page that is not in memory. Two pages cannot share a frame."
                value={values.pageTable}
                onChange={update}
                errors={errors.pageTable}
            />
            <Field
                label="Logical addresses"
                name="addresses"
                multiline
                rows={2}
                placeholder="50 150 250 999"
                hint="Addresses to translate, in order (up to 100)."
                value={values.addresses}
                onChange={update}
                errors={errors.addresses}
            />

            <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <><Spinner small /> Translating…</> : 'Translate addresses'}
                </button>
            </div>
        </form>
    );
}
