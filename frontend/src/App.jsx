import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import BottomNav from './components/BottomNav';
import TopBar from './components/TopBar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import { PWAInstallPrompt } from './components/PWAInstallPrompt'; 

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

const AppLayout = ({ children, hideNav }) => (
  <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
    <TopBar />
    <main style={{ flex: 1, paddingTop: '56px' }}>{children}</main>
    {!hideNav && <BottomNav />}
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <PWAInstallPrompt />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={
              <PrivateRoute>
                <AppLayout><MenuPage /></AppLayout>
              </PrivateRoute>
            } />
            <Route path="/cart" element={
              <PrivateRoute>
                <AppLayout><CartPage /></AppLayout>
              </PrivateRoute>
            } />
            <Route path="/orders" element={
              <PrivateRoute>
                <AppLayout><OrdersPage /></AppLayout>
              </PrivateRoute>
            } />
            <Route path="/orders/:id" element={
              <PrivateRoute>
                <AppLayout><OrderDetailPage /></AppLayout>
              </PrivateRoute>
            } />
            <Route path="/profile" element={
              <PrivateRoute>
                <AppLayout><ProfilePage /></AppLayout>
              </PrivateRoute>
            } />
            <Route path="/admin" element={
              <AdminRoute>
                <AppLayout hideNav><AdminPage /></AppLayout>
              </AdminRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
// ← ADD

// Inside your return/render, add <PWAInstallPrompt /> anywhere at the root level:
