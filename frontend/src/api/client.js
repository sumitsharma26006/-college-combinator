const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.detail || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  getHealth: () => request('/api/health'),

  getPrograms: ({ degree = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (degree && degree !== 'All') params.set('degree', degree);
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return request(`/api/programs${qs ? `?${qs}` : ''}`);
  },

  submitApplication: (payload) =>
    request('/api/applications', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  trackApplication: (referenceId, email) => {
    const params = new URLSearchParams({ referenceId, email });
    return request(`/api/applications/track?${params.toString()}`);
  },

  verifyAdmin: (passkey) =>
    request('/api/admin/verify', {
      method: 'POST',
      headers: { 'x-admin-passkey': passkey }
    }),

  getAdminStats: (passkey) =>
    request('/api/applications/stats', {
      headers: { 'x-admin-passkey': passkey }
    }),

  getApplications: (passkey, { status = '', programCode = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'All') params.set('status', status);
    if (programCode && programCode !== 'All') params.set('programCode', programCode);
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return request(`/api/applications${qs ? `?${qs}` : ''}`, {
      headers: { 'x-admin-passkey': passkey }
    });
  },

  updateApplicationStatus: (passkey, id, { status, reviewerRemarks }) =>
    request(`/api/applications/${id}/status`, {
      method: 'PATCH',
      headers: { 'x-admin-passkey': passkey },
      body: JSON.stringify({ status, reviewerRemarks })
    }),

  createProgram: (passkey, payload) =>
    request('/api/programs', {
      method: 'POST',
      headers: { 'x-admin-passkey': passkey },
      body: JSON.stringify(payload)
    })
};
