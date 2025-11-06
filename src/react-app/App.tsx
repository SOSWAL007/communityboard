import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@getmocha/users-service/react";
import SplashScreen from "@/react-app/pages/SplashScreen";
import LoginPage from "@/react-app/pages/LoginPage";
import RegisterPage from "@/react-app/pages/RegisterPage";
import AuthCallbackPage from "@/react-app/pages/AuthCallbackPage";
import DashboardPage from "@/react-app/pages/DashboardPage";
import NoticesPage from "@/react-app/pages/NoticesPage";
import ComplaintsPage from "@/react-app/pages/ComplaintsPage";
import EmergencyContactsPage from "@/react-app/pages/EmergencyContactsPage";
import MarketplacePage from "@/react-app/pages/MarketplacePage";
import BookingsPage from "@/react-app/pages/BookingsPage";
import ProfilePage from "@/react-app/pages/ProfilePage";
import FundsPage from "@/react-app/pages/FundsPage";
import LocalBusinessesPage from "@/react-app/pages/LocalBusinessesPage";
import AdminDashboardPage from "@/react-app/pages/AdminDashboardPage";
import AdminLoginPage from "@/react-app/pages/AdminLoginPage";
import ProtectedRoute from "@/react-app/components/ProtectedRoute";
import AdminRoute from "@/react-app/components/AdminRoute";
import { SocietyProvider } from "@/react-app/context/SocietyContext";
import { NotificationProvider } from "@/react-app/context/NotificationContext";

export default function App() {
  return (
    <AuthProvider>
      <SocietyProvider>
        <NotificationProvider>
          <Router>
          <Routes>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } />
            <Route path="/notices" element={
              <ProtectedRoute>
                <NoticesPage />
              </ProtectedRoute>
            } />
            <Route path="/complaints" element={
              <ProtectedRoute>
                <ComplaintsPage />
              </ProtectedRoute>
            } />
            <Route path="/emergency" element={
              <ProtectedRoute>
                <EmergencyContactsPage />
              </ProtectedRoute>
            } />
            <Route path="/marketplace" element={
              <ProtectedRoute>
                <MarketplacePage />
              </ProtectedRoute>
            } />
            <Route path="/bookings" element={
              <ProtectedRoute>
                <BookingsPage />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />
            <Route path="/funds" element={
              <ProtectedRoute>
                <FundsPage />
              </ProtectedRoute>
            } />
            <Route path="/local-businesses" element={
              <ProtectedRoute>
                <LocalBusinessesPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            } />
          </Routes>
        </Router>
        </NotificationProvider>
      </SocietyProvider>
    </AuthProvider>
  );
}
