import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { formatDate, formatFee } from '../utils/formatters.js';

export function ProgramsPage({ programs, onApplyForProgram }) {
  const [degreeFilter, setDegreeFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return programs.filter((p) => {
      const matchesDegree = degreeFilter === 'All' || p.degree === degreeFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q);
      return matchesDegree && matchesSearch;
    });
  }, [programs, degreeFilter, search]);

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Academic Programs & Fee Structure</h1>
          <p>
            Browse undergraduate and postgraduate degree offerings, verify eligibility criteria, and
            launch your application directly.
          </p>
        </div>
      </div>

      <div className="container" style={{ marginTop: 28 }}>
        <div className="filter-bar">
          <div className="filter-tabs">
            {['All', 'Undergraduate', 'Postgraduate'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`filter-tab ${degreeFilter === tab ? 'active' : ''}`}
                onClick={() => setDegreeFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: 260, flex: '0 1 320px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }}
            />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: 36, width: '100%' }}
              placeholder="Search by program name or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <h3>No programs matched your filters</h3>
            <p style={{ color: 'var(--text-muted)' }}>Try clearing your search or switching degree level.</p>
          </div>
        ) : (
          <div className="card-grid">
            {filtered.map((p) => (
              <article key={p.code} className="card card-hover">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                  <span className="badge badge-navy">{p.degree}</span>
                  <span className="badge badge-gold">{p.code}</span>
                </div>

                <h3 style={{ fontSize: '1.25rem', color: 'var(--navy-900)', marginBottom: 4 }}>
                  {p.title}
                </h3>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                  {p.department}
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 14px', flex: 1 }}>
                  {p.description}
                </p>

                <div className="program-meta">
                  <div className="program-meta-item">
                    <span>Duration</span>
                    <strong>{p.duration}</strong>
                  </div>
                  <div className="program-meta-item">
                    <span>Annual Fee</span>
                    <strong>{formatFee(p.annualFee)}</strong>
                  </div>
                  <div className="program-meta-item">
                    <span>Total Seats</span>
                    <strong>{p.seats} Seats</strong>
                  </div>
                  <div className="program-meta-item">
                    <span>Deadline</span>
                    <strong>{formatDate(p.deadline)}</strong>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    marginBottom: 16,
                    padding: '10px 12px',
                    background: '#fffaf0',
                    border: '1px solid #f5e2ba',
                    borderRadius: 8
                  }}
                >
                  <strong>Eligibility:</strong> {p.eligibility}
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onApplyForProgram(p.code)}
                >
                  Apply for This Program <ArrowRight size={16} />
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
