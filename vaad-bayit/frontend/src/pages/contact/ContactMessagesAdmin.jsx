import { useEffect, useState } from "react";
import { listContactMessages, markMessageRead } from "../../api/contact";
import EmptyState from "../../components/common/EmptyState";
import Spinner from "../../components/common/Spinner";

export default function ContactMessagesAdmin() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    listContactMessages().then(setMessages).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleMarkRead = async (id) => {
    await markMessageRead(id);
    load();
  };

  if (loading) return <Spinner />;

  return (
    <div className="stack">
      <h1 className="page-title">הודעות מדיירים</h1>
      {messages.length === 0 && <EmptyState message="אין הודעות" />}
      <div className="stack">
        {messages.map((m) => (
          <div key={m.id} className="card">
            <div className="row">
              <strong>{m.subject || "(ללא נושא)"}</strong>
              <div className="spacer" />
              {!m.is_read && <span className="badge admin">חדש</span>}
              <span className="text-muted" style={{ fontSize: "0.85rem" }}>
                {new Date(m.created_at).toLocaleString("he-IL")}
              </span>
            </div>
            <p className="text-muted">
              {m.sender_name} · {m.sender_email}
            </p>
            <p style={{ whiteSpace: "pre-wrap" }}>{m.body}</p>
            {!m.is_read && (
              <button className="btn secondary small" onClick={() => handleMarkRead(m.id)}>
                סמן כנקרא
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
