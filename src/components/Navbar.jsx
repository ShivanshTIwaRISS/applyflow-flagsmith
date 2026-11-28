export default function Navbar({ user, onReset }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="4" width="18" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
              <path d="M8 10h8M8 14h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="brand-name">ApplyFlow</span>
          <span className="brand-tag">Internships</span>
        </div>

        <div className="navbar-actions">
          {user ? (
            <>
              <span className="user-pill" title={user.email}>
                {user.name}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onReset}
              >
                Reset Demo
              </button>
            </>
          ) : (
            <span className="nav-note">Summer &amp; Fall Internship Tracker</span>
          )}
        </div>
      </div>
    </header>
  );
}
