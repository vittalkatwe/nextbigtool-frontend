import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import SubmitToolPage from './pages/SubmitToolPage'
import SponsorPage from './pages/SponsorPage'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import { AuthProvider, useAuth } from './hooks/useAuth'
import AuthCallbackPage from './pages/AuthCallbackPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen" style={{color:'var(--text-muted)'}}>Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="submit" element={
              <ProtectedRoute><SubmitToolPage /></ProtectedRoute>
            } />
            <Route path="advertise" element={
              <ProtectedRoute><SponsorPage /></ProtectedRoute>
            } />
            <Route path="dashboard" element={
              <ProtectedRoute><DashboardPage /></ProtectedRoute>
            } />
            
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}