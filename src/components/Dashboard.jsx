import { useState } from 'react';
import { APPLICATION_STATUSES } from '../data/sampleApplications';

const STATUS_CLASS = {
  Saved: 'status-saved',
  Applied: 'status-applied',
  Interviewing: 'status-interviewing',
  Offer: 'status-offer',
};

export default function Dashboard({
  user,
  applications,
  onUpdateStatus,
  onAddApplication,
}) {
  const [filter, setFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newApp, setNewApp] = useState({
    company: '',
    role: user.preferredRole || '',
    location: 'Remote',
    status: 'Applied',
    notes: '',
  });
  const [formError, setFormError] = useState('');

  const filteredApplications =
    filter === 'All'
      ? applications
      : applications.filter((app) => app.status === filter);

  const counts = APPLICATION_STATUSES.reduce((acc, status) => {
    acc[status] = applications.filter((app) => app.status === status).length;
    return acc;
  }, {});

  function handleCreate(event) {
    event.preventDefault();
    if (!newApp.company.trim() || !newApp.role.trim()) {
      setFormError('Company and role are required.');
      return;
    }

    onAddApplication({
      id: `app-${Date.now()}`,
      company: newApp.company.trim(),
      role: newApp.role.trim(),
      location: newApp.location.trim() || 'Remote',
      status: newApp.status,
      appliedDate: new Date().toISOString().slice(0, 10),
      notes: newApp.notes.trim(),
    });

    setNewApp({
      company: '',
      role: user.preferredRole || '',
      location: 'Remote',
      status: 'Applied',
      notes: '',
    });
    setFormError('');
    setShowAddForm(false);
  }

  return (
    <section className="dashboard">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow">Internship Tracker</span>
          <h1>{user.name}&apos;s Applications</h1>
          <p className="dashboard-meta">
            Targeting <strong>{user.preferredRole}</strong>
            {user.college ? ` · ${user.college}` : ''}
            {user.graduationYear ? ` · Class of ${user.graduationYear}` : ''}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowAddForm((prev) => !prev)}
        >
          {showAddForm ? 'Cancel' : '+ Add Application'}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Tracked</span>
          <strong className="stat-value">{applications.length}</strong>
        </div>
        {APPLICATION_STATUSES.map((status) => (
          <div key={status} className="stat-card">
            <span className="stat-label">{status}</span>
            <strong className="stat-value">{counts[status]}</strong>
          </div>
        ))}
      </div>

      {showAddForm && (
        <form className="add-app-card" onSubmit={handleCreate}>
          <h3>Add Internship Application</h3>
          {formError && <p className="field-error">{formError}</p>}
          <div className="add-app-grid">
            <div className="form-field">
              <label htmlFor="new-company">Company</label>
              <input
                id="new-company"
                type="text"
                placeholder="Notion"
                value={newApp.company}
                onChange={(e) => setNewApp({ ...newApp, company: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="new-role">Role</label>
              <input
                id="new-role"
                type="text"
                placeholder="Software Engineering Intern"
                value={newApp.role}
                onChange={(e) => setNewApp({ ...newApp, role: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="new-location">Location</label>
              <input
                id="new-location"
                type="text"
                placeholder="San Francisco, CA"
                value={newApp.location}
                onChange={(e) => setNewApp({ ...newApp, location: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="new-status">Status</label>
              <select
                id="new-status"
                value={newApp.status}
                onChange={(e) => setNewApp({ ...newApp, status: e.target.value })}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="new-notes">Notes (optional)</label>
            <input
              id="new-notes"
              type="text"
              placeholder="Referral submitted, OA due Friday"
              value={newApp.notes}
              onChange={(e) => setNewApp({ ...newApp, notes: e.target.value })}
            />
          </div>
          <div className="add-app-actions">
            <button type="submit" className="btn btn-primary">
              Save Application
            </button>
          </div>
        </form>
      )}

      <div className="filter-bar" role="tablist" aria-label="Filter applications by status">
        {['All', ...APPLICATION_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            role="tab"
            aria-selected={filter === status}
            className={`filter-tab ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {filteredApplications.length === 0 ? (
        <div className="empty-state">
          <p>No applications in the &ldquo;{filter}&rdquo; stage yet.</p>
        </div>
      ) : (
        <div className="applications-grid">
          {filteredApplications.map((app) => (
            <article key={app.id} className="app-card">
              <div className="app-card-top">
                <div>
                  <h3 className="app-company">{app.company}</h3>
                  <p className="app-role">{app.role}</p>
                </div>
                <span className={`status-badge ${STATUS_CLASS[app.status] || ''}`}>
                  {app.status}
                </span>
              </div>

              <div className="app-meta">
                <span>{app.location}</span>
                <span>Updated {app.appliedDate}</span>
              </div>

              {app.notes && <p className="app-notes">{app.notes}</p>}

              <div className="app-card-footer">
                <label htmlFor={`status-${app.id}`} className="sr-only">
                  Update status for {app.company}
                </label>
                <select
                  id={`status-${app.id}`}
                  className="status-select"
                  value={app.status}
                  onChange={(e) => onUpdateStatus(app.id, e.target.value)}
                >
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      Stage: {status}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
