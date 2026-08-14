import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getBudgetSummary, listExpenses } from "../../api/budget";
import EmptyState from "../../components/common/EmptyState";
import Spinner from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";

export default function BudgetPage() {
  const { isAdmin } = useAuth();
  const [summary, setSummary] = useState(null);
  const [fixedExpenses, setFixedExpenses] = useState([]);
  const [occasionalExpenses, setOccasionalExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getBudgetSummary(),
      listExpenses("fixed"),
      listExpenses("occasional"),
    ])
      .then(([summaryData, fixed, occasional]) => {
        setSummary(summaryData);
        setFixedExpenses(fixed);
        setOccasionalExpenses(occasional);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="stack">
      <div className="row">
        <h1 className="page-title">ניהול תקציב הבניין</h1>
        <div className="spacer" />
        {isAdmin && (
          <Link className="btn" to="/budget/admin">
            ניהול תקציב (אדמין)
          </Link>
        )}
      </div>

      <div className="card">
        <div className="text-muted">יתרה נוכחית</div>
        <div style={{ fontSize: "1.8rem", fontWeight: 700 }}>
          {summary.current_balance.toLocaleString("he-IL")} ₪
        </div>
      </div>

      <div className="card">
        <h2>הכנסות והוצאות לפי חודש</h2>
        {summary.monthly.length === 0 ? (
          <EmptyState message="אין עדיין נתונים להצגה" />
        ) : (
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={summary.monthly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="income" name="הכנסות" fill="#2fa86a" />
                <Bar dataKey="expense" name="הוצאות" fill="#d64545" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card">
        <h2>הוצאות קבועות</h2>
        {fixedExpenses.length === 0 ? (
          <EmptyState message="אין הוצאות קבועות מוגדרות" />
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>קטגוריה</th>
                <th>סכום</th>
                <th>תדירות</th>
                <th>סטטוס</th>
              </tr>
            </thead>
            <tbody>
              {fixedExpenses.map((e) => (
                <tr key={e.id}>
                  <td data-label="קטגוריה">{e.category}</td>
                  <td data-label="סכום">{e.amount.toLocaleString("he-IL")} ₪</td>
                  <td data-label="תדירות">{e.recurrence_interval === "monthly" ? "חודשי" : "שנתי"}</td>
                  <td data-label="סטטוס">{e.is_active ? "פעיל" : "לא פעיל"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>הוצאות מזדמנות</h2>
        {occasionalExpenses.length === 0 ? (
          <EmptyState message="אין הוצאות מזדמנות" />
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>תאריך</th>
                <th>קטגוריה</th>
                <th>סכום</th>
                <th>תיאור</th>
              </tr>
            </thead>
            <tbody>
              {occasionalExpenses.map((e) => (
                <tr key={e.id}>
                  <td data-label="תאריך">{new Date(e.expense_date).toLocaleDateString("he-IL")}</td>
                  <td data-label="קטגוריה">{e.category}</td>
                  <td data-label="סכום">{e.amount.toLocaleString("he-IL")} ₪</td>
                  <td data-label="תיאור">{e.description || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
