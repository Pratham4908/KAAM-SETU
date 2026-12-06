import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../utils/cn'
import { BrandLogo } from '../common/BrandLogo'

interface NavLinkItem {
  label: string
  to: string
  matchPath?: string
}

const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  { label: 'Categories', to: '/#categories' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'Featured Workers', to: '/#featured-workers' },
  { label: 'Find Workers', to: '/workers', matchPath: '/workers' },
  { label: 'Jobs', to: '/jobs', matchPath: '/jobs' },
]

export function Navbar() {
  const [openForLocation, setOpenForLocation] = useState<string | null>(null)
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const locationKey = `${pathname}${hash}`
  const mobileMenuOpen = openForLocation === locationKey

  const dashboardPath =
    user?.role === 'worker' ? '/worker-dashboard' : '/customer-dashboard'
  const firstName = user?.fullName.trim().split(/\s+/)[0] ?? 'Demo'

  const handleLogout = async () => {
    setOpenForLocation(null)
    await logout()
    navigate('/')
  }

  useEffect(() => {
    if (!mobileMenuOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenForLocation(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

  const isActive = (item: NavLinkItem): boolean => {
    if (item.matchPath) {
      return pathname === item.matchPath
    }
    return pathname === '/' && hash === item.to.replace('/', '')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060B18]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="rounded-xl py-1 transition hover:opacity-95"
          aria-label="KAAM-SETU Home"
        >
          <BrandLogo showTagline size="sm" />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
          {PRIMARY_NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                isActive(item)
                  ? 'bg-white/10 text-white'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop action buttons */}
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition',
                  pathname === dashboardPath
                    ? 'border-orange-500/50 bg-orange-500/15 text-orange-200'
                    : 'border-white/15 bg-white/5 text-slate-100 hover:border-orange-500/35 hover:bg-white/10'
                )}
              >
                <LayoutDashboard className="h-4 w-4 text-orange-400" aria-hidden="true" />
                <span>{firstName}</span>
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-orange-200 uppercase">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-semibold text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="gradient-bg-brand inline-flex items-center gap-1.5 rounded-xl px-4.5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 hover:shadow-orange-500/35"
              >
                Get Started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setOpenForLocation(mobileMenuOpen ? null : locationKey)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/10 lg:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          onClick={() => setOpenForLocation(null)}
          className="border-t border-white/10 bg-[#080F20]/98 px-4 pt-3 pb-6 backdrop-blur-xl lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {PRIMARY_NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                  isActive(item)
                    ? 'bg-orange-500/15 text-orange-200'
                    : 'text-slate-200 hover:bg-white/5 hover:text-white'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-orange-500/35 bg-orange-500/15 px-4 py-2.5 text-sm font-semibold text-orange-100"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-rose-500/15 hover:text-rose-200"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="gradient-bg-brand flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
