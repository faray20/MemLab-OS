// Shared frame for the login and signup pages.
export default function AuthLayout({ title, subtitle, children }) {
    return (
        <div className="auth-page">
            <aside className="auth-aside" aria-hidden="true">
                <div className="auth-brand">
                    <img src="/favicon.svg" alt="" width="40" height="40" />
                    <span>MemLab</span>
                </div>
                <p className="auth-tagline">A memory management visualiser</p>
                <div className="auth-art">
                    <div className="auth-strip">
                        <span style={{ flex: 2 }} className="seg seg-0" />
                        <span style={{ flex: 1 }} className="seg seg-free" />
                        <span style={{ flex: 3 }} className="seg seg-1" />
                        <span style={{ flex: 1.5 }} className="seg seg-2" />
                        <span style={{ flex: 2 }} className="seg seg-free" />
                    </div>
                    <ul className="auth-points">
                        <li>First, Best, Worst and Next Fit</li>
                        <li>Address translation with a TLB</li>
                        <li>FIFO, LRU, Optimal and Clock</li>
                        <li>Belady&apos;s anomaly, step by step</li>
                    </ul>
                </div>
            </aside>

            <section className="auth-card">
                <h1>{title}</h1>
                {subtitle && <p className="muted">{subtitle}</p>}
                {children}
            </section>
        </div>
    );
}
