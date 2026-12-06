import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppErrorBoundary } from '../components/common/AppErrorBoundary'

describe('Deployment Resilience & Root Rendering', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('does not crash on startup when Supabase env vars are missing and still renders App landing page', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '')
    Object.defineProperty(window, 'scrollTo', {
      value: vi.fn(),
      writable: true,
    })

    const supabaseModule = await import('../lib/supabase')
    expect(supabaseModule.isSupabaseConfigured).toBe(false)

    const signInRes = await supabaseModule.supabase.auth.signInWithPassword({
      email: 'test@example.com',
      password: 'Password123',
    })
    expect(signInRes.data).toBeNull()
    expect(signInRes.error?.message).toContain('temporarily unavailable')

    const { App } = await import('../App')
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )

    expect(await screen.findByText('Create Worker Identity')).toBeInTheDocument()
    expect(screen.getAllByText(/Har Worker Ko Kaam/i).length).toBeGreaterThan(0)
  })

  it('does not display internal auth credentials or backend config strings on /login or /register', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key')
    Object.defineProperty(window, 'scrollTo', {
      value: vi.fn(),
      writable: true,
    })

    const { App } = await import('../App')
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>
    )

    expect(await screen.findByText(/Access your Worker KAAM-ID/i)).toBeInTheDocument()
    expect(screen.queryByText(/Supabase Auth Session/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/registered credentials/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/VITE_SUPABASE_URL/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/PostgreSQL/i)).not.toBeInTheDocument()
  })

  it('renders AppErrorBoundary fallback UI instead of blank screen on child render error', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    function BrokenChild(): never {
      throw new Error('Synthetic render failure')
    }

    render(
      <AppErrorBoundary>
        <BrokenChild />
      </AppErrorBoundary>
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText('Unable to display this screen')).toBeInTheDocument()
    expect(screen.getByText('Synthetic render failure')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload Application' })).toBeInTheDocument()
    consoleErrorSpy.mockRestore()
  })
})
