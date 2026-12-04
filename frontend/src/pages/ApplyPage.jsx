import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Printer, Send } from 'lucide-react';
import { api } from '../api/client.js';
import { formatDate } from '../utils/formatters.js';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  gender: 'Prefer not to say',
  address: '',
  city: '',
  state: '',
  previousSchool: '',
  boardOrUniversity: '',
  passingYear: String(new Date().getFullYear()),
  percentageOrCgpa: '',
  entranceExam: '',
  entranceScore: '',
  programCode: '',
  secondaryProgramCode: '',
  intakeTerm: 'Fall 2026 (August)',
  statementOfPurpose: '',
  declarationAccepted: false
};

export function ApplyPage({ programs, preselectedProgramCode, onNavigate }) {
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    programCode: preselectedProgramCode || programs[0]?.code || ''
  }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedApp, setSubmittedApp] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preselectedProgramCode) {
      setForm((prev) => ({ ...prev, programCode: preselectedProgramCode }));
    } else if (!form.programCode && programs.length > 0) {
      setForm((prev) => ({ ...prev, programCode: programs[0].code }));
    }
  }, [preselectedProgramCode, programs]);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.declarationAccepted) {
      setError('Please confirm the applicant declaration before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const { declarationAccepted: _, ...payload } = form;
      const data = await api.submitApplication(payload);
      setSubmittedApp(data.application);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Could not submit application. Please check your entries.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopyRef() {
    if (!submittedApp?.referenceId) return;
    navigator.clipboard?.writeText(submittedApp.referenceId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (submittedApp) {
    return (
      <div>
        <div className="page-header no-print">
          <div className="container">
            <h1>Application Submitted</h1>
            <p>Save your Application Reference ID below to track your admission decision.</p>
          </div>
        </div>

        <div className="container" style={{ marginTop: 32, maxWidth: 820 }}>
          <div className="form-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <CheckCircle2 size={34} color="#126c3d" />
              <div>
                <h2 style={{ margin: 0, color: 'var(--navy-900)' }}>Official Admission Receipt</h2>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  Recorded in connected database • Status: <strong>{submittedApp.status}</strong>
                </div>
              </div>
            </div>

            <div
              style={{
                background: 'var(--navy-900)',
                color: '#fff',
                padding: '18px 22px',
                borderRadius: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 22
              }}
            >
              <div>
                <div style={{ fontSize: '0.78rem', color: '#cbd7ea', textTransform: 'uppercase' }}>
                  Application Reference ID
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '0.04em' }}>
                  {submittedApp.referenceId}
                </div>
              </div>
              <button type="button" className="btn btn-ghost no-print" onClick={handleCopyRef}>
                <Copy size={16} /> {copied ? 'Copied!' : 'Copy Reference ID'}
              </button>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <span>Applicant Name</span>
                <strong>{submittedApp.fullName}</strong>
              </div>
              <div className="detail-item">
                <span>Email Address</span>
                <strong>{submittedApp.email}</strong>
              </div>
              <div className="detail-item">
                <span>Selected Program</span>
                <strong>
                  {submittedApp.programTitle} ({submittedApp.programCode})
                </strong>
              </div>
              <div className="detail-item">
                <span>Intake Term</span>
                <strong>{submittedApp.intakeTerm}</strong>
              </div>
              <div className="detail-item">
                <span>Academic Score</span>
                <strong>{submittedApp.percentageOrCgpa}</strong>
              </div>
              <div className="detail-item">
                <span>Submitted On</span>
                <strong>{formatDate(submittedApp.createdAt)}</strong>
              </div>
            </div>

            <div className="no-print" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate('track')}>
                Track Application Status
              </button>
              <button type="button" className="btn btn-outline" onClick={() => window.print()}>
                <Printer size={16} /> Print Receipt
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setSubmittedApp(null);
                  setForm({ ...INITIAL_FORM, programCode: programs[0]?.code || '' });
                }}
              >
                Submit Another Application
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Online Admission Application Form</h1>
          <p>
            Academic Session 2026–2027 • Complete all sections accurately as they appear on your
            official academic transcripts.
          </p>
        </div>
      </div>

      <div className="container" style={{ marginTop: 28, maxWidth: 920 }}>
        <form className="form-card" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-section">
            <h2 className="form-section-title">1. Personal & Contact Information</h2>
            <p className="form-section-sub">Your admission confirmation and Reference ID will be linked to your email.</p>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  Full Legal Name <span className="req">*</span>
                </label>
                <input
                  required
                  className="form-control"
                  placeholder="e.g. Ananya Sharma"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Email Address <span className="req">*</span>
                </label>
                <input
                  required
                  type="email"
                  className="form-control"
                  placeholder="ananya@example.com"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Phone Number <span className="req">*</span>
                </label>
                <input
                  required
                  type="tel"
                  className="form-control"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Date of Birth <span className="req">*</span>
                </label>
                <input
                  required
                  type="date"
                  className="form-control"
                  value={form.dateOfBirth}
                  onChange={(e) => updateField('dateOfBirth', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Gender <span className="req">*</span>
                </label>
                <select
                  className="form-control"
                  value={form.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  City <span className="req">*</span>
                </label>
                <input
                  required
                  className="form-control"
                  placeholder="e.g. Bhopal"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  State / Province <span className="req">*</span>
                </label>
                <input
                  required
                  className="form-control"
                  placeholder="e.g. Madhya Pradesh"
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Residential Address <span className="req">*</span>
                </label>
                <input
                  required
                  className="form-control"
                  placeholder="Street, Locality, Postal Code"
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2 className="form-section-title">2. Academic Background</h2>
            <p className="form-section-sub">Provide your most recent qualifying examination details.</p>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  Previous School / College <span className="req">*</span>
                </label>
                <input
                  required
                  className="form-control"
                  placeholder="e.g. Delhi Public School"
                  value={form.previousSchool}
                  onChange={(e) => updateField('previousSchool', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Board / University <span className="req">*</span>
                </label>
                <input
                  required
                  className="form-control"
                  placeholder="e.g. CBSE / State Board / RGPV"
                  value={form.boardOrUniversity}
                  onChange={(e) => updateField('boardOrUniversity', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Passing Year <span className="req">*</span>
                </label>
                <input
                  required
                  type="number"
                  min="2005"
                  max="2027"
                  className="form-control"
                  value={form.passingYear}
                  onChange={(e) => updateField('passingYear', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Percentage or CGPA <span className="req">*</span>
                </label>
                <input
                  required
                  className="form-control"
                  placeholder="e.g. 88.4% or 8.9 CGPA"
                  value={form.percentageOrCgpa}
                  onChange={(e) => updateField('percentageOrCgpa', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Entrance Exam (Optional)</label>
                <input
                  className="form-control"
                  placeholder="e.g. JEE Main / CUET / CAT / GATE"
                  value={form.entranceExam}
                  onChange={(e) => updateField('entranceExam', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Entrance Score / Rank (Optional)</label>
                <input
                  className="form-control"
                  placeholder="e.g. 92.5 Percentile"
                  value={form.entranceScore}
                  onChange={(e) => updateField('entranceScore', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2 className="form-section-title">3. Program Selection & Statement of Purpose</h2>
            <p className="form-section-sub">Select your preferred degree program and tell us about your goals.</p>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  Primary Program Choice <span className="req">*</span>
                </label>
                <select
                  required
                  className="form-control"
                  value={form.programCode}
                  onChange={(e) => updateField('programCode', e.target.value)}
                >
                  <option value="" disabled>
                    Select a program
                  </option>
                  {programs.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.title} ({p.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Secondary Program Choice (Optional)</label>
                <select
                  className="form-control"
                  value={form.secondaryProgramCode}
                  onChange={(e) => updateField('secondaryProgramCode', e.target.value)}
                >
                  <option value="">None</option>
                  {programs
                    .filter((p) => p.code !== form.programCode)
                    .map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.title} ({p.code})
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-group full">
                <label className="form-label">
                  Preferred Intake Term <span className="req">*</span>
                </label>
                <select
                  className="form-control"
                  value={form.intakeTerm}
                  onChange={(e) => updateField('intakeTerm', e.target.value)}
                >
                  <option value="Fall 2026 (August)">Fall 2026 (August)</option>
                  <option value="Spring 2027 (January)">Spring 2027 (January)</option>
                </select>
              </div>

              <div className="form-group full">
                <label className="form-label">
                  Statement of Purpose / Motivation <span className="req">*</span>
                </label>
                <textarea
                  required
                  className="form-control"
                  placeholder="Share why you are applying for this program, your academic interests, and career goals..."
                  value={form.statementOfPurpose}
                  onChange={(e) => updateField('statementOfPurpose', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 22 }}>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.declarationAccepted}
                onChange={(e) => updateField('declarationAccepted', e.target.checked)}
                style={{ marginTop: 4 }}
              />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                I certify that all information provided in this application is accurate and complete. I
                understand that falsified records may result in admission cancellation.
              </span>
            </label>
          </div>

          <button type="submit" className="btn btn-gold" disabled={submitting}>
            <Send size={16} /> {submitting ? 'Submitting Application...' : 'Submit Admission Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
