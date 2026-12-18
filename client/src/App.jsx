import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowUpRight, BriefcaseBusiness, CalendarDays, CheckCircle2, LayoutDashboard, LineChart, Plus, RefreshCw, X } from 'lucide-react';
import { api } from './lib/api.js';
import { filterApplications, getStats, getUpcoming } from './lib/applications.js';
import { Deadlines, Pipeline, StatsCards } from './components/Dashboard.jsx';
import ApplicationTable from './components/ApplicationTable.jsx';
import { ApplicationDialog, DeleteDialog } from './components/Dialogs.jsx';

const DEFAULT_FILTERS = { q: '', status: '', priority: '', sort: 'newest' };

function Sidebar() {
  return <aside className="sidebar">
    <a className="brand" href="#overview"><span className="brand-mark"><LineChart size={25} strokeWidth={2.5} /></span><span>Placement<span>Pulse</span><small>CAREER TRACKER</small></span></a>
    <nav aria-label="Main navigation">
      <span className="nav-label">WORKSPACE</span>
      <a className="nav-link" href="#overview" aria-label="Overview"><LayoutDashboard size={19} /> Overview</a>
      <a className="nav-link" href="#applications" aria-label="Applications"><BriefcaseBusiness size={19} /> Applications</a>
      <a className="nav-link" href="#deadlines" aria-label="Deadlines"><CalendarDays size={19} /> Deadlines</a>
    </nav>
    <div className="sidebar-bottom">
      
      <div className="workspace"><span className="user-avatar">PP</span><span><strong>My workspace</strong><small>Personal tracker</small></span></div>
    </div>
  </aside>;
}

export default function App() {
  const [applications, setApplications] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [load, setLoad] = useState({ loading: true, error: '' });
  const [retryKey, setRetryKey] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoad({ loading: true, error: '' });
    api.list(controller.signal).then(records => {
      setApplications(records);
      setLoad({ loading: false, error: '' });
    }).catch(error => {
      if (error.name !== 'AbortError') setLoad({ loading: false, error: error.message });
    });
    return () => controller.abort();
  }, [retryKey]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  const stats = useMemo(() => getStats(applications), [applications]);
  const upcoming = useMemo(() => getUpcoming(applications), [applications]);
  const visible = useMemo(() => filterApplications(applications, filters), [applications, filters]);
  const add = () => setDialog({ type: 'application', application: null });
  const edit = application => setDialog({ type: 'application', application });
  const selectStatus = status => {
    setFilters(old => ({ ...old, status }));
    document.getElementById('applications')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  async function save(form, id) {
    const record = id ? await api.update(id, form) : await api.create(form);
    setApplications(old => id ? old.map(app => app.id === id ? record : app) : [record, ...old]);
    if (!id) setFilters(DEFAULT_FILTERS);
    setDialog(null);
    setNotice(id ? 'Application updated successfully.' : 'Application added successfully.');
  }
  async function remove(id) {
    await api.remove(id);
    setApplications(old => old.filter(app => app.id !== id));
    setDialog(null);
    setNotice('Application deleted.');
  }
  const currentDate = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  return <div className="app-shell">
    <Sidebar />
    <main className="main-content" id="overview">
      <header className="topbar"><div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>Overview</strong></div><span className="date-chip"><CalendarDays size={16} />{currentDate}</span></header>
      <div className="content-wrap">
        <section className="page-heading">
          <div><h1>Application overview</h1><p>Stay organized, meet your deadlines, and land your next opportunity.</p></div>
          <button className="button button-primary heading-action" onClick={add} disabled={load.loading || Boolean(load.error)}><Plus size={20} /> New application</button>
        </section>
        {load.error && <div className="error-banner connection-error" role="alert"><AlertCircle size={21} /><div><strong>Could not load applications</strong><p>{load.error}</p></div><button className="button button-secondary button-sm" type="button" onClick={() => setRetryKey(old => old + 1)}><RefreshCw size={16} /> Retry</button></div>}
        {load.loading ? <div className="loading-state" role="status"><span className="spinner" /> Loading your applications…</div> : <>
          <StatsCards stats={stats} />
          <div className="overview-grid"><Pipeline stats={stats} selectedStatus={filters.status} onSelectStatus={selectStatus} /><Deadlines deadlines={upcoming} onEdit={edit} /></div>
          <ApplicationTable applications={visible} total={applications.length} filters={filters} setFilters={setFilters} onAdd={add} onEdit={edit} onDelete={application => setDialog({ type: 'delete', application })} unavailable={Boolean(load.error)}/>
        </>}
        <footer className="page-footer"><span>PlacementPulse · Personal application tracker</span><a href="#overview">Back to top <ArrowUpRight size={14} /></a></footer>
      </div>
    </main>
    {dialog?.type === 'application' && <ApplicationDialog application={dialog.application} onClose={() => setDialog(null)} onSave={save} />}
    {dialog?.type === 'delete' && <DeleteDialog application={dialog.application} onClose={() => setDialog(null)} onConfirm={remove} />}
    {notice && <div className="toast" role="status"><CheckCircle2 size={20} /><span>{notice}</span><button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={17} /></button></div>}
  </div>;
}
