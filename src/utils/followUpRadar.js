const DAY_MS = 24 * 60 * 60 * 1000;
const STALE_DAYS_THRESHOLD = 7;
const INTERVIEW_WINDOW_HOURS = 48;

export function formatShortDate(isoOrDate) {
  if (!isoOrDate) return 'Unknown date';
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return String(isoOrDate);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getStaleActionText(status) {
  switch (status) {
    case 'Saved':
      return 'Finalize your application materials and submit or archive this role.';
    case 'Interviewing':
      return 'Send a brief status check-in or thank-you note to your recruiting coordinator.';
    case 'Applied':
    default:
      return 'Send a polite check-in message to the recruiter or hiring contact.';
  }
}

/**
 * Derives contextual follow-up items from saved applications.
 * Returns { activeItems, snoozedCount }.
 */
export function buildFollowUpItems(
  applications,
  followUpState = { completed: {}, snoozed: {} },
  now = Date.now()
) {
  const items = [];
  let snoozedCount = 0;

  for (const app of applications) {
    const interviewMs = app.interviewAt ? new Date(app.interviewAt).getTime() : NaN;
    const hoursUntilInterview = Number.isNaN(interviewMs)
      ? Infinity
      : (interviewMs - now) / (60 * 60 * 1000);

    const lastUpdatedSource = app.lastUpdatedAt || app.appliedDate;
    const lastUpdatedMs = lastUpdatedSource ? new Date(lastUpdatedSource).getTime() : NaN;
    const daysSinceUpdate = Number.isNaN(lastUpdatedMs)
      ? 0
      : Math.floor((now - lastUpdatedMs) / DAY_MS);

    let candidate = null;

    if (
      app.status === 'Interviewing' &&
      hoursUntilInterview >= 0 &&
      hoursUntilInterview <= INTERVIEW_WINDOW_HOURS
    ) {
      const hoursRounded = Math.max(1, Math.round(hoursUntilInterview));
      candidate = {
        actionKey: `${app.id}:interview_prep`,
        appId: app.id,
        company: app.company,
        role: app.role,
        status: app.status,
        urgency: 'urgent',
        reason: `Interview in ~${hoursRounded}h`,
        dateContext: `Scheduled ${formatDateTime(app.interviewAt)}`,
        suggestedAction:
          'Review your role notes, prepare two thoughtful questions, and verify your interview link.',
      };
    } else if (app.status !== 'Offer' && daysSinceUpdate >= STALE_DAYS_THRESHOLD) {
      candidate = {
        actionKey: `${app.id}:stale_followup`,
        appId: app.id,
        company: app.company,
        role: app.role,
        status: app.status,
        urgency: 'attention',
        reason: `No update for ${daysSinceUpdate} days`,
        dateContext: `Last updated ${formatShortDate(lastUpdatedSource)}`,
        suggestedAction: getStaleActionText(app.status),
      };
    }

    if (!candidate) continue;

    const completedRecord = followUpState.completed?.[candidate.actionKey];
    const snoozedUntil = followUpState.snoozed?.[candidate.actionKey];
    const isSnoozed =
      !completedRecord &&
      snoozedUntil &&
      new Date(snoozedUntil).getTime() > now;

    if (isSnoozed) {
      snoozedCount += 1;
      continue;
    }

    items.push({
      ...candidate,
      completedAt: completedRecord?.completedAt || null,
    });
  }

  items.sort((a, b) => {
    if (Boolean(a.completedAt) !== Boolean(b.completedAt)) {
      return a.completedAt ? 1 : -1;
    }
    if (a.urgency !== b.urgency) {
      return a.urgency === 'urgent' ? -1 : 1;
    }
    return 0;
  });

  return { activeItems: items, snoozedCount };
}
