import { useEffect, useState } from 'react';
import { Button } from 'reactstrap';
import { FaSignOutAlt } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../Features/UserSlice';

function LogoutButton() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };
  return (
    <Button color="link" className="text-danger p-0 text-decoration-none" onClick={handleLogout}>
      <FaSignOutAlt className="me-1" /> Log out
    </Button>
  );
}

// First letters of the first two names, e.g. "Sara Hamed" -> "SH"
export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

// Dark mode button: the choice is saved in the browser
function DarkModeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <button type="button" className="theme-toggle" aria-pressed={dark} onClick={() => setDark(!dark)}>
      <span className="theme-dot" /> {dark ? 'Light mode' : 'Dark mode'}
    </button>
  );
}

// Top bar of the Customer pages (like Nav/Customer in Figma)
export function CustomerLayout({ children }) {
  const user = useSelector((state) => state.users.user);
  const firstName = user?.name?.trim().split(/\s+/)[0];
  return (
    <div className="min-vh-100">
      <header className="top-nav">
        <div className="brand">
          <span className="brand-mark">V</span> VenueGo
        </div>
        <nav className="top-links">
          <span className="active">Venues</span>
          <span>My Bookings</span>
        </nav>
        <div className="d-flex align-items-center gap-3">
          <DarkModeToggle />
          <span className="avatar" aria-hidden="true">{initials(user?.name)}</span>
          <span className="user-name">{firstName}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="page">{children}</main>
    </div>
  );
}

// Side bar of the Venue Owner and Admin pages (like Sidebar/Owner and Sidebar/Admin in Figma)
export function SidebarLayout({ links, children }) {
  const user = useSelector((state) => state.users.user);
  return (
    <div className="d-flex min-vh-100">
      <aside className="sidebar">
        <div>
          <div className="brand mb-4">
            <span className="brand-mark">V</span> VenueGo
          </div>
          {links.map((link, i) => (
            <div key={link} className={`side-link ${i === 0 ? 'active' : ''}`}>
              {link}
            </div>
          ))}
        </div>
        <div>
          <div className="small text-muted mb-2">{user?.name}</div>
          <LogoutButton />
        </div>
      </aside>
      <main className="page flex-grow-1">{children}</main>
    </div>
  );
}