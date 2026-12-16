export default function Navbar({ user, activeTab, setActiveTab, sessionCount, onLogout }) {
  const canRegisterVehicle =
    user.role === 'Attendant' || user.role === 'Manager' || user.role === 'Owner';

  const navigateToSlots = () => {
    setActiveTab('slots');
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => {
        document.getElementById('parking-slots')?.scrollIntoView?.({
          behavior: 'smooth',
          block: 'start',
        });
      });
    }
  };

  return (
    <>
      <header className="header">
        <div className="brand">
          <span className="brand-badge">P</span>
          <div>
            <div>ParkFlow</div>
            <div style={{ fontSize: 12, fontWeight: 400, color: '#94a3b8' }}>
              {user.name} • {user.role} • Lot A
            </div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary Navigation">
          <button
            className={`nav-btn nav-primary ${activeTab === 'dashboard' || activeTab === 'slots' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard &amp; Slots
          </button>

          {canRegisterVehicle && (
            <button
              className={`nav-btn nav-primary ${activeTab === 'entry' ? 'active' : ''}`}
              onClick={() => setActiveTab('entry')}
            >
              + Vehicle Entry
            </button>
          )}

          <button
            className={`nav-btn nav-primary ${activeTab === 'sessions' ? 'active' : ''}`}
            onClick={() => setActiveTab('sessions')}
          >
            Active Sessions ({sessionCount})
          </button>

          {(user.role === 'Manager' || user.role === 'Owner' || user.role === 'Cashier') && (
            <button
              className={`nav-btn nav-utility ${activeTab === 'reports' ? 'active' : ''}`}
              onClick={() => setActiveTab('reports')}
            >
              Reports
            </button>
          )}

          <button className="nav-btn nav-utility" onClick={onLogout}>
            Logout
          </button>
        </nav>
      </header>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <button
          className={`mobile-nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          aria-current={activeTab === 'dashboard' ? 'page' : undefined}
          onClick={() => setActiveTab('dashboard')}
        >
          Home
        </button>
        <button
          className={`mobile-nav-btn ${activeTab === 'slots' ? 'active' : ''}`}
          aria-current={activeTab === 'slots' ? 'page' : undefined}
          onClick={navigateToSlots}
        >
          Slots
        </button>
        <button
          className={`mobile-nav-btn ${activeTab === 'entry' ? 'active' : ''}`}
          aria-current={activeTab === 'entry' ? 'page' : undefined}
          disabled={!canRegisterVehicle}
          onClick={() => setActiveTab('entry')}
        >
          + Entry
        </button>
        <button
          className={`mobile-nav-btn ${activeTab === 'sessions' ? 'active' : ''}`}
          aria-current={activeTab === 'sessions' ? 'page' : undefined}
          onClick={() => setActiveTab('sessions')}
        >
          Sessions <span className="mobile-session-count">{sessionCount}</span>
        </button>
      </nav>
    </>
  );
}
