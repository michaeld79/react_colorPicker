import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminRoute from "./components/layout/AdminRoute";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import AnnouncementFormAdmin from "./pages/announcements/AnnouncementFormAdmin";
import AnnouncementsPage from "./pages/announcements/AnnouncementsPage";
import UsersAdmin from "./pages/admin/UsersAdmin";
import BudgetAdminPage from "./pages/budget/BudgetAdminPage";
import BudgetPage from "./pages/budget/BudgetPage";
import ChangePassword from "./pages/ChangePassword";
import ContactMessagesAdmin from "./pages/contact/ContactMessagesAdmin";
import ContactPage from "./pages/contact/ContactPage";
import Dashboard from "./pages/Dashboard";
import DocumentDetail from "./pages/documents/DocumentDetail";
import DocumentUploadAdmin from "./pages/documents/DocumentUploadAdmin";
import DocumentsPage from "./pages/documents/DocumentsPage";
import Login from "./pages/Login";
import MeetingSummaryDetail from "./pages/meetings/MeetingSummaryDetail";
import MeetingSummaryFormAdmin from "./pages/meetings/MeetingSummaryFormAdmin";
import MeetingSummariesPage from "./pages/meetings/MeetingSummariesPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/change-password" element={<ChangePassword />} />
              <Route path="/" element={<Dashboard />} />
              <Route path="/budget" element={<BudgetPage />} />
              <Route path="/meetings" element={<MeetingSummariesPage />} />
              <Route path="/meetings/:id" element={<MeetingSummaryDetail />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/documents/:id" element={<DocumentDetail />} />

              <Route element={<AdminRoute />}>
                <Route path="/announcements/new" element={<AnnouncementFormAdmin />} />
                <Route path="/announcements/:id/edit" element={<AnnouncementFormAdmin />} />
                <Route path="/meetings/new" element={<MeetingSummaryFormAdmin />} />
                <Route path="/budget/admin" element={<BudgetAdminPage />} />
                <Route path="/contact/admin" element={<ContactMessagesAdmin />} />
                <Route path="/documents/new" element={<DocumentUploadAdmin />} />
                <Route path="/admin/users" element={<UsersAdmin />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
