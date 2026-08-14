import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createAnnouncement, listAnnouncements, updateAnnouncement } from "../../api/announcements";

export default function AnnouncementFormAdmin() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    listAnnouncements().then((items) => {
      const existing = items.find((a) => String(a.id) === id);
      if (existing) {
        setTitle(existing.title);
        setBody(existing.body);
      }
    });
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateAnnouncement(id, { title, body });
      } else {
        await createAnnouncement({ title, body });
      }
      navigate("/announcements");
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בשמירת ההודעה");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1 className="page-title">{isEdit ? "עריכת הודעה" : "הודעה חדשה"}</h1>
      <form onSubmit={handleSubmit} className="stack">
        <div className="field">
          <label htmlFor="title">כותרת</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="body">תוכן ההודעה</label>
          <textarea id="body" rows={6} value={body} onChange={(e) => setBody(e.target.value)} required />
        </div>
        {error && <p className="error-text">{error}</p>}
        <div className="row">
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "שומר..." : "שמירה"}
          </button>
          <button
            type="button"
            className="btn secondary"
            onClick={() => navigate("/announcements")}
          >
            ביטול
          </button>
        </div>
      </form>
    </div>
  );
}
