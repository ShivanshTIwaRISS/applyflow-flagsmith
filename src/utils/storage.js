const STORAGE_KEYS = {
  USER: 'applyflow_user',
  APPLICATIONS: 'applyflow_applications',
  VIEW: 'applyflow_view',
  VISITOR_ID: 'applyflow_visitor_id',
  FOLLOWUP_STATE: 'applyflow_followup_state',
};

export function getOrCreateVisitorId() {
  try {
    let id = localStorage.getItem(STORAGE_KEYS.VISITOR_ID);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? `visitor_${crypto.randomUUID()}`
          : `visitor_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(STORAGE_KEYS.VISITOR_ID, id);
    }
    return id;
  } catch {
    return `visitor_${Date.now()}`;
  }
}

export function loadUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUser(user) {
  try {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function loadApplications(fallback = []) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.APPLICATIONS);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveApplications(applications) {
  try {
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(applications));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function loadFollowUpState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FOLLOWUP_STATE);
    if (!raw) return { completed: {}, snoozed: {} };
    const parsed = JSON.parse(raw);
    return {
      completed: parsed.completed || {},
      snoozed: parsed.snoozed || {},
    };
  } catch {
    return { completed: {}, snoozed: {} };
  }
}

export function saveFollowUpState(state) {
  try {
    localStorage.setItem(STORAGE_KEYS.FOLLOWUP_STATE, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function loadView() {
  try {
    return localStorage.getItem(STORAGE_KEYS.VIEW) || 'landing';
  } catch {
    return 'landing';
  }
}

export function saveView(view) {
  try {
    localStorage.setItem(STORAGE_KEYS.VIEW, view);
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function clearDemoState() {
  try {
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.APPLICATIONS);
    localStorage.removeItem(STORAGE_KEYS.VIEW);
    localStorage.removeItem(STORAGE_KEYS.FOLLOWUP_STATE);
  } catch {
    // Ignore storage errors
  }
}
