import { ArrowDownWideNarrow, ExternalLink, MapPin, Pencil, Plus, Search, SearchX, Trash2, X } from 'lucide-react';
import { PRIORITIES, STATUSES, deadlineLabel, daysUntil, formatDate } from '../lib/applications.js';
import { CompanyAvatar, StatusBadge } from './Dashboard.jsx';

export default function ApplicationTable({ applications, total, filters, setFilters, onAdd, onEdit, onDelete, unavailable }) {
  const update = (key, value) => setFilters(old => ({ ...old, [key]: value }));
  const hasFilters = filters.q || filters.status || filters.priority || filters.sort !== 'newest';
  const reset = () => setFilters({ q: '', status: '', priority: '', sort: 'newest' });

  return <section className="card applications-card" id="applications" aria-labelledby="applications-title">
    <div className="applications-heading">
      <div><h2 id="applications-title">All applications <span className="count-badge">{total}</span></h2><p>Manage and track every opportunity in one place.</p></div>
      <button type="button" className="button button-primary button-sm" onClick={onAdd} disabled={unavailable}><Plus size={17} /> Add application</button>
    </div>
    <div className="filter-row">
      <div className="search-field"><Search size={18} /><input aria-label="Search applications" value={filters.q} maxLength={100} onChange={e => update('q', e.target.value)} placeholder="Search company or role…" />
        {filters.q && <button type="button" className="icon-button clear-search" onClick={() => update('q', '')} aria-label="Clear search"><X size={16} /></button>}
      </div>
      <select value={filters.status} aria-label="Filter by status" onChange={e => update('status', e.target.value)}>
        <option value="">All statuses</option>{STATUSES.map(item => <option key={item}>{item}</option>)}
      </select>
      <select value={filters.priority} aria-label="Filter by priority" onChange={e => update('priority', e.target.value)}>
        <option value="">All priorities</option>{PRIORITIES.map(item => <option key={item}>{item}</option>)}
      </select>
      <div className="sort-field"><ArrowDownWideNarrow size={16} /><select aria-label="Sort applications" value={filters.sort} onChange={e => update('sort', e.target.value)}>
        <option value="newest">Newest first</option><option value="deadline">Deadline first</option><option value="company">Company A–Z</option>
      </select></div>
      {hasFilters && <button type="button" className="button button-ghost button-sm reset" onClick={reset}>Reset</button>}
    </div>
    {applications.length ? <div className="table-scroll"><table aria-label="Application records">
      <thead><tr><th scope="col">Company &amp; role</th><th scope="col">Status</th><th scope="col">Priority</th><th scope="col">Deadline</th><th scope="col" className="action-col">Actions</th></tr></thead>
      <tbody>{applications.map(app => {
        const urgent = app.deadline && daysUntil(app.deadline) <= 2 && !['Offer','Rejected'].includes(app.status);
        return <tr key={app.id}>
          <td><div className="company-cell"><CompanyAvatar company={app.company} /><div className="company-info">
            <strong>{app.company}</strong><span>{app.role}</span>{app.location && <span className="location"><MapPin size={12} />{app.location}</span>}
          </div></div></td>
          <td data-label="Status"><StatusBadge status={app.status} /></td>
          <td data-label="Priority"><span className={'priority-label priority-' + app.priority.toLowerCase()}><span className="priority-dot" />{app.priority}</span></td>
          <td data-label="Deadline"><div className="table-date"><span>{formatDate(app.deadline)}</span>{urgent && <small className={daysUntil(app.deadline) < 0 ? 'danger-text' : 'urgent-text'}>{deadlineLabel(app.deadline)}</small>}</div></td>
          <td><div className="actions">
            {app.applicationUrl && <a className="icon-button" href={app.applicationUrl} target="_blank" rel="noreferrer" aria-label={'Open job link for ' + app.company} title="Open job link"><ExternalLink size={16} /></a>}
            <button type="button" className="icon-button" onClick={() => onEdit(app)} aria-label={'Edit ' + app.company} title="Edit application"><Pencil size={16} /></button>
            <button type="button" className="icon-button delete-icon" onClick={() => onDelete(app)} aria-label={'Delete ' + app.company} title="Delete application"><Trash2 size={16} /></button>
          </div></td>
        </tr>;
      })}</tbody>
    </table></div> : <div className="empty-state">
      <span className="empty-icon">{hasFilters ? <SearchX size={26} /> : <Plus size={26} />}</span>
      <h3>{unavailable ? 'Applications unavailable' : hasFilters ? 'No matching applications' : 'Your journey starts here'}</h3>
      <p>{unavailable ? 'Reconnect to the server and retry.' : hasFilters ? 'Try a different company, role or filter.' : 'Add your first internship or placement opportunity to start tracking it.'}</p>
      {!unavailable && <button type="button" className="button button-primary" onClick={hasFilters ? reset : onAdd}>{hasFilters ? 'Clear filters' : 'Add your first application'}</button>}
    </div>}
    <div className="table-footer">Showing {applications.length} of {total} application{total === 1 ? '' : 's'}</div>
  </section>;
}
