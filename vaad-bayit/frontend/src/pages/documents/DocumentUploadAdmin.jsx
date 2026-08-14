import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createDocument } from "../../api/documents";

export default function DocumentUploadAdmin() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requiresSignature, setRequiresSignature] = useState(true);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!file) {
      setError("יש לבחור קובץ PDF");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("requires_signature", requiresSignature ? "true" : "false");
      formData.append("file", file);
      await createDocument(formData);
      navigate("/documents");
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בהעלאת המסמך");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1 className="page-title">מסמך חדש</h1>
      <form onSubmit={handleSubmit} className="stack">
        <div className="field">
          <label htmlFor="title">כותרת</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="description">תיאור</label>
          <textarea id="description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="file">קובץ (PDF)</label>
          <input id="file" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} required />
        </div>
        <label className="row" style={{ gap: 8 }}>
          <input
            type="checkbox"
            checked={requiresSignature}
            onChange={(e) => setRequiresSignature(e.target.checked)}
          />
          דורש חתימת דיירים
        </label>
        {error && <p className="error-text">{error}</p>}
        <div className="row">
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "מעלה..." : "העלאה"}
          </button>
          <button type="button" className="btn secondary" onClick={() => navigate("/documents")}>
            ביטול
          </button>
        </div>
      </form>
    </div>
  );
}
