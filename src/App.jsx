import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import SubmitToolPage from './pages/SubmitToolPage'
import SponsorPage from './pages/SponsorPage'
import DashboardPage from './pages/DashboardPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import PricingPage from './pages/PricingPage'
import ToolDetailPage from './pages/ToolDetailPage'
import BuildInPublicPage from './pages/BuildInPublicPage'
import HallOfFamePage from './pages/HallOfFamePage'
import BlogListPage from './pages/BlogListPage'
import BlogDetailPage from './pages/BlogDetailPage'
import LoginPage from './pages/LoginPage'
import { AuthProvider, useAuth } from './hooks/useAuth'
import AuthCallbackPage from './pages/AuthCallbackPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const hasToken = !!localStorage.getItem('accessToken')
  if (loading || (!user && hasToken)) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ width: 28, height: 28, border: '3px solid var(--accent)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  return children
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen" style={{color:'var(--text-muted)'}}>Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="tools/:id" element={<ToolDetailPage />} />
            <Route path="pricing" element={<PricingPage />} />
            <Route path="bip" element={<BuildInPublicPage />} />
            <Route path="hall-of-fame" element={<HallOfFamePage />} />
            <Route path="blog" element={<BlogListPage />} />
            <Route path="blog/:id" element={<BlogDetailPage />} />
            <Route path="submit" element={
              <ProtectedRoute><SubmitToolPage /></ProtectedRoute>
            } />
            <Route path="advertise" element={
              <ProtectedRoute><SponsorPage /></ProtectedRoute>
            } />
            <Route path="dashboard" element={
              <ProtectedRoute><DashboardPage /></ProtectedRoute>
            } />
            <Route path="admin" element={
              <AdminRoute><AdminDashboardPage /></AdminRoute>
            } />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
