import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// The first page of each role after login (FR-02)
export function homeFor(role) {
  if (role === 'owner') return '/owner';
  if (role === 'admin') return '/admin';
  return '/venues';
}

// A-M1F4: opens the page only for logged-in users with an allowed role.
// A user with another role is sent back to his or her own first page.
function ProtectedRoute({ roles, children }) {
  const { user, isChecked } = useSelector((state) => state.users);

  if (!isChecked) return <p className="p-4 text-muted">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}

// Register and Login are only for visitors: a logged-in user goes to his or her own page
export function GuestOnly({ children }) {
  const { user, isChecked } = useSelector((state) => state.users);

  if (!isChecked) return null;
  if (user) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}

export default ProtectedRoute;
