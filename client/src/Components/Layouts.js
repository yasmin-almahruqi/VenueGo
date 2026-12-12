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

// Top bar of the Customer pages (like Nav/Customer in Figma)
export function CustomerLayout({ children }) {
  const user = useSelector((state) => state.users.user);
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
          <span className="small">{user?.name}</span>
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
