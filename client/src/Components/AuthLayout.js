import { FaCheck } from 'react-icons/fa';

// Blue panel on the left and the form card on the right (screens S-01 and S-02)
function AuthLayout({ heading, points, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <div className="brand brand-light">
          <span className="brand-mark">V</span> VenueGo
        </div>
        <div>
          <h1 className="auth-heading">{heading}</h1>
          {points.map((point) => (
            <p key={point} className="mb-2">
              <FaCheck className="me-2" /> {point}
            </p>
          ))}
        </div>
        <small className="auth-foot">University of Technology and Applied Sciences – Muscat</small>
      </aside>
      <main className="auth-main">
        <div className="vg-card auth-card">{children}</div>
      </main>
    </div>
  );
}

export default AuthLayout;
