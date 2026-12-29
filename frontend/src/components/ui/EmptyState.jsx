export default function EmptyState({ title, children, action }) {
    return (
        <div className="empty-state">
            <p className="empty-title">{title}</p>
            {children && <p className="empty-text">{children}</p>}
            {action}
        </div>
    );
}
