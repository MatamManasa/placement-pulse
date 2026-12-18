export const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const EMPTY_FORM = {
  company: '', role: '', location: '', status: 'Saved', priority: 'Medium',
  deadline: '', appliedOn: '', applicationUrl: '', notes: '',
};

export const statusKey = status => status.toLowerCase();

export function getLocalDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Calendar strings can be compared without time-zone/DST shifts.
export function daysUntil(date, today = getLocalDate()) {
  if (!date) return null;
  return Math.round((Date.parse(date + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 86400000);
}

export function formatDate(date) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(date + 'T00:00:00Z'));
}

export function deadlineLabel(date, today = getLocalDate()) {
  const days = daysUntil(date, today);
  if (days === null) return '';
  if (days < 0) return days === -1 ? '1 day overdue' : `${-days} days overdue`;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

export function getStats(applications) {
  const statuses = Object.fromEntries(STATUSES.map(status => [status, 0]));
  for (const application of applications) statuses[application.status]++;
  return {
    total: applications.length,
    active: statuses.Applied + statuses.Interview,
    interviews: statuses.Interview,
    offers: statuses.Offer,
    statuses,
  };
}

export function getUpcoming(applications, today = getLocalDate()) {
  return applications
    .filter(a => a.deadline && !['Offer', 'Rejected'].includes(a.status))
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .map(a => ({ ...a, days: daysUntil(a.deadline, today) }));
}

export function filterApplications(applications, { q = '', status = '', priority = '', sort = 'newest' } = {}) {
  const query = q.trim().toLowerCase();
  const filtered = applications.filter(a => (
    (!status || a.status === status) &&
    (!priority || a.priority === priority) &&
    (!query || [a.company, a.role, a.location].some(value => (value || '').toLowerCase().includes(query)))
  ));
  return filtered.sort((a, b) => {
    if (sort === 'company') return a.company.localeCompare(b.company);
    if (sort === 'deadline') return (a.deadline || '9999-99-99').localeCompare(b.deadline || '9999-99-99');
    return (b.createdAt || '').localeCompare(a.createdAt || '') || b.id.localeCompare(a.id);
  });
}

export function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => word[0].toUpperCase()).join('');
}

export function companyColor(name) {
  const colors = ['mint', 'violet', 'orange', 'blue', 'rose', 'yellow'];
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  return colors[sum % colors.length];
}
