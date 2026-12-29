export default function PageHeader({ title, children, actions }) {
    return (
        <header className="page-header">
            <div>
                <h1>{title}</h1>
                {children && <p className="page-intro">{children}</p>}
            </div>
            {actions && <div className="page-actions">{actions}</div>}
        </header>
    );
}
