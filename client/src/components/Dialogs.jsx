import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Trash2, X } from 'lucide-react';
import { EMPTY_FORM, PRIORITIES, STATUSES } from '../lib/applications.js';

function Dialog({ children, onClose, title, busy, description, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (node && !node.open) node.showModal();
    return () => { if (node?.open) node.close(); };
  }, []);
  return <dialog className={'dialog ' + className} ref={ref} aria-labelledby="dialog-title" aria-describedby="dialog-description"
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-heading">
      <div><h2 id="dialog-title">{title}</h2><p id="dialog-description">{description}</p></div>
      <button type="button" className="icon-button close-button" onClick={onClose} disabled={busy} aria-label="Close dialog"><X size={21} /></button>
    </div>
    {children}
  </dialog>;
}

export function ApplicationDialog({ application, onClose, onSave }) {
  const editing = Boolean(application);
  const [form, setForm] = useState(() => editing ? Object.fromEntries(Object.keys(EMPTY_FORM).map(key => [key, application[key] ?? ''])) : { ...EMPTY_FORM });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const field = key => ({
    value: form[key],
    onChange: event => setForm(old => ({ ...old, [key]: event.target.value })),
    'aria-invalid': Boolean(error?.details?.[key]),
    'aria-describedby': error?.details?.[key] ? 'err-' + key : undefined,
  });
  const fieldError = key => error?.details?.[key] ? <small className="field-error" id={'err-' + key}>{error.details[key]}</small> : null;
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSave(form, application?.id);
    } catch (err) { setError(err); setBusy(false); }
  }
  return <Dialog onClose={onClose} busy={busy} title={editing ? 'Edit application' : 'Add application'}
    description={editing ? 'Update the details and status of this opportunity.' : 'Save an opportunity and track its progress.'}>
    <form onSubmit={submit} className="application-form">
      {error && <div className="error-banner" role="alert"><AlertCircle size={17} /><span>{error.message}</span></div>}
      <div className="form-grid">
        <label>Company name <span className="required">*</span><input {...field('company')} required maxLength={100} placeholder="e.g. Nexa Labs" autoFocus />{fieldError('company')}</label>
        <label>Job role <span className="required">*</span><input {...field('role')} required maxLength={120} placeholder="e.g. Software Developer Intern" />{fieldError('role')}</label>
        <label>Location<input {...field('location')} maxLength={100} placeholder="e.g. Remote, Hyderabad" />{fieldError('location')}</label>
        <label>Status<select aria-label="Status" {...field('status')}>{STATUSES.map(item => <option key={item}>{item}</option>)}</select>{fieldError('status')}</label>
        <label>Priority<select aria-label="Priority" {...field('priority')}>{PRIORITIES.map(item => <option key={item}>{item}</option>)}</select>{fieldError('priority')}</label>
        <label>Application deadline<input type="date" {...field('deadline')} />{fieldError('deadline')}</label>
        <label>Applied on<input type="date" {...field('appliedOn')} />{fieldError('appliedOn')}</label>
        <label>Job link<input type="url" {...field('applicationUrl')} maxLength={500} placeholder="https://..." />{fieldError('applicationUrl')}</label>
        <label className="full-span">Notes<textarea rows={3} {...field('notes')} maxLength={1500} placeholder="Interview notes, requirements, next steps…" />{fieldError('notes')}<small className="char-count">{form.notes.length}/1500</small></label>
      </div>
      <div className="dialog-footer">
        <button type="button" className="button button-secondary" onClick={onClose} disabled={busy}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add application'}</button>
      </div>
    </form>
  </Dialog>;
}

export function DeleteDialog({ application, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function confirm() {
    setBusy(true);
    setError('');
    try { await onConfirm(application.id); } catch (err) { setError(err.message); setBusy(false); }
  }
  return <Dialog title="Delete application?" description="This action cannot be undone." busy={busy} onClose={onClose} className="delete-dialog">
    <div className="delete-body"><span className="delete-warning"><Trash2 size={24} /></span>
      <p>Remove the <strong>{application.role}</strong> application at <strong>{application.company}</strong> from your tracker?</p>
      {error && <div className="error-banner" role="alert">{error}</div>}
    </div>
    <div className="dialog-footer">
      <button type="button" className="button button-secondary" onClick={onClose} disabled={busy}>Cancel</button>
      <button type="button" className="button button-danger" onClick={confirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete application'}</button>
    </div>
  </Dialog>;
}
