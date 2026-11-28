import { buildFollowUpItems, formatDateTime } from '../utils/followUpRadar';

export default function FollowUpRadar({
  applications,
  followUpState,
  onComplete,
  onSnooze,
}) {
  const { activeItems, snoozedCount } = buildFollowUpItems(
    applications,
    followUpState
  );
  const pendingCount = activeItems.filter((item) => !item.completedAt).length;

  return (
    <section className="radar-section" aria-labelledby="radar-heading">
      <div className="radar-header">
        <div>
          <div className="radar-title-row">
            <h2 id="radar-heading">Follow-up Radar</h2>
            <span className="radar-count-pill">
              {pendingCount} {pendingCount === 1 ? 'action due' : 'actions due'}
            </span>
            {snoozedCount > 0 && (
              <span className="radar-snoozed-pill">
                {snoozedCount} snoozed (24h)
              </span>
            )}
          </div>
          <p className="radar-subtitle">
            Surfaces interviews within 48 hours and applications with no update for 7+ days.
          </p>
        </div>
      </div>

      {activeItems.length === 0 ? (
        <div className="radar-empty">
          <strong>All caught up</strong>
          <p>
            No applications currently have an interview within 48 hours or 7+ days without
            an update.
            {snoozedCount > 0
              ? ` (${snoozedCount} snoozed item${snoozedCount === 1 ? '' : 's'} will return after 24 hours.)`
              : ''}
          </p>
        </div>
      ) : (
        <div className="radar-list">
          {activeItems.map((item) => {
            const isCompleted = Boolean(item.completedAt);

            return (
              <article
                key={item.actionKey}
                className={`radar-item ${
                  isCompleted ? 'radar-item-completed' : `radar-item-${item.urgency}`
                }`}
              >
                <div className="radar-item-main">
                  <div className="radar-item-top">
                    <div className="radar-company-group">
                      <strong>{item.company}</strong>
                      <span className="radar-role">{item.role}</span>
                    </div>
                    <span
                      className={`radar-reason-badge ${
                        item.urgency === 'urgent' ? 'badge-urgent' : 'badge-attention'
                      }`}
                    >
                      {item.reason}
                    </span>
                  </div>

                  <p className="radar-action-text">{item.suggestedAction}</p>

                  <div className="radar-item-meta">
                    <span>{item.dateContext}</span>
                    <span>Stage: {item.status}</span>
                  </div>
                </div>

                <div className="radar-item-actions">
                  {isCompleted ? (
                    <div className="radar-completed-box">
                      <span className="radar-completed-badge">Completed</span>
                      <span className="radar-completed-time">
                        {formatDateTime(item.completedAt)}
                      </span>
                      <span className="radar-disclaimer">
                        Logged locally (no email sent)
                      </span>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onComplete(item)}
                      >
                        Mark Action Complete
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onSnooze(item)}
                      >
                        Snooze 1 Day
                      </button>
                      <span className="radar-disclaimer">
                        Logs completion in your tracker; does not send an email.
                      </span>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
