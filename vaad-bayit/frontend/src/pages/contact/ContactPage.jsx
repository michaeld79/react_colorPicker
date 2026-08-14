import { useState } from "react";
import { Link } from "react-router-dom";
import { sendContactMessage } from "../../api/contact";
import { useAuth } from "../../context/AuthContext";

export default function ContactPage() {
  const { isAdmin } = useAuth();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await sendContactMessage({ subject, body });
      setSubject("");
      setBody("");
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בשליחת ההודעה");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stack">
      <div className="row">
        <h1 className="page-title">צור קשר עם הוועד</h1>
        <div className="spacer" />
        {isAdmin && (
          <Link className="btn secondary" to="/contact/admin">
            תיבת הודעות
          </Link>
        )}
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        {sent && <p style={{ color: "var(--color-success)" }}>ההודעה נשלחה לוועד הבית</p>}
        <form onSubmit={handleSubmit} className="stack">
          <div className="field">
            <label htmlFor="subject">נושא (אופציונלי)</label>
            <input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="body">תוכן ההודעה</label>
            <textarea id="body" rows={5} value={body} onChange={(e) => setBody(e.target.value)} required />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "שולח..." : "שליחה"}
          </button>
        </form>
      </div>
    </div>
  );
}
