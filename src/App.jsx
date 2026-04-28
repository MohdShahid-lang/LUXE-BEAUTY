import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOnlyRoute from './components/PublicOnlyRoute';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import Users from './pages/Users';
import Login from './pages/Login';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';

function AppShell() {
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const isLoginPage = location.pathname === '/login';
  const showAdminShell = !isLoginPage && isAuthenticated;

  return (
    <div className={showAdminShell ? 'admin-layout' : 'admin-auth-layout'}>
        <Toaster position="top-right" />
        {showAdminShell && <Sidebar />}
        <div className={showAdminShell ? 'admin-main' : 'admin-auth-main'}>
          {showAdminShell && (
            <header className="admin-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Dashboard Analytics</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#D4A373', display: 'flex', alignItems:'center', justifyContent: 'center', color: 'white', fontWeight: 600 }}>
                  {(user?.name || 'A').slice(0, 1).toUpperCase()}
                </div>
              </div>
            </header>
          )}

          <main className={showAdminShell ? 'admin-content' : 'admin-auth-content'}>
            <Routes>
              <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
              <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
              <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
              <Route path="/users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
            </Routes>
          </main>
        </div>
      </div>
  );
}

function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}

export default App;
