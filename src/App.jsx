import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { UserDashboard } from './pages/UserDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { TicketCreate } from './pages/TicketCreate';
import { TicketDetail } from './pages/TicketDetail';

// Protected Route wrapper
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return <div className="p-12 text-center text-sm text-slate-500">Authenticating session...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export const App = () => {
  const { isAdmin } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Root route redirects to Admin dashboard if admin, else User dashboard */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                {isAdmin ? <AdminDashboard /> : <UserDashboard />}
              </ProtectedRoute>
            }
          />

          {/* Dedicated Admin tickets view */}
          <Route
            path="/admin/tickets"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* User create ticket */}
          <Route
            path="/tickets/new"
            element={
              <ProtectedRoute>
                <TicketCreate />
              </ProtectedRoute>
            }
          />

          {/* Single ticket detail, comments, and activity audit */}
          <Route
            path="/tickets/:id"
            element={
              <ProtectedRoute>
                <TicketDetail />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};
