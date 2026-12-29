import { Link } from 'react-router-dom';
import { listRuns } from '../api/runsApi';
import { getHealth } from '../api/simulationApi';
import { ErrorAlert } from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonRows, Spinner } from '../components/ui/Loader';
import PageHeader from '../components/ui/PageHeader';
import RunList from '../features/history/RunList';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';

const MODULES = [
    {
        to: '/allocation',
        title: 'Contiguous allocation',
        text: 'First, Best, Worst and Next Fit on a memory map, with fragmentation numbers.',
        art: 'art-allocation',
    },
    {
        to: '/replacement',
        title: 'Page replacement',
        text: "FIFO, LRU, Optimal and Clock, frame by frame. Includes the Belady's anomaly test.",
        art: 'art-replacement',
    },
    {
        to: '/paging',
        title: 'Paging',
        text: 'Logical to physical address translation through a TLB and a page table.',
        art: 'art-paging',
    },
];

function HealthStatus() {
    const health = useApi(getHealth, []);

    if (health.loading)
        return <p className="health"><Spinner small /> Checking the server…</p>;

    if (health.error) {
        return (
            <div className="health health-bad">
                <span className="dot dot-bad" /> {health.error.message}
                <button type="button" className="link-button" onClick={health.reload}>Check again</button>
            </div>
        );
    }

    const parts = [
        ['Server', health.data.server === 'ok'],
        ['C++ core', Boolean(health.data.core)],
        ['Database', health.data.database === 'ok'],
    ];

    return (
        <div className="health">
            {parts.map(([label, ok]) => (
                <span key={label} className="health-item">
                    <span className={`dot ${ok ? 'dot-good' : 'dot-bad'}`} /> {label}
                </span>
            ))}
        </div>
    );
}

export default function DashboardPage() {
    const { user } = useAuth();
    const recent = useApi(() => listRuns({ limit: 5 }), []);
    const runs = recent.data?.runs || [];

    return (
        <>
            <PageHeader title={`Hello, ${user.name}`} actions={<HealthStatus />}>
                Pick a topic to run it on the MemLab OS core. Every run is saved to your history.
            </PageHeader>

            <div className="module-grid">
                {MODULES.map((m) => (
                    <Link key={m.to} to={m.to} className="card module-card">
                        <div className={`module-art ${m.art}`} aria-hidden="true">
                            <span /><span /><span /><span />
                        </div>
                        <h2>{m.title}</h2>
                        <p>{m.text}</p>
                        <span className="module-link">Open →</span>
                    </Link>
                ))}
            </div>

            <section className="card">
                <div className="card-head">
                    <h2>Recent runs</h2>
                    <Link to="/history" className="small">See all</Link>
                </div>

                {recent.loading && <SkeletonRows rows={3} />}
                {recent.error && <ErrorAlert error={recent.error} title="Could not load your runs." onRetry={recent.reload} />}
                {!recent.loading && !recent.error && runs.length === 0 && (
                    <EmptyState title="No runs yet">Your simulations will show up here.</EmptyState>
                )}
                {runs.length > 0 && <RunList runs={runs} />}
            </section>
        </>
    );
}
