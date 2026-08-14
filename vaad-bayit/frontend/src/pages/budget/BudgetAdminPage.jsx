import { useEffect, useState } from "react";
import {
  bankReportDownloadUrl,
  createBankReport,
  createExpense,
  deleteBankReport,
  listBankReports,
  logFixedExpensesForMonth,
} from "../../api/budget";
import EmptyState from "../../components/common/EmptyState";

const emptyOccasional = { category: "", amount: "", expense_date: "", description: "" };
const emptyFixed = { category: "", amount: "", expense_date: "", recurrence_interval: "monthly" };
const emptyBankReport = {
  period_start: "",
  period_end: "",
  opening_balance: "",
  closing_balance: "",
  total_income: "",
  total_expenses: "",
  notes: "",
};

export default function BudgetAdminPage() {
  const [occasional, setOccasional] = useState(emptyOccasional);
  const [fixed, setFixed] = useState(emptyFixed);
  const [bankReportForm, setBankReportForm] = useState(emptyBankReport);
  const [bankReportFile, setBankReportFile] = useState(null);
  const [bankReports, setBankReports] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadBankReports = () => listBankReports().then(setBankReports);
  useEffect(() => {
    loadBankReports();
  }, []);

  const handleAddOccasional = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createExpense({ ...occasional, expense_type: "occasional", amount: Number(occasional.amount) });
      setOccasional(emptyOccasional);
      setMessage("הוצאה מזדמנת נוספה בהצלחה");
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בהוספת ההוצאה");
    }
  };

  const handleAddFixed = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createExpense({ ...fixed, expense_type: "fixed", amount: Number(fixed.amount) });
      setFixed(emptyFixed);
      setMessage("הוצאה קבועה נוספה בהצלחה");
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בהוספת ההוצאה");
    }
  };

  const handleLogMonth = async () => {
    setError("");
    try {
      const result = await logFixedExpensesForMonth();
      setMessage(`נרשמו ${result.created} הוצאות עבור ${result.period_label} (${result.skipped} כבר נרשמו קודם)`);
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה ברישום ההוצאות");
    }
  };

  const handleUploadBankReport = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const formData = new FormData();
      Object.entries(bankReportForm).forEach(([k, v]) => formData.append(k, v));
      if (bankReportFile) formData.append("file", bankReportFile);
      await createBankReport(formData);
      setBankReportForm(emptyBankReport);
      setBankReportFile(null);
      setMessage("דו\"ח הבנק נוסף בהצלחה");
      loadBankReports();
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בהעלאת דו\"ח הבנק");
    }
  };

  const handleDeleteBankReport = async (id) => {
    if (!window.confirm("למחוק דו\"ח בנק זה?")) return;
    await deleteBankReport(id);
    loadBankReports();
  };

  return (
    <div className="stack">
      <h1 className="page-title">ניהול תקציב — אדמין</h1>
      {message && <p style={{ color: "var(--color-success)" }}>{message}</p>}
      {error && <p className="error-text">{error}</p>}

      <div className="card">
        <h2>הוספת הוצאה מזדמנת</h2>
        <form onSubmit={handleAddOccasional} className="row">
          <div className="field" style={{ flex: 1, minWidth: 140 }}>
            <label>קטגוריה</label>
            <input value={occasional.category} onChange={(e) => setOccasional({ ...occasional, category: e.target.value })} required />
          </div>
          <div className="field" style={{ width: 120 }}>
            <label>סכום</label>
            <input type="number" step="0.01" value={occasional.amount} onChange={(e) => setOccasional({ ...occasional, amount: e.target.value })} required />
          </div>
          <div className="field" style={{ width: 160 }}>
            <label>תאריך</label>
            <input type="date" value={occasional.expense_date} onChange={(e) => setOccasional({ ...occasional, expense_date: e.target.value })} required />
          </div>
          <div className="field" style={{ flex: 1, minWidth: 160 }}>
            <label>תיאור</label>
            <input value={occasional.description} onChange={(e) => setOccasional({ ...occasional, description: e.target.value })} />
          </div>
          <button className="btn" type="submit" style={{ height: 40 }}>
            הוספה
          </button>
        </form>
      </div>

      <div className="card">
        <h2>הוצאות קבועות</h2>
        <form onSubmit={handleAddFixed} className="row">
          <div className="field" style={{ flex: 1, minWidth: 140 }}>
            <label>קטגוריה</label>
            <input value={fixed.category} onChange={(e) => setFixed({ ...fixed, category: e.target.value })} required />
          </div>
          <div className="field" style={{ width: 120 }}>
            <label>סכום</label>
            <input type="number" step="0.01" value={fixed.amount} onChange={(e) => setFixed({ ...fixed, amount: e.target.value })} required />
          </div>
          <div className="field" style={{ width: 160 }}>
            <label>תאריך התחלה</label>
            <input type="date" value={fixed.expense_date} onChange={(e) => setFixed({ ...fixed, expense_date: e.target.value })} required />
          </div>
          <div className="field" style={{ width: 140 }}>
            <label>תדירות</label>
            <select value={fixed.recurrence_interval} onChange={(e) => setFixed({ ...fixed, recurrence_interval: e.target.value })}>
              <option value="monthly">חודשי</option>
              <option value="yearly">שנתי</option>
            </select>
          </div>
          <button className="btn" type="submit" style={{ height: 40 }}>
            הוספה
          </button>
        </form>
        <button className="btn secondary" onClick={handleLogMonth}>
          רשום הוצאות קבועות לחודש הנוכחי
        </button>
      </div>

      <div className="card">
        <h2>העלאת דו"ח בנק</h2>
        <form onSubmit={handleUploadBankReport} className="stack">
          <div className="row">
            <div className="field" style={{ flex: 1 }}>
              <label>מתאריך</label>
              <input type="date" value={bankReportForm.period_start} onChange={(e) => setBankReportForm({ ...bankReportForm, period_start: e.target.value })} required />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>עד תאריך</label>
              <input type="date" value={bankReportForm.period_end} onChange={(e) => setBankReportForm({ ...bankReportForm, period_end: e.target.value })} required />
            </div>
          </div>
          <div className="row">
            <div className="field" style={{ flex: 1 }}>
              <label>יתרת פתיחה</label>
              <input type="number" step="0.01" value={bankReportForm.opening_balance} onChange={(e) => setBankReportForm({ ...bankReportForm, opening_balance: e.target.value })} required />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>יתרת סגירה</label>
              <input type="number" step="0.01" value={bankReportForm.closing_balance} onChange={(e) => setBankReportForm({ ...bankReportForm, closing_balance: e.target.value })} required />
            </div>
          </div>
          <div className="field">
            <label>הערות</label>
            <input value={bankReportForm.notes} onChange={(e) => setBankReportForm({ ...bankReportForm, notes: e.target.value })} />
          </div>
          <div className="field">
            <label>קובץ דו"ח (PDF/CSV, אופציונלי)</label>
            <input type="file" accept=".pdf,.csv" onChange={(e) => setBankReportFile(e.target.files[0])} />
          </div>
          <button className="btn" type="submit">
            העלאה
          </button>
        </form>
      </div>

      <div className="card">
        <h2>דוחות בנק שהועלו</h2>
        {bankReports.length === 0 ? (
          <EmptyState message="עדיין לא הועלו דוחות בנק" />
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>תקופה</th>
                <th>יתרת סגירה</th>
                <th>קובץ</th>
                <th>פעולות</th>
              </tr>
            </thead>
            <tbody>
              {bankReports.map((r) => (
                <tr key={r.id}>
                  <td data-label="תקופה">{r.period_start} — {r.period_end}</td>
                  <td data-label="יתרת סגירה">{r.closing_balance.toLocaleString("he-IL")} ₪</td>
                  <td data-label="קובץ">
                    {r.has_file ? (
                      <a href={bankReportDownloadUrl(r.id)} target="_blank" rel="noreferrer">
                        {r.original_filename}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td data-label="פעולות">
                    <button className="btn danger small" onClick={() => handleDeleteBankReport(r.id)}>
                      מחיקה
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
