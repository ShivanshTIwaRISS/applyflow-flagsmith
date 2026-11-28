import { useState } from 'react';
import { useExperiment, useFlagsmith } from '@flagsmith/flagsmith/react';
import { APPLICATION_STATUSES } from '../data/sampleApplications';
import { formatShortDate } from '../utils/followUpRadar';
import ExperimentIntelligenceCenter from './ExperimentIntelligenceCenter';
import FollowUpRadar from './FollowUpRadar';

const STATUS_CLASS = {
  Saved: 'status-saved',
  Applied: 'status-applied',
  Interviewing: 'status-interviewing',
  Offer: 'status-offer',
};

export default function Dashboard({
  user,
  visitorId,
  applications,
  followUpState,
  onUpdateStatus,
  onAddApplication,
  onCompleteFollowUp,
  onSnoozeFollowUp,
}) {
  const flagsmith = useFlagsmith();
  // Evaluates 'followup_radar_experiment' and records exposure for `visitorId`
  const experimentFlag = useExperiment('followup_radar_experiment');
  const isExperimentLoading = experimentFlag === null;
  const assignedVariant =
    experimentFlag?.value === 'followup_radar'
      ? 'followup_radar'
      : 'standard_dashboard';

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

  const totalApps = applications.length;

  function handleCreate(event) {
    event.preventDefault();
    if (!newApp.company.trim() || !newApp.role.trim()) {
      setFormError('Company and role are required.');
      return;
    }

    const nowIso = new Date().toISOString();
    onAddApplication({
      id: `app-${Date.now()}`,
      company: newApp.company.trim(),
      role: newApp.role.trim(),
      location: newApp.location.trim() || 'Remote',
      status: newApp.status,
      appliedDate: nowIso.slice(0, 10),
      lastUpdatedAt: nowIso,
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

  function handleCompleteAction(item) {
    // Prevent duplicate conversion firing for the same completed action
    if (followUpState.completed?.[item.actionKey]) {
      return;
    }

    onCompleteFollowUp(item);

    flagsmith.trackEvent('follow_up_action_completed', {
      variant: assignedVariant,
      identity: visitorId,
      actionKey: item.actionKey,
      company: item.company,
      urgency: item.urgency,
    });
    flagsmith.flushEvents();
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
          <strong className="stat-value">{totalApps}</strong>
        </div>
        {APPLICATION_STATUSES.map((status) => (
          <div key={status} className="stat-card">
            <span className="stat-label">{status}</span>
            <strong className="stat-value">{counts[status]}</strong>
          </div>
        ))}
      </div>

      <section className="funnel-card" aria-label="Application Funnel">
        <div className="funnel-header">
          <h2>Application Funnel</h2>
          <span className="funnel-total">
            {totalApps} saved {totalApps === 1 ? 'record' : 'records'}
          </span>
        </div>
        <div className="funnel-stages">
          {APPLICATION_STATUSES.map((status) => {
            const count = counts[status];
            const pct = totalApps > 0 ? Math.round((count / totalApps) * 100) : 0;
            return (
              <div key={status} className="funnel-stage">
                <div className="funnel-stage-top">
                  <span>{status}</span>
                  <strong>
                    {count} ({pct}%)
                  </strong>
                </div>
                <div className="funnel-bar-track" aria-hidden="true">
                  <div
                    className={`funnel-bar-fill ${STATUS_CLASS[status] || ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {isExperimentLoading ? (
        <div className="radar-loading" role="status">
          Checking Flagsmith experiment assignment...
        </div>
      ) : (
        assignedVariant === 'followup_radar' && (
          <FollowUpRadar
            applications={applications}
            followUpState={followUpState}
            onComplete={handleCompleteAction}
            onSnooze={onSnoozeFollowUp}
          />
        )
      )}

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
                <span>
                  Updated {formatShortDate(app.lastUpdatedAt || app.appliedDate)}
                </span>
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

      <ExperimentIntelligenceCenter
        assignedVariant={assignedVariant}
        isLoading={isExperimentLoading}
        visitorId={visitorId}
      />
    </section>
  );
}
