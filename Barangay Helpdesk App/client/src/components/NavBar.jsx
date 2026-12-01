export default function NavBar({ current }) {
  return (
    <header className="site-header">
      <nav className="nav-wrap" aria-label="Primary navigation">
        <div className="brand-group">
          <span className="brand-logo" aria-hidden="true">BH</span>
          <a href="#/complaints" className="brand">Barangay Helpdesk</a>
        </div>
        <div className="nav-links">
          <a href="#/complaints" className={current === "list" ? "active" : undefined} aria-current={current === "list" ? "page" : undefined}>COMPLAINTS</a>
          <a href="#/complaints/new" className={current === "new" ? "active" : undefined} aria-current={current === "new" ? "page" : undefined}>+ FILE COMPLAINT</a>
        </div>
        <div className="user-controls">
          <span className="user-badge">Barangay Staff</span>
        </div>
      </nav>
    </header>
  );
}
