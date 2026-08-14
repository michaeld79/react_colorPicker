import { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as authApi from "../api/auth";
import { useAuth } from "../context/AuthContext";

export default function ChangePassword() {
  const { user, completePasswordChange } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 6) {
      setError("הסיסמה חייבת להכיל לפחות 6 תווים");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("הסיסמאות אינן תואמות");
      return;
    }

    setSubmitting(true);
    try {
      const updatedUser = await authApi.changePassword(newPassword, confirmPassword);
      completePasswordChange(updatedUser);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בשינוי הסיסמה");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 420, margin: "48px auto" }}>
      <h1 className="page-title">יש להחליף סיסמה</h1>
      <p className="text-muted">
        זו הכניסה הראשונה שלך (או שהסיסמה אופסה על ידי הוועד). יש לבחור סיסמה חדשה כדי להמשיך.
      </p>
      <form onSubmit={handleSubmit} className="stack">
        <div className="field">
          <label htmlFor="email">אימייל</label>
          <input id="email" type="email" value={user?.email || ""} readOnly disabled />
        </div>
        <div className="field">
          <label htmlFor="new-password">סיסמה חדשה</label>
          <input
            id="new-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="confirm-password">אימות סיסמה</label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
        {error && <p className="error-text">{error}</p>}
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "שומר..." : "שמירת סיסמה"}
        </button>
      </form>
    </div>
  );
}
