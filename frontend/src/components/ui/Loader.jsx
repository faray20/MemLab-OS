export function Spinner({ small = false }) {
    return <span className={`spinner${small ? ' spinner-small' : ''}`} aria-hidden="true" />;
}

export function Loader({ label = 'Loading…' }) {
    return (
        <div className="loader" role="status">
            <Spinner />
            <span>{label}</span>
        </div>
    );
}

// Grey placeholder rows while a list loads, so the layout does not jump.
export function SkeletonRows({ rows = 3 }) {
    return (
        <div className="skeleton-list" aria-hidden="true">
            {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton-row" />)}
        </div>
    );
}
