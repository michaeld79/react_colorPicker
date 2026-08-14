import client from "./client";

export const listExpenses = (type) =>
  client.get("/expenses", { params: type ? { type } : {} }).then((r) => r.data);

export const createExpense = (payload) => client.post("/expenses", payload).then((r) => r.data);

export const updateExpense = (id, payload) =>
  client.put(`/expenses/${id}`, payload).then((r) => r.data);

export const deleteExpense = (id) => client.delete(`/expenses/${id}`);

export const logFixedExpensesForMonth = (periodLabel) =>
  client
    .post("/expenses/fixed/log-month", periodLabel ? { period_label: periodLabel } : {})
    .then((r) => r.data);

export const listBankReports = () => client.get("/bank-reports").then((r) => r.data);

export const createBankReport = (formData) =>
  client
    .post("/bank-reports", formData, { headers: { "Content-Type": "multipart/form-data" } })
    .then((r) => r.data);

export const deleteBankReport = (id) => client.delete(`/bank-reports/${id}`);

export const bankReportDownloadUrl = (id) => `/api/bank-reports/${id}/download`;

export const getBudgetSummary = () => client.get("/budget/summary").then((r) => r.data);

export const getBudgetEntries = (params) =>
  client.get("/budget/entries", { params }).then((r) => r.data);
