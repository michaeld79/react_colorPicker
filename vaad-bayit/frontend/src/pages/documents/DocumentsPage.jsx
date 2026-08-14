import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listDocuments } from "../../api/documents";
import EmptyState from "../../components/common/EmptyState";
import Spinner from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";

export default function DocumentsPage() {
  const { isAdmin } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listDocuments()
      .then(setDocuments)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="stack">
      <div className="row">
        <h1 className="page-title">חתימת מסמכים</h1>
        <div className="spacer" />
        {isAdmin && (
          <Link className="btn" to="/documents/new">
            מסמך חדש
          </Link>
        )}
      </div>

      {documents.length === 0 && <EmptyState message="אין מסמכים כרגע" />}

      <div className="stack">
        {documents.map((d) => (
          <Link key={d.id} to={`/documents/${d.id}`} className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <div className="row">
              <h2 style={{ margin: 0 }}>{d.title}</h2>
              <div className="spacer" />
              {d.requires_signature && (
                <span className={`badge${d.has_signed ? " success" : ""}`}>
                  {d.has_signed ? "חתמת" : "ממתין לחתימתך"}
                </span>
              )}
            </div>
            {d.description && <p className="text-muted">{d.description}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
