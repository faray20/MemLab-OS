// tone: neutral | good | bad | accent
export function StatCard({ label, value, hint, tone = 'neutral' }) {
    return (
        <div className={`stat stat-${tone}`}>
            <span className="stat-label">{label}</span>
            <span className="stat-value">{value}</span>
            {hint && <span className="stat-hint">{hint}</span>}
        </div>
    );
}

export function StatGrid({ children }) {
    return <div className="stat-grid">{children}</div>;
}
