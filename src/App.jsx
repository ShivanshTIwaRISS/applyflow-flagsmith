import { useState } from 'react';
import { useExperiment, useFlagsmith } from '@flagsmith/flagsmith/react';
import Dashboard from './components/Dashboard';
import Navbar from './components/Navbar';
import SignupConfirmation from './components/SignupConfirmation';
import SignupForm from './components/SignupForm';
import { SAMPLE_APPLICATIONS } from './data/sampleApplications';
import {
  clearDemoState,
  loadApplications,
  loadFollowUpState,
  loadUser,
  loadView,
  saveApplications,
  saveFollowUpState,
  saveUser,
  saveView,
} from './utils/storage';
import './App.css';

function LandingSection({ onSignup }) {
  // useExperiment evaluates 'signup_form_variant' and records the exposure
  // for the current Flagsmith identity (visitorId).
  const experimentFlag = useExperiment('signup_form_variant');
  const signupVariant =
    experimentFlag?.value === 'detailed_signup' ? 'detailed_signup' : 'quick_signup';

  return (
    <section className="landing-grid">
      <div className="hero-column">
        <span className="eyebrow">Built for Internship Season</span>
        <h1 className="hero-title">
          Land your next internship without spreadsheet chaos.
        </h1>
        <p className="hero-subtitle">
          ApplyFlow gives students and new grads one calm workspace to organize
          applications, track interview stages, and stay focused on what&apos;s next.
        </p>

        <ul className="feature-list">
          <li>
            <span className="feature-dot" aria-hidden="true" />
            <div>
              <strong>Visual stage tracking</strong>
              <p>Move applications from Saved to Applied, Interviewing, and Offer.</p>
            </div>
          </li>
          <li>
            <span className="feature-dot" aria-hidden="true" />
            <div>
              <strong>Role-focused workspace</strong>
              <p>Keep target roles, dates, and interview notes side by side.</p>
            </div>
          </li>
          <li>
            <span className="feature-dot" aria-hidden="true" />
            <div>
              <strong>Instant demo persistence</strong>
              <p>Your profile and application updates stay saved in your browser.</p>
            </div>
          </li>
        </ul>
      </div>

      <div className="form-column">
        <SignupForm variant={signupVariant} onSignup={onSignup} />
      </div>
    </section>
  );
}

export default function App({ visitorId }) {
  const flagsmith = useFlagsmith();

  const [user, setUser] = useState(() => loadUser());
  const [applications, setApplications] = useState(() =>
    loadApplications(SAMPLE_APPLICATIONS)
  );
  const [followUpState, setFollowUpState] = useState(() => loadFollowUpState());
  const [view, setView] = useState(() => {
    const savedUser = loadUser();
    if (!savedUser) return 'landing';
    const savedView = loadView();
    return savedView === 'landing' ? 'dashboard' : savedView;
  });

  /**
   * Executes only after successful form validation and submission.
   * Tracks `signup_completed` using the same Flagsmith identity (`visitorId`)
   * that recorded the experiment exposure on render.
   */
  function handleSignup(userData) {
    flagsmith.trackEvent('signup_completed', {
      variant: userData.variant,
      identity: visitorId,
    });
    flagsmith.flushEvents();

    const storedUser = { ...userData, visitorId };
    setUser(storedUser);
    saveUser(storedUser);

    const initialApps = loadApplications(SAMPLE_APPLICATIONS);
    setApplications(initialApps);
    saveApplications(initialApps);

    setView('confirmation');
    saveView('confirmation');
  }

  function handleContinueToDashboard() {
    setView('dashboard');
    saveView('dashboard');
  }

  function handleUpdateStatus(appId, nextStatus) {
    const nowIso = new Date().toISOString();
    setApplications((prev) => {
      const updated = prev.map((app) =>
        app.id === appId
          ? { ...app, status: nextStatus, lastUpdatedAt: nowIso }
          : app
      );
      saveApplications(updated);
      return updated;
    });
  }

  function handleAddApplication(newApp) {
    setApplications((prev) => {
      const updated = [newApp, ...prev];
      saveApplications(updated);
      return updated;
    });
  }

  function handleCompleteFollowUp(item) {
    const completedAt = new Date().toISOString();
    setFollowUpState((prev) => {
      if (prev.completed?.[item.actionKey]) {
        return prev;
      }
      const nextSnoozed = { ...prev.snoozed };
      delete nextSnoozed[item.actionKey];

      const nextState = {
        completed: {
          ...prev.completed,
          [item.actionKey]: {
            completedAt,
            company: item.company,
            action: item.suggestedAction,
          },
        },
        snoozed: nextSnoozed,
      };
      saveFollowUpState(nextState);
      return nextState;
    });
  }

  function handleSnoozeFollowUp(item) {
    const snoozedUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    setFollowUpState((prev) => {
      const nextState = {
        ...prev,
        snoozed: {
          ...prev.snoozed,
          [item.actionKey]: snoozedUntil,
        },
      };
      saveFollowUpState(nextState);
      return nextState;
    });
  }

  function handleResetDemo() {
    clearDemoState();
    setUser(null);
    setApplications(SAMPLE_APPLICATIONS);
    setFollowUpState({ completed: {}, snoozed: {} });
    setView('landing');
  }

  return (
    <div className="app-shell">
      <Navbar user={user} onReset={handleResetDemo} />

      <main className="container main-content">
        {view === 'landing' && <LandingSection onSignup={handleSignup} />}

        {view === 'confirmation' && user && (
          <SignupConfirmation user={user} onContinue={handleContinueToDashboard} />
        )}

        {view === 'dashboard' && user && (
          <Dashboard
            user={user}
            visitorId={visitorId}
            applications={applications}
            followUpState={followUpState}
            onUpdateStatus={handleUpdateStatus}
            onAddApplication={handleAddApplication}
            onCompleteFollowUp={handleCompleteFollowUp}
            onSnoozeFollowUp={handleSnoozeFollowUp}
          />
        )}
      </main>
    </div>
  );
}
