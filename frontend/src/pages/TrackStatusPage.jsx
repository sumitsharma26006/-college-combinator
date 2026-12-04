import { useState } from 'react';
import { SearchCheck } from 'lucide-react';
import { api } from '../api/client.js';
import { formatDate, statusBadgeClass } from '../utils/formatters.js';

const STEPS = ['Submitted', 'Under Review', 'Shortlisted', 'Decision'];

export function TrackStatusPage() {
  const [referenceId, setReferenceId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [application, setApplication] = useState(null);

  async function handleTrack(e) {
    e.preventDefault();
    setError('');
    setApplication(null);
    setLoading(true);
    try {
      const data = await api.trackApplication(referenceId, email);
      setApplication(data.application);
    } catch (err) {
      setError(err.message || 'Unable to locate application.');
    } finally {
      setLoading(false);
    }
  }

  function getStepClass(stepIndex, status) {
    if (status === 'Rejected' && stepIndex === 3) return 'rejected';
    const order = {
      Submitted: 0,
      'Under Review': 1,
      Shortlisted: 2,
      Accepted: 3,
      Waitlisted: 3,
      Rejected: 3
    };
    const currentIdx = order[status] ?? 0;
    if (stepIndex < currentIdx) return 'done';
    if (stepIndex === currentIdx) return status === 'Accepted' ? 'done' : 'current';
    return '';
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Track Your Application Status</h1>
          <p>Enter your Application Reference ID and registered email to view live review updates.</p>
        </div>
      </div>

      <div className="container" style={{ marginTop: 28, maxWidth: 820 }}>
        <form className="form-card" onSubmit={handleTrack} style={{ marginBottom: 24 }}>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Application Reference ID</label>
              <input
                required
                className="form-control"
                placeholder="e.g. ADM-2026-AB12CD"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Registered Email</label>
              <input
                required
                type="email"
                className="form-control"
                placeholder="applicant@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <SearchCheck size={17} /> {loading ? 'Checking Status...' : 'Check Application Status'}
            </button>
          </div>
        </form>

        {application && (
          <div className="form-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12
              }}
            >
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Reference ID: {application.referenceId}
                </div>
                <h2 style={{ margin: '4px 0 0', color: 'var(--navy-900)' }}>
                  {application.fullName}
                </h2>
              </div>
              <span className={`badge ${statusBadgeClass(application.status)}`} style={{ fontSize: '0.9rem', padding: '7px 14px' }}>
                {application.status}
              </span>
            </div>

            <div className="stepper">
              {STEPS.map((label, idx) => (
                <div key={label} className={`step-box ${getStepClass(idx, application.status)}`}>
                  <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Step {idx + 1}</div>
                  <div>{idx === 3 && ['Accepted', 'Waitlisted', 'Rejected'].includes(application.status) ? application.status : label}</div>
                </div>
              ))}
            </div>

            <div className="alert alert-info">
              <div>
                <strong>Admissions Committee Remarks:</strong>
                <div style={{ marginTop: 4 }}>{application.reviewerRemarks || 'In review queue.'}</div>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <span>Applied Program</span>
                <strong>
                  {application.programTitle} ({application.programCode})
                </strong>
              </div>
              <div className="detail-item">
                <span>Intake Term</span>
                <strong>{application.intakeTerm}</strong>
              </div>
              <div className="detail-item">
                <span>Academic Record</span>
                <strong>
                  {application.previousSchool} ({application.percentageOrCgpa})
                </strong>
              </div>
              <div className="detail-item">
                <span>Last Updated</span>
                <strong>{formatDate(application.updatedAt)}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
