import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getMeetingSummary } from "../../api/meetingSummaries";
import Spinner from "../../components/common/Spinner";

export default function MeetingSummaryDetail() {
  const { id } = useParams();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMeetingSummary(id)
      .then(setSummary)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!summary) return null;

  return (
    <div className="card stack">
      <div className="row">
        <h1 style={{ margin: 0 }}>{summary.title}</h1>
        <div className="spacer" />
        <span className="text-muted">{new Date(summary.meeting_date).toLocaleDateString("he-IL")}</span>
      </div>
      <p className="text-muted">{summary.author_name}</p>
      <p style={{ whiteSpace: "pre-wrap" }}>{summary.body}</p>

      {summary.attachments.length > 0 && (
        <div>
          <h3>קבצים מצורפים</h3>
          <ul>
            {summary.attachments.map((a) => (
              <li key={a.id}>
                <a href={a.download_url} target="_blank" rel="noreferrer">
                  {a.original_filename}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
