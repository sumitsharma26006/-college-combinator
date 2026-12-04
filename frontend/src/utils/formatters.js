export function formatFee(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(amount || 0));
}

export function formatDate(dateString) {
  if (!dateString) return '-';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function statusBadgeClass(status) {
  const map = {
    Submitted: 'badge-submitted',
    'Under Review': 'badge-under-review',
    Shortlisted: 'badge-shortlisted',
    Accepted: 'badge-accepted',
    Waitlisted: 'badge-waitlisted',
    Rejected: 'badge-rejected'
  };
  return map[status] || 'badge-navy';
}
