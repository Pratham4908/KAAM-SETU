import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { UserRole } from '../../types'
import { StateFeedback } from '../common/StateFeedback'

interface ProtectedRouteProps {
  allowedRole: UserRole
  children: ReactNode
}

export function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const { user, isInitializing } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <StateFeedback
          variant="loading"
          title="Checking session"
          description="Verifying your KAAM-SETU Supabase session..."
          skeletonCount={3}
        />
      </section>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          authNotice: 'Please sign in to access that dashboard.',
        }}
      />
    )
  }

  if (user.role !== allowedRole) {
    const targetDashboard =
      user.role === 'worker' ? '/worker-dashboard' : '/customer-dashboard'
    return <Navigate to={targetDashboard} replace />
  }

  return <>{children}</>
}
