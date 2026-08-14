import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <strong>ועד בית</strong>
        <button
          className="navbar-toggle"
          onClick={() => setOpen((o) => !o)}
          aria-label="תפריט"
        >
          ☰
        </button>
        <div className={`navbar-links${open ? " open" : ""}`} onClick={() => setOpen(false)}>
          <NavLink to="/announcements">הודעות</NavLink>
          {isAuthenticated && !user.must_change_password && (
            <>
              <NavLink to="/">בית</NavLink>
              <NavLink to="/budget">תקציב</NavLink>
              <NavLink to="/meetings">סיכומי אסיפות</NavLink>
              <NavLink to="/documents">מסמכים</NavLink>
              <NavLink to="/contact">צור קשר</NavLink>
              {isAdmin && <NavLink to="/admin/users">ניהול משתמשים</NavLink>}
            </>
          )}
        </div>
        <div className="spacer" />
        {isAuthenticated ? (
          <div className="row">
            <span className="text-muted">{user.full_name}</span>
            <button className="btn secondary small" onClick={handleLogout}>
              התנתקות
            </button>
          </div>
        ) : (
          <NavLink to="/login" className="btn small">
            כניסה
          </NavLink>
        )}
      </div>
    </nav>
  );
}
