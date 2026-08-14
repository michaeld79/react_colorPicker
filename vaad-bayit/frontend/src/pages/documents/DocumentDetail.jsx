import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  documentDownloadUrl,
  getDocument,
  getDocumentSignatures,
  signDocument,
} from "../../api/documents";
import EmptyState from "../../components/common/EmptyState";
import Spinner from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";

export default function DocumentDetail() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [document, setDocument] = useState(null);
  const [signatures, setSignatures] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [signing, setSigning] = useState(false);

  const load = () => {
    setLoading(true);
    const requests = [getDocument(id)];
    if (isAdmin) requests.push(getDocumentSignatures(id));
    Promise.all(requests)
      .then(([doc, sigs]) => {
        setDocument(doc);
        if (sigs) setSignatures(sigs);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [id, isAdmin]);

  const handleSign = async () => {
    setError("");
    setSigning(true);
    try {
      await signDocument(id);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בחתימה על המסמך");
    } finally {
      setSigning(false);
    }
  };

  if (loading) return <Spinner />;
  if (!document) return null;

  return (
    <div className="stack">
      <div className="card stack">
        <h1 style={{ margin: 0 }}>{document.title}</h1>
        {document.description && <p>{document.description}</p>}
        <div className="row">
          <a className="btn secondary" href={documentDownloadUrl(id)} target="_blank" rel="noreferrer">
            צפייה / הורדה
          </a>
          {document.requires_signature && !document.has_signed && (
            <button className="btn" onClick={handleSign} disabled={signing}>
              {signing ? "חותם..." : "קראתי ואני מאשר/חותם"}
            </button>
          )}
          {document.requires_signature && document.has_signed && (
            <span className="badge success">חתמת על מסמך זה</span>
          )}
        </div>
        {error && <p className="error-text">{error}</p>}
      </div>

      {isAdmin && signatures && (
        <div className="card">
          <h2>מצב חתימות</h2>
          <div className="row">
            <div style={{ flex: 1 }}>
              <h3>חתמו ({signatures.signed.length})</h3>
              {signatures.signed.length === 0 ? (
                <EmptyState message="עדיין אין חתימות" />
              ) : (
                <ul>
                  {signatures.signed.map((s) => (
                    <li key={s.id}>
                      {s.user_name} {s.apartment_number ? `(דירה ${s.apartment_number})` : ""} —{" "}
                      {new Date(s.signed_at).toLocaleString("he-IL")}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <h3>טרם חתמו ({signatures.not_signed.length})</h3>
              {signatures.not_signed.length === 0 ? (
                <EmptyState message="כולם חתמו" />
              ) : (
                <ul>
                  {signatures.not_signed.map((u) => (
                    <li key={u.id}>
                      {u.full_name} {u.apartment_number ? `(דירה ${u.apartment_number})` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
