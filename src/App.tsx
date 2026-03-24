import React from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateLeague from './pages/CreateLeague';
import LeagueLobby from './pages/LeagueLobby';
import Auction from './pages/Auction';
import Results from './pages/Results';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect to login but save the attempted url
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      {/* Global Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: '!bg-surface-800 !text-surface-100 !border !border-surface-700 !shadow-2xl',
          duration: 4000,
          style: {
            padding: '16px',
            color: '#fff',
            background: '#1e293b', // surface-800
            border: '1px solid #334155', // surface-700
          },
          success: {
            iconTheme: {
              primary: '#22c55e', // success-500
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444', // danger-500
              secondary: '#fff',
            },
            duration: 5000,
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-league"
          element={
            <ProtectedRoute>
              <CreateLeague />
            </ProtectedRoute>
          }
        />
        <Route
          path="/league/:leagueId/lobby"
          element={
            <ProtectedRoute>
              <LeagueLobby />
            </ProtectedRoute>
          }
        />
        <Route
          path="/league/:leagueId/auction"
          element={
            <ProtectedRoute>
              <Auction />
            </ProtectedRoute>
          }
        />
        <Route
          path="/league/:leagueId/results"
          element={
            <ProtectedRoute>
              <Results />
            </ProtectedRoute>
          }
        />

        {/* Redirect root to dashboard or login */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
