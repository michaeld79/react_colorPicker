import { useEffect, useState } from "react";
import {
  createUser,
  listUsers,
  resetUserPassword,
  toggleBlockUser,
  updateUser,
} from "../../api/users";
import Modal from "../../components/common/Modal";
import Spinner from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";

const emptyForm = { email: "", full_name: "", phone: "", floor: "", apartment_number: "" };

export default function UsersAdmin() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [tempPasswordInfo, setTempPasswordInfo] = useState(null);
  const [copyState, setCopyState] = useState("");

  const load = () => {
    setLoading(true);
    listUsers()
      .then(setUsers)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleFormChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await createUser(form);
      setForm(emptyForm);
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "שגיאה ביצירת המשתמש");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleBlock = async (u) => {
    await toggleBlockUser(u.id, !u.is_active);
    load();
  };

  const handlePromote = async (u) => {
    if (!window.confirm(`לקדם את ${u.full_name} לתפקיד אדמין?`)) return;
    await updateUser(u.id, { role: "admin" });
    load();
  };

  const handleResetPassword = async (u) => {
    const result = await resetUserPassword(u.id);
    setTempPasswordInfo({ user: result.user, password: result.temporary_password });
    load();
  };

  const handleCopy = async () => {
    if (!tempPasswordInfo) return;
    await navigator.clipboard.writeText(tempPasswordInfo.password);
    setCopyState("הועתק ✓");
    setTimeout(() => setCopyState(""), 2000);
  };

  return (
    <div className="stack">
      <h1 className="page-title">ניהול משתמשים</h1>

      <div className="card">
        <h2>הוספת דייר</h2>
        <p className="text-muted">הסיסמה הראשונית עבור דייר חדש היא 12345678. יש למסור אותה לדייר באופן אישי; המערכת אינה מציגה אותה שוב.</p>
        <form onSubmit={handleCreate} className="stack">
          <div className="row">
            <div className="field" style={{ flex: 1, minWidth: 200 }}>
              <label htmlFor="email">אימייל</label>
              <input id="email" type="email" value={form.email} onChange={handleFormChange("email")} required />
            </div>
            <div className="field" style={{ flex: 1, minWidth: 200 }}>
              <label htmlFor="full_name">שם מלא</label>
              <input id="full_name" value={form.full_name} onChange={handleFormChange("full_name")} required />
            </div>
          </div>
          <div className="row">
            <div className="field" style={{ flex: 1, minWidth: 120 }}>
              <label htmlFor="phone">טלפון</label>
              <input id="phone" value={form.phone} onChange={handleFormChange("phone")} />
            </div>
            <div className="field" style={{ flex: 1, minWidth: 100 }}>
              <label htmlFor="floor">קומה</label>
              <input id="floor" value={form.floor} onChange={handleFormChange("floor")} />
            </div>
            <div className="field" style={{ flex: 1, minWidth: 100 }}>
              <label htmlFor="apartment_number">דירה</label>
              <input id="apartment_number" value={form.apartment_number} onChange={handleFormChange("apartment_number")} />
            </div>
          </div>
          {formError && <p className="error-text">{formError}</p>}
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "נרשם..." : "רישום דייר"}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>כל המשתמשים</h2>
        {loading ? (
          <Spinner />
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>שם</th>
                <th>אימייל</th>
                <th>דירה</th>
                <th>תפקיד</th>
                <th>סטטוס</th>
                <th>פעולות</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td data-label="שם">{u.full_name}</td>
                  <td data-label="אימייל">{u.email}</td>
                  <td data-label="דירה">{[u.floor, u.apartment_number].filter(Boolean).join(" / ") || "—"}</td>
                  <td data-label="תפקיד">
                    <span className={`badge${u.role === "admin" ? " admin" : ""}`}>
                      {u.role === "admin" ? "אדמין" : "דייר"}
                    </span>
                  </td>
                  <td data-label="סטטוס">
                    <span className={`badge${!u.is_active ? " blocked" : " success"}`}>
                      {u.is_active ? "פעיל" : "חסום"}
                    </span>
                  </td>
                  <td data-label="פעולות">
                    <div className="row">
                      <button className="btn secondary small" onClick={() => handleResetPassword(u)}>
                        איפוס סיסמה
                      </button>
                      {u.id !== currentUser.id && (
                        <button className="btn secondary small" onClick={() => handleToggleBlock(u)}>
                          {u.is_active ? "חסימה" : "הפשרה"}
                        </button>
                      )}
                      {u.role !== "admin" && (
                        <button className="btn secondary small" onClick={() => handlePromote(u)}>
                          קידום לאדמין
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {tempPasswordInfo && (
        <Modal title="סיסמה זמנית" onClose={() => setTempPasswordInfo(null)}>
          <p>
            הסיסמה הזמנית עבור <strong>{tempPasswordInfo.user.full_name}</strong> ({tempPasswordInfo.user.email}):
          </p>
          <div className="row">
            <code style={{ fontSize: "1.2rem", padding: "4px 8px", background: "var(--color-bg)", borderRadius: 6 }}>
              {tempPasswordInfo.password}
            </code>
            <button className="btn secondary small" onClick={handleCopy}>
              {copyState || "העתק"}
            </button>
          </div>
          <p className="text-muted">יש למסור סיסמה זו לדייר באופן ידני. בכניסה הבאה הוא יידרש להחליף אותה.</p>
          <button className="btn" onClick={() => setTempPasswordInfo(null)}>
            סגירה
          </button>
        </Modal>
      )}
    </div>
  );
}
