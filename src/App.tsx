import { Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { MainLayout } from './components/layout/MainLayout'
import { ScrollManager } from './components/layout/ScrollManager'
import { AuthProvider } from './context/AuthContext'
import { CustomerDashboardPage } from './pages/CustomerDashboardPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MilestonePreviewPage } from './pages/MilestonePreviewPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RegisterPage } from './pages/RegisterPage'
import { WorkerDashboardPage } from './pages/WorkerDashboardPage'
import { WorkerProfilePage } from './pages/WorkerProfilePage'

export function App() {
  return (
    <AuthProvider>
      <ScrollManager />
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/worker-dashboard"
            element={
              <ProtectedRoute allowedRole="worker">
                <WorkerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer-dashboard"
            element={
              <ProtectedRoute allowedRole="customer">
                <CustomerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/worker/:id" element={<WorkerProfilePage />} />
          <Route path="/workers" element={<MilestonePreviewPage routeKey="workers" />} />
          <Route path="/jobs" element={<MilestonePreviewPage routeKey="jobs" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MainLayout>
    </AuthProvider>
  )
}

export default App
