import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listMeetingSummaries } from "../../api/meetingSummaries";
import EmptyState from "../../components/common/EmptyState";
import Spinner from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";

export default function MeetingSummariesPage() {
  const { isAdmin } = useAuth();
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listMeetingSummaries()
      .then(setSummaries)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="stack">
      <div className="row">
        <h1 className="page-title">סיכומי אסיפות דיירים</h1>
        <div className="spacer" />
        {isAdmin && (
          <Link className="btn" to="/meetings/new">
            סיכום חדש
          </Link>
        )}
      </div>

      {summaries.length === 0 && <EmptyState message="אין עדיין סיכומי אסיפות" />}

      <div className="stack">
        {summaries.map((s) => (
          <Link key={s.id} to={`/meetings/${s.id}`} className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <div className="row">
              <h2 style={{ margin: 0 }}>{s.title}</h2>
              <div className="spacer" />
              <span className="text-muted">{new Date(s.meeting_date).toLocaleDateString("he-IL")}</span>
            </div>
            <p className="text-muted">{s.author_name}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
