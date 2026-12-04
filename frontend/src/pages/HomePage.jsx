import { ArrowRight, CalendarDays, CheckCircle2, Compass, Database, Sparkles } from 'lucide-react';
import { formatFee, formatDate } from '../utils/formatters.js';

export function HomePage({ programs, onNavigate, onApplyForProgram, health }) {
  const featured = programs.slice(0, 3);

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">
              <Sparkles size={14} /> 2026–2027 Undergraduate & Postgraduate Admissions
            </span>
            <h1>Shape Your Academic Future at {health?.collegeName || 'College Combinator'}</h1>
            <p>
              Explore accredited engineering, science, and management programs, submit your online
              application in minutes, and track your admission decision in real time.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-gold" onClick={() => onNavigate('apply')}>
                Start Online Application <ArrowRight size={17} />
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => onNavigate('programs')}>
                Explore Programs
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => onNavigate('track')}>
                Track Application
              </button>
            </div>
          </div>

          <div className="hero-card">
            <h3>
              <CalendarDays size={19} style={{ verticalAlign: 'middle', marginRight: 8 }} />
              Admission Calendar 2026
            </h3>
            <div className="timeline-list">
              <div className="timeline-item">
                <span className="timeline-label">Online Application Portal Opens</span>
                <span className="timeline-date">Active Now</span>
              </div>
              <div className="timeline-item">
                <span className="timeline-label">MBA Early Decision Deadline</span>
                <span className="timeline-date">30 Jun 2026</span>
              </div>
              <div className="timeline-item">
                <span className="timeline-label">B.Tech & MCA Round 1 Closing</span>
                <span className="timeline-date">15 Jul 2026</span>
              </div>
              <div className="timeline-item">
                <span className="timeline-label">Merit List & Counseling</span>
                <span className="timeline-date">28 Jul 2026</span>
              </div>
              <div className="timeline-item">
                <span className="timeline-label">Orientation & Classes Begin</span>
                <span className="timeline-date">18 Aug 2026</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="stats-strip">
          <div className="stat-card">
            <div className="stat-value">{programs.length || 6}+</div>
            <div className="stat-label">Degree Programs Offered</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">94%</div>
            <div className="stat-label">Campus Placement Record</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">100%</div>
            <div className="stat-label">Paperless Online Admission</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ fontSize: '1.35rem', paddingTop: 6 }}>
              {health?.connected ? String(health.dbType).toUpperCase() : 'SQLITE'}
            </div>
            <div className="stat-label">Live Connected Database</div>
          </div>
        </div>

        <section className="section">
          <div className="section-header">
            <div>
              <h2>Featured Academic Programs</h2>
              <p>Direct pathways across Computing, Data Science, and Management.</p>
            </div>
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('programs')}>
              View All Programs <ArrowRight size={16} />
            </button>
          </div>

          <div className="card-grid">
            {featured.map((program) => (
              <div key={program.code} className="card card-hover">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                  <span className="badge badge-navy">{program.degree}</span>
                  <span className="badge badge-gold">{program.code}</span>
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 6, color: 'var(--navy-900)' }}>
                  {program.title}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '0 0 12px', flex: 1 }}>
                  {program.description}
                </p>

                <div className="program-meta">
                  <div className="program-meta-item">
                    <span>Annual Fee</span>
                    <strong>{formatFee(program.annualFee)}</strong>
                  </div>
                  <div className="program-meta-item">
                    <span>Apply By</span>
                    <strong>{formatDate(program.deadline)}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onApplyForProgram(program.code)}
                >
                  Apply to {program.code}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="card-grid">
            <div className="card">
              <Compass size={26} color="#0f2544" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>1. Choose Program & Apply</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Select your primary and backup program, enter academic records, and receive an instant
                Reference ID.
              </p>
            </div>
            <div className="card">
              <CheckCircle2 size={26} color="#b07419" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>2. Real-Time Status Tracking</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Check verification progress, shortlisting updates, and counselor remarks anytime using
                your Reference ID.
              </p>
            </div>
            <div className="card">
              <Database size={26} color="#126c3d" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>3. Connect Your Own Database</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Runs out-of-the-box with SQLite, or switch <code>DB_TYPE</code> in{' '}
                <code>backend/.env</code> to your personal PostgreSQL, MySQL, or MongoDB database.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
