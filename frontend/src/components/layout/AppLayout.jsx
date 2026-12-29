import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

const LINKS = [
    { to: '/', label: 'Dashboard', end: true },
    { to: '/allocation', label: 'Allocation' },
    { to: '/replacement', label: 'Page replacement' },
    { to: '/paging', label: 'Paging' },
    { to: '/history', label: 'History' },
    { to: '/traces', label: 'Saved traces' },
];

export default function AppLayout() {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();

    // Close the phone menu after moving to another page.
    useEffect(() => setMenuOpen(false), [location.pathname]);

    return (
        <div className="app-shell">
            <header className="topbar">
                <NavLink to="/" className="brand">
                    <img src="/favicon.svg" alt="" width="28" height="28" />
                    <span>MemLab</span>
                </NavLink>

                <button
                    type="button"
                    className="menu-toggle"
                    aria-expanded={menuOpen}
                    aria-controls="main-nav"
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    {menuOpen ? 'Close' : 'Menu'}
                </button>

                <nav id="main-nav" className={`main-nav ${menuOpen ? 'open' : ''}`}>
                    {LINKS.map((link) => (
                        <NavLink key={link.to} to={link.to} end={link.end}>
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
            </header>

            <main className="content">
                <Outlet />
            </main>
        </div>
    );
}
