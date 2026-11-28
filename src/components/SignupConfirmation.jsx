export default function SignupConfirmation({ user, onContinue }) {
  return (
    <section className="confirmation-wrapper">
      <div className="confirmation-card">
        <div className="confirmation-icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1>Welcome to ApplyFlow, {user.name}!</h1>
        <p className="confirmation-subtitle">
          Your internship workspace is ready. We&apos;ve preloaded a few sample applications
          so you can explore the tracker right away.
        </p>

        <div className="confirmation-summary">
          <div className="summary-item">
            <span className="summary-label">Email</span>
            <span className="summary-value">{user.email}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Preferred Role</span>
            <span className="summary-value">{user.preferredRole}</span>
          </div>

          {user.college && (
            <div className="summary-item">
              <span className="summary-label">College</span>
              <span className="summary-value">{user.college}</span>
            </div>
          )}

          {user.graduationYear && (
            <div className="summary-item">
              <span className="summary-label">Graduation Year</span>
              <span className="summary-value">Class of {user.graduationYear}</span>
            </div>
          )}

          {user.skills && user.skills.length > 0 && (
            <div className="summary-item summary-item-full">
              <span className="summary-label">Skills</span>
              <div className="skill-chips">
                {user.skills.map((skill) => (
                  <span key={skill} className="skill-chip">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <button type="button" className="btn btn-primary btn-block" onClick={onContinue}>
          Open Internship Tracker
        </button>
      </div>
    </section>
  );
}
