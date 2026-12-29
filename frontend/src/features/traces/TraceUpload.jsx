import { useRef, useState } from 'react';
import { uploadTrace } from '../../api/tracesApi';
import { ErrorAlert } from '../../components/ui/Alert';
import Field from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Loader';
import { useAction } from '../../hooks/useApi';
import { fieldErrors } from '../../utils/fieldErrors';

const MAX_BYTES = 16 * 1024;

// Uploads a .txt or .csv reference string and saves it as a page replacement trace.
export default function TraceUpload({ onUploaded }) {
    const fileRef = useRef(null);
    const [file, setFile] = useState(null);
    const [frames, setFrames] = useState('3');
    const [name, setName] = useState('');
    const [localError, setLocalError] = useState('');
    const action = useAction(uploadTrace);
    const errors = fieldErrors(action.error);

    function pickFile(e) {
        const chosen = e.target.files?.[0] || null;
        setLocalError('');
        if (chosen && chosen.size > MAX_BYTES) {
            setLocalError('The file is larger than 16 KB.');
            setFile(null);
            return;
        }
        setFile(chosen);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!file) {
            setLocalError('Choose a .txt or .csv file first.');
            return;
        }
        const data = await action.run({ file, frames, name: name.trim() });
        if (data) {
            setFile(null);
            setName('');
            if (fileRef.current)
                fileRef.current.value = '';
            onUploaded(data.trace);
        }
    }

    return (
        <form className="card upload-card" onSubmit={handleSubmit} noValidate>
            <h2 className="card-title">Upload a reference string</h2>
            <p className="muted small">
                A .txt or .csv file (max 16 KB) with page numbers separated by spaces, commas or new lines.
                It is saved as a page replacement trace.
            </p>

            <div className="field">
                <label htmlFor="trace-file">File</label>
                <input
                    id="trace-file"
                    ref={fileRef}
                    type="file"
                    accept=".txt,.csv,text/plain,text/csv"
                    onChange={pickFile}
                />
                {(localError || errors.file) && (
                    <ul className="field-errors">
                        {localError && <li>{localError}</li>}
                        {(errors.file || []).map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                )}
            </div>

            <div className="form-grid">
                <Field label="Frames" name="frames" type="number" min={1} max={20}
                    value={frames} onChange={(e) => setFrames(e.target.value)} errors={errors.frames} />
                <Field label="Name (optional)" name="name" placeholder="Defaults to the file name" maxLength={100}
                    value={name} onChange={(e) => setName(e.target.value)} errors={errors.name} />
            </div>

            <ErrorAlert error={action.error} title="Upload failed." hideDetails={Object.keys(errors).length > 0} />

            <button type="submit" className="btn btn-primary" disabled={action.loading}>
                {action.loading ? <><Spinner small /> Uploading…</> : 'Upload'}
            </button>
        </form>
    );
}
