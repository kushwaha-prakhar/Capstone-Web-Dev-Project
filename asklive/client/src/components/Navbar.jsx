import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ leavesPaused, onToggleLeaves }) {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link className="brand" to="/dashboard">
        <span className="brand-mark" aria-hidden="true">A</span>
        <span>AskLive</span>
      </Link>
      {user && (
        <div className="nav-actions">
          <span>{user.name} ({user.role})</span>
          {user.role === "admin" && <Link to="/admin">Admin</Link>}
          <button type="button" className="leaves-toggle" onClick={onToggleLeaves}>
            {leavesPaused ? "Play leaves" : "Pause leaves"}
          </button>
          <button type="button" onClick={logout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
