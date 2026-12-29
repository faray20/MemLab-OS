// Shows an error from the API in plain words. Field details are listed underneath
// unless the form already shows them next to each input (hideDetails).
export function ErrorAlert({ error, title, hideDetails = false, onRetry }) {
    if (!error)
        return null;

    const details = hideDetails ? [] : error.details || [];

    return (
        <div className="alert alert-error" role="alert">
            <div className="alert-body">
                <strong>{title || error.message || 'Something went wrong.'}</strong>
                {title && error.message && <span> {error.message}</span>}
                {details.length > 0 && (
                    <ul className="alert-list">
                        {details.map((d, i) => (
                            <li key={i}>{d.field ? <code>{d.field}</code> : null} {d.message}</li>
                        ))}
                    </ul>
                )}
            </div>
            {onRetry && (
                <button type="button" className="btn btn-small" onClick={onRetry}>Try again</button>
            )}
        </div>
    );
}

export function Notice({ children, tone = 'info' }) {
    return <div className={`alert alert-${tone}`} role="status">{children}</div>;
}
