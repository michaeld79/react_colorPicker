import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteAnnouncement, listAnnouncements } from "../../api/announcements";
import ShareButton from "../../components/common/ShareButton";
import EmptyState from "../../components/common/EmptyState";
import Spinner from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";

export default function AnnouncementsPage() {
  const { isAdmin } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    listAnnouncements()
      .then(setAnnouncements)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm("למחוק הודעה זו?")) return;
    await deleteAnnouncement(id);
    load();
  };

  if (loading) return <Spinner />;

  return (
    <div className="stack">
      <div className="row">
        <h1 className="page-title">הודעות חשובות</h1>
        <div className="spacer" />
        {isAdmin && (
          <Link className="btn" to="/announcements/new">
            הודעה חדשה
          </Link>
        )}
      </div>

      {announcements.length === 0 && <EmptyState message="אין הודעות כרגע" />}

      <div className="stack">
        {announcements.map((a) => (
          <div key={a.id} className="card">
            <div className="row">
              <h2 style={{ margin: 0 }}>{a.title}</h2>
              <div className="spacer" />
              <span className="text-muted" style={{ fontSize: "0.85rem" }}>
                {new Date(a.created_at).toLocaleDateString("he-IL")}
              </span>
            </div>
            <p style={{ whiteSpace: "pre-wrap" }}>{a.body}</p>
            <div className="row">
              <ShareButton
                title={a.title}
                text={`${a.title}\n\n${a.body}`}
                url={window.location.origin + "/announcements"}
              />
              {isAdmin && (
                <>
                  <Link className="btn secondary small" to={`/announcements/${a.id}/edit`}>
                    עריכה
                  </Link>
                  <button className="btn danger small" onClick={() => handleDelete(a.id)}>
                    מחיקה
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
