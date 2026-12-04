import { GraduationCap, BookOpen, FilePenLine, SearchCheck, ShieldCheck } from 'lucide-react';

export function Navbar({ activePage, onNavigate, health }) {
  const navItems = [
    { id: 'home', label: 'Overview', icon: GraduationCap },
    { id: 'programs', label: 'Programs', icon: BookOpen },
    { id: 'track', label: 'Track Status', icon: SearchCheck },
    { id: 'admin', label: 'Admin Portal', icon: ShieldCheck },
    { id: 'apply', label: 'Apply Now', icon: FilePenLine, cta: true }
  ];

  return (
    <>
      <div className="top-banner">
        <div className="container top-banner-inner">
          <span>
            Admissions Open for Academic Session 2026–2027 • Helpline: +91 1800-419-2026
          </span>
          <span className="db-pill" title="Active personal database connected to backend">
            <span className={`db-dot ${health?.connected ? '' : 'offline'}`} />
            {health?.connected
              ? `DB: ${String(health.dbType).toUpperCase()} (${health.databaseName})`
              : 'Backend Connecting...'}
          </span>
        </div>
      </div>

      <header className="navbar">
        <div className="container navbar-inner">
          <button type="button" className="brand" onClick={() => onNavigate('home')}>
            <div className="brand-mark">
              <GraduationCap size={22} />
            </div>
            <div>
              <span className="brand-title">
                {health?.collegeName || 'College Combinator'}
              </span>
              <span className="brand-sub">Office of Admissions & Enrollment</span>
            </div>
          </button>

          <nav className="nav-links" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`nav-btn ${item.cta ? 'cta' : ''} ${isActive ? 'active' : ''}`}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>
    </>
  );
}
