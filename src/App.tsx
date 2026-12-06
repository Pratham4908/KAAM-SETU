import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { StateFeedback } from './components/common/StateFeedback'
import { MainLayout } from './components/layout/MainLayout'
import { ScrollManager } from './components/layout/ScrollManager'
import { AuthProvider } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import { HomePage } from './pages/HomePage'

const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
)
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
)
const WorkerDashboardPage = lazy(() =>
  import('./pages/WorkerDashboardPage').then((m) => ({ default: m.WorkerDashboardPage }))
)
const CustomerDashboardPage = lazy(() =>
  import('./pages/CustomerDashboardPage').then((m) => ({ default: m.CustomerDashboardPage }))
)
const WorkerProfilePage = lazy(() =>
  import('./pages/WorkerProfilePage').then((m) => ({ default: m.WorkerProfilePage }))
)
const WorkersDirectoryPage = lazy(() =>
  import('./pages/WorkersDirectoryPage').then((m) => ({ default: m.WorkersDirectoryPage }))
)
const JobsMarketplacePage = lazy(() =>
  import('./pages/JobsMarketplacePage').then((m) => ({ default: m.JobsMarketplacePage }))
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
)

function RouteFallback() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <StateFeedback
        variant="loading"
        title="Loading page"
        description="Preparing KAAM-SETU view..."
        skeletonCount={3}
      />
    </section>
  )
}

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ScrollManager />
        <MainLayout>
          <Suspense fallback={<RouteFallback />}>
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
              <Route path="/workers" element={<WorkersDirectoryPage />} />
              <Route path="/jobs" element={<JobsMarketplacePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </MainLayout>
        <Analytics />
      </AuthProvider>
    </LanguageProvider>
  )
}

export default App
