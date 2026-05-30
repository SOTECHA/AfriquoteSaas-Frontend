import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, RoleRoute, PublicOnlyRoute } from './routes/guards.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { FullPageLoader } from './components/ui.jsx';

import DashboardLayout from './layouts/DashboardLayout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import { ForgotPassword, ResetPassword } from './pages/PasswordPages.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';

import AdminDashboard from './pages/AdminDashboard.jsx';
import Clients from './pages/Clients.jsx';
import Quotes from './pages/Quotes.jsx';
import Invoices from './pages/Invoices.jsx';
import Proposals from './pages/Proposals.jsx';
import Contracts from './pages/Contracts.jsx';
import Sites from './pages/Sites.jsx';
import TimeTracking from './pages/TimeTracking.jsx';
import TaxCentre from './pages/TaxCentre.jsx';
import CashFlow from './pages/CashFlow.jsx';

import SuperAdminDashboard from './pages/SuperAdminDashboard.jsx';
import Companies from './pages/Companies.jsx';
import Admins from './pages/Admins.jsx';
import Plans from './pages/Plans.jsx';

import SignContract from './pages/SignContract.jsx';
import Landing from './pages/Landing.jsx';

// Public home: show the landing page to visitors; send signed-in users to their dashboard.
function Home() {
  const { isAuthenticated, isSuperAdmin, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (isAuthenticated) return <Navigate to={isSuperAdmin ? '/super-admin' : '/app'} replace />;
  return <Landing />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
        <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/sign/:token" element={<SignContract />} />
        <Route path="/" element={<Home />} />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <RoleRoute role="admin">
                <DashboardLayout variant="admin" />
              </RoleRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="quotes" element={<Quotes />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="proposals" element={<Proposals />} />
          <Route path="contracts" element={<Contracts />} />
          <Route path="sites" element={<Sites />} />
          <Route path="time" element={<TimeTracking />} />
          <Route path="tax" element={<TaxCentre />} />
          <Route path="cashflow" element={<CashFlow />} />
          <Route path="clients" element={<Clients />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route
          path="/super-admin"
          element={
            <ProtectedRoute>
              <RoleRoute role="super_admin">
                <DashboardLayout variant="super" />
              </RoleRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<SuperAdminDashboard />} />
          <Route path="companies" element={<Companies />} />
          <Route path="admins" element={<Admins />} />
          <Route path="plans" element={<Plans />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
