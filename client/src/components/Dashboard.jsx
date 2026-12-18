import { BriefcaseBusiness, CalendarDays, ChevronRight, Clock3, Layers3, Radio, Trophy } from 'lucide-react';
import { STATUSES, companyColor, deadlineLabel, formatDate, initials, statusKey } from '../lib/applications.js';

export function CompanyAvatar({ company }) {
  return <span className={'company-avatar color-' + companyColor(company)} aria-hidden="true">{initials(company)}</span>;
}

export function StatusBadge({ status }) {
  return <span className={'status-badge status-' + statusKey(status)}><span className="status-dot" />{status}</span>;
}

export function StatsCards({ stats }) {
  const items = [
    { label: 'Total applications', value: stats.total, icon: BriefcaseBusiness, theme: 'mint', desc: 'All tracked opportunities' },
    { label: 'In progress', value: stats.active, icon: Radio, theme: 'blue', desc: 'Applied or interviewing' },
    { label: 'Interviews', value: stats.interviews, icon: CalendarDays, theme: 'violet', desc: 'Interview stage' },
    { label: 'Offers received', value: stats.offers, icon: Trophy, theme: 'orange', desc: 'Successful outcomes' },
  ];
  return <div className="stats-grid">{items.map(({ label, value, icon: Icon, theme, desc }) =>
    <article className="stat-card" key={label}>
      <div className="stat-top"><span>{label}</span><span className={'stat-icon color-' + theme}><Icon size={19} strokeWidth={1.8} /></span></div>
      <strong>{value}</strong>
      <span className="stat-caption">{desc}</span>
    </article>
  )}</div>;
}

export function Pipeline({ stats, selectedStatus, onSelectStatus }) {
  return <section className="card pipeline-card" aria-labelledby="pipeline-title">
    <div className="card-heading">
      <div><h2 id="pipeline-title">Application pipeline</h2><p>Track progress across each stage.</p></div>
      <span className="subtle-icon"><Layers3 size={20} /></span>
    </div>
    <div className="pipeline-bar" aria-label={STATUSES.map(status => status + ': ' + stats.statuses[status]).join(', ')}>
      {stats.total ? STATUSES.filter(status => stats.statuses[status]).map(status =>
        <span key={status} className={'segment segment-' + statusKey(status)} style={{ flex: stats.statuses[status] }} title={status + ': ' + stats.statuses[status]} />
      ) : <span className="segment-empty" />}
    </div>
    <div className="pipeline-legend">
      {STATUSES.map(status => <button type="button" key={status} className={'legend-item' + (selectedStatus === status ? ' selected' : '')}
        onClick={() => onSelectStatus(selectedStatus === status ? '' : status)} aria-pressed={selectedStatus === status}>
        <span className={'legend-dot segment-' + statusKey(status)} />
        <span>{status}</span><strong>{stats.statuses[status]}</strong>
      </button>)}
    </div>
  </section>;
}

export function Deadlines({ deadlines, onEdit }) {
  return <section className="card deadlines-card" id="deadlines" aria-labelledby="deadline-title">
    <div className="card-heading">
      <div><h2 id="deadline-title">Upcoming deadlines</h2><p>Open opportunities to keep on your radar.</p></div>
      <span className="subtle-icon"><Clock3 size={20} /></span>
    </div>
    {deadlines.length ? <div className="deadline-list">
      {deadlines.slice(0, 3).map(app => <button className="deadline-row" key={app.id} type="button" onClick={() => onEdit(app)}>
        <CompanyAvatar company={app.company} />
        <span className="deadline-text"><strong>{app.company}</strong><span>{app.role}</span></span>
        <span className="deadline-timing"><strong className={app.days < 0 ? 'danger-text' : app.days <= 2 ? 'urgent-text' : ''}>{deadlineLabel(app.deadline)}</strong><span>{formatDate(app.deadline)}</span></span>
        <ChevronRight size={15} className="deadline-arrow" />
      </button>)}
      {deadlines.length > 3 && <span className="extra-deadlines">Showing 3 of {deadlines.length} open deadlines. Sort applications by deadline to see the rest.</span>}
    </div> : <div className="compact-empty"><CalendarDays size={21} /><div><strong>No upcoming deadlines</strong><p>Set a deadline on an open application.</p></div></div>}
  </section>;
}
