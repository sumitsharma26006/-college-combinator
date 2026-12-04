import { useEffect, useState } from 'react';
import { Database, Lock, LogOut, Plus, RefreshCw, X } from 'lucide-react';
import { api } from '../api/client.js';
import { formatDate, statusBadgeClass } from '../utils/formatters.js';

const STATUS_OPTIONS = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Accepted',
  'Waitlisted',
  'Rejected'
];

export function AdminPage({ programs, onProgramsChanged, health }) {
  const [passkey, setPasskey] = useState(() => sessionStorage.getItem('admissions_admin_key') || '');
  const [passkeyInput, setPasskeyInput] = useState('');
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState('');

  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [programFilter, setProgramFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [selectedApp, setSelectedApp] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('');
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  const [showProgramModal, setShowProgramModal] = useState(false);
  const [newProgram, setNewProgram] = useState({
    code: '',
    title: '',
    degree: 'Undergraduate',
    department: '',
    duration: '4 Years (8 Semesters)',
    annualFee: '',
    seats: '',
    eligibility: '',
    deadline: '2026-07-30',
    description: ''
  });
  const [programError, setProgramError] = useState('');

  async function loadDashboard(activeKey) {
    setLoading(true);
    try {
      const [statsRes, appsRes] = await Promise.all([
        api.getAdminStats(activeKey),
        api.getApplications(activeKey, {
          status: statusFilter,
          programCode: programFilter,
          search
        })
      ]);
      setStats(statsRes.stats);
      setApplications(appsRes.applications);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (passkey) {
      api
        .verifyAdmin(passkey)
        .then(() => {
          setAuthed(true);
          loadDashboard(passkey);
        })
        .catch(() => {
          sessionStorage.removeItem('admissions_admin_key');
          setPasskey('');
          setAuthed(false);
        });
    }
  }, []);

  useEffect(() => {
    if (authed && passkey) {
      loadDashboard(passkey);
    }
  }, [authed, statusFilter, programFilter]);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    try {
      await api.verifyAdmin(passkeyInput);
      sessionStorage.setItem('admissions_admin_key', passkeyInput);
      setPasskey(passkeyInput);
      setAuthed(true);
      await loadDashboard(passkeyInput);
    } catch (err) {
      setAuthError(err.message || 'Invalid admin passkey.');
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('admissions_admin_key');
    setPasskey('');
    setAuthed(false);
    setPasskeyInput('');
  }

  function openReviewModal(app) {
    setSelectedApp(app);
    setReviewStatus(app.status);
    setReviewRemarks(app.reviewerRemarks || '');
  }

  async function handleSaveReview(e) {
    e.preventDefault();
    if (!selectedApp) return;
    setSavingReview(true);
    try {
      await api.updateApplicationStatus(passkey, selectedApp.id, {
        status: reviewStatus,
        reviewerRemarks: reviewRemarks
      });
      setSelectedApp(null);
      await loadDashboard(passkey);
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingReview(false);
    }
  }

  async function handleAddProgram(e) {
    e.preventDefault();
    setProgramError('');
    try {
      await api.createProgram(passkey, newProgram);
      setShowProgramModal(false);
      setNewProgram({
        code: '',
        title: '',
        degree: 'Undergraduate',
        department: '',
        duration: '4 Years (8 Semesters)',
        annualFee: '',
        seats: '',
        eligibility: '',
        deadline: '2026-07-30',
        description: ''
      });
      await onProgramsChanged();
      await loadDashboard(passkey);
    } catch (err) {
      setProgramError(err.message);
    }
  }

  if (!authed) {
    return (
      <div>
        <div className="page-header">
          <div className="container">
            <h1>Admissions Officer Portal</h1>
            <p>Review submitted applications, update admission decisions, and manage academic programs.</p>
          </div>
        </div>

        <div className="container" style={{ marginTop: 32, maxWidth: 480 }}>
          <form className="form-card" onSubmit={handleLogin}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <Lock size={22} color="#0f2544" />
              <h2 style={{ margin: 0 }}>Staff Authentication</h2>
            </div>

            {authError && <div className="alert alert-error">{authError}</div>}

            <div className="alert alert-info">
              <div>
                Default local passkey: <code>admin123</code> (configurable via{' '}
                <code>ADMIN_PASSKEY</code> in <code>backend/.env</code>).
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 18 }}>
              <label className="form-label">Admin Passkey</label>
              <input
                required
                type="password"
                className="form-control"
                placeholder="Enter admin passkey"
                value={passkeyInput}
                onChange={(e) => setPasskeyInput(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Sign In to Admin Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1>Admissions Review Dashboard</h1>
            <p>
              Connected to personal database:{' '}
              <strong>
                {health?.dbType?.toUpperCase() || 'SQLITE'} ({health?.databaseName || 'admissions.db'})
              </strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-gold" onClick={() => setShowProgramModal(true)}>
              <Plus size={16} /> Add Program
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => loadDashboard(passkey)}>
              <RefreshCw size={16} /> Refresh
            </button>
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ marginTop: 28 }}>
        <div className="card-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
          <div className="card">
            <div className="stat-value">{stats?.totalApplications ?? 0}</div>
            <div className="stat-label">Total Applications</div>
          </div>
          <div className="card">
            <div className="stat-value">
              {(stats?.byStatus?.Submitted || 0) + (stats?.byStatus?.['Under Review'] || 0)}
            </div>
            <div className="stat-label">Pending Review</div>
          </div>
          <div className="card">
            <div className="stat-value" style={{ color: '#126c3d' }}>
              {stats?.byStatus?.Accepted || 0}
            </div>
            <div className="stat-label">Accepted Offers</div>
          </div>
          <div className="card">
            <div className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.25rem' }}>
              <Database size={20} color="#0f2544" />
              {health?.dbType?.toUpperCase() || 'SQLITE'}
            </div>
            <div className="stat-label">DB: {health?.databaseName || 'admissions.db'}</div>
          </div>
        </div>

        <div className="filter-bar">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
            >
              <option value="All">All Programs</option>
              {programs.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.code} — {p.title}
                </option>
              ))}
            </select>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadDashboard(passkey);
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              className="form-control"
              placeholder="Search name, email, ref ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reference ID</th>
                <th>Applicant</th>
                <th>Program</th>
                <th>Academic Score</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>
                    Loading applications...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                    No applications found for the current filters.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <strong>{app.referenceId}</strong>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{app.fullName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{app.email}</div>
                    </td>
                    <td>
                      <div>{app.programCode}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{app.intakeTerm}</div>
                    </td>
                    <td>{app.percentageOrCgpa}</td>
                    <td>{formatDate(app.createdAt)}</td>
                    <td>
                      <span className={`badge ${statusBadgeClass(app.status)}`}>{app.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openReviewModal(app)}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedApp && (
        <div className="modal-backdrop" onClick={() => setSelectedApp(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {selectedApp.referenceId}
                </div>
                <h2 style={{ margin: 0 }}>{selectedApp.fullName}</h2>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedApp(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <span>Email & Phone</span>
                <strong>
                  {selectedApp.email} • {selectedApp.phone}
                </strong>
              </div>
              <div className="detail-item">
                <span>Location</span>
                <strong>
                  {selectedApp.city}, {selectedApp.state}
                </strong>
              </div>
              <div className="detail-item">
                <span>Previous Institution</span>
                <strong>
                  {selectedApp.previousSchool} ({selectedApp.boardOrUniversity})
                </strong>
              </div>
              <div className="detail-item">
                <span>Score & Passing Year</span>
                <strong>
                  {selectedApp.percentageOrCgpa} ({selectedApp.passingYear})
                </strong>
              </div>
              <div className="detail-item">
                <span>Primary Program</span>
                <strong>{selectedApp.programTitle}</strong>
              </div>
              <div className="detail-item">
                <span>Entrance Exam</span>
                <strong>
                  {selectedApp.entranceExam
                    ? `${selectedApp.entranceExam} (${selectedApp.entranceScore || 'N/A'})`
                    : 'Not provided'}
                </strong>
              </div>
            </div>

            <div style={{ marginBottom: 18 }}>
              <div className="form-label" style={{ marginBottom: 6 }}>
                Statement of Purpose
              </div>
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid var(--border-subtle)',
                  padding: 12,
                  borderRadius: 8,
                  fontSize: '0.9rem'
                }}
              >
                {selectedApp.statementOfPurpose}
              </div>
            </div>

            <form onSubmit={handleSaveReview}>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label">Decision Status</label>
                <select
                  className="form-control"
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 18 }}>
                <label className="form-label">Reviewer Remarks (Visible to Applicant)</label>
                <textarea
                  className="form-control"
                  value={reviewRemarks}
                  onChange={(e) => setReviewRemarks(e.target.value)}
                  placeholder="Enter feedback, interview instructions, or offer conditions..."
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setSelectedApp(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingReview}>
                  {savingReview ? 'Saving...' : 'Update Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showProgramModal && (
        <div className="modal-backdrop" onClick={() => setShowProgramModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ margin: 0 }}>Add New Academic Program</h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowProgramModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            {programError && <div className="alert alert-error">{programError}</div>}

            <form onSubmit={handleAddProgram}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Program Code</label>
                  <input
                    required
                    className="form-control"
                    placeholder="e.g. BCOM-HON"
                    value={newProgram.code}
                    onChange={(e) => setNewProgram({ ...newProgram, code: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Degree Level</label>
                  <select
                    className="form-control"
                    value={newProgram.degree}
                    onChange={(e) => setNewProgram({ ...newProgram, degree: e.target.value })}
                  >
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>
                <div className="form-group full">
                  <label className="form-label">Program Title</label>
                  <input
                    required
                    className="form-control"
                    placeholder="e.g. B.Com (Hons) in FinTech"
                    value={newProgram.title}
                    onChange={(e) => setNewProgram({ ...newProgram, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Department / School</label>
                  <input
                    required
                    className="form-control"
                    placeholder="e.g. School of Commerce"
                    value={newProgram.department}
                    onChange={(e) => setNewProgram({ ...newProgram, department: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration</label>
                  <input
                    required
                    className="form-control"
                    value={newProgram.duration}
                    onChange={(e) => setNewProgram({ ...newProgram, duration: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Annual Fee (INR)</label>
                  <input
                    required
                    type="number"
                    className="form-control"
                    placeholder="90000"
                    value={newProgram.annualFee}
                    onChange={(e) => setNewProgram({ ...newProgram, annualFee: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Total Seats</label>
                  <input
                    required
                    type="number"
                    className="form-control"
                    placeholder="60"
                    value={newProgram.seats}
                    onChange={(e) => setNewProgram({ ...newProgram, seats: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Application Deadline</label>
                  <input
                    required
                    type="date"
                    className="form-control"
                    value={newProgram.deadline}
                    onChange={(e) => setNewProgram({ ...newProgram, deadline: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Eligibility</label>
                  <input
                    required
                    className="form-control"
                    placeholder="10+2 with 55% aggregate"
                    value={newProgram.eligibility}
                    onChange={(e) => setNewProgram({ ...newProgram, eligibility: e.target.value })}
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Description</label>
                  <textarea
                    required
                    className="form-control"
                    value={newProgram.description}
                    onChange={(e) => setNewProgram({ ...newProgram, description: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowProgramModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
