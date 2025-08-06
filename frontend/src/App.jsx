import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import PerformanceOptimizer from './components/PerformanceOptimizer';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PortfolioPage from './pages/PortfolioPage';
import StockViewerPage from './pages/StockViewerPage';
import PredictionsPage from './pages/PredictionsPage';
import RulesPage from './pages/RulesPage';
import SettingsPage from './pages/SettingsPage';
import PrivateRoute from './routes/PrivateRoute';
import './styles/global.css';

function App() {
  return (
    <ErrorBoundary>
      <PerformanceOptimizer>
        <Router>
          <AuthProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected Routes */}
              <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
              <Route path="/portfolio" element={<PrivateRoute><PortfolioPage /></PrivateRoute>} />
              <Route path="/stocks" element={<PrivateRoute><StockViewerPage /></PrivateRoute>} />
              <Route path="/predictions" element={<PrivateRoute><PredictionsPage /></PrivateRoute>} />
              <Route path="/rules" element={<PrivateRoute><RulesPage /></PrivateRoute>} />
              <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
              
              {/* Catch-all Route */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </AuthProvider>
        </Router>
      </PerformanceOptimizer>
    </ErrorBoundary>
  );
}

export default App;
