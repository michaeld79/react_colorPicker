import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createMeetingSummary } from "../../api/meetingSummaries";

export default function MeetingSummaryFormAdmin() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("body", body);
      formData.append("meeting_date", meetingDate);
      files.forEach((f) => formData.append("files", f));

      await createMeetingSummary(formData);
      navigate("/meetings");
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בשמירת הסיכום");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1 className="page-title">סיכום אסיפה חדש</h1>
      <form onSubmit={handleSubmit} className="stack">
        <div className="field">
          <label htmlFor="title">כותרת</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="meeting_date">תאריך האסיפה</label>
          <input
            id="meeting_date"
            type="date"
            value={meetingDate}
            onChange={(e) => setMeetingDate(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="body">תוכן הסיכום</label>
          <textarea id="body" rows={6} value={body} onChange={(e) => setBody(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="files">קבצים מצורפים (PDF)</label>
          <input
            id="files"
            type="file"
            accept="application/pdf"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files))}
          />
        </div>
        {error && <p className="error-text">{error}</p>}
        <div className="row">
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "שומר..." : "שמירה"}
          </button>
          <button type="button" className="btn secondary" onClick={() => navigate("/meetings")}>
            ביטול
          </button>
        </div>
      </form>
    </div>
  );
}
