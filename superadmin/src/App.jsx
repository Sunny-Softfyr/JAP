import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import GlobalLoader from './components/GlobalLoader';

// Pages
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import AdminManagement from './pages/AdminManagement';
import ActiveSessions from './pages/ActiveSessions';
import RMConfig from './pages/RMConfig';
import LandingConfig from './pages/LandingConfig/LandingConfig';
import Layout from './components/layout/Layout';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return <GlobalLoader visible message="Verifying session" />;
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin-portal-login" element={<LoginPage />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="admins" element={<AdminManagement />} />
            <Route path="sessions" element={<ActiveSessions />} />
            <Route path="rm-config" element={<RMConfig />} />
            <Route path="landing-config" element={<LandingConfig />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
