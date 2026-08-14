import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboardSummary } from "../api/dashboard";
import Spinner from "../components/common/Spinner";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardSummary()
      .then(setSummary)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="stack">
      <h1 className="page-title">בית</h1>
      <div className="row" style={{ alignItems: "stretch" }}>
        <div className="card" style={{ flex: 1, minWidth: 200 }}>
          <div className="text-muted">יתרה נוכחית בקופה</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 700 }}>
            {summary.current_balance.toLocaleString("he-IL")} ₪
          </div>
          <Link to="/budget">לפירוט התקציב ←</Link>
        </div>
        <div className="card" style={{ flex: 1, minWidth: 200 }}>
          <div className="text-muted">מסמכים ממתינים לחתימה</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 700 }}>{summary.pending_signatures}</div>
          <Link to="/documents">למסמכים ←</Link>
        </div>
      </div>

      {summary.latest_announcement && (
        <div className="card">
          <h2>הודעה אחרונה</h2>
          <h3>{summary.latest_announcement.title}</h3>
          <p>{summary.latest_announcement.body}</p>
          <Link to="/announcements">לכל ההודעות ←</Link>
        </div>
      )}
    </div>
  );
}
