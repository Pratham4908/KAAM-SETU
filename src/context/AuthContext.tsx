import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { supabase } from '../lib/supabase'
import { supabaseService } from '../services/supabaseService'
import type {
  AppSession,
  AuthRegistrationResult,
  CustomerProfileUpdateInput,
  CustomerRegistrationInput,
  DemoCustomerAccount,
  DemoUser,
  DemoWorkerAccount,
  LoginInput,
  PortfolioHighlight,
  WorkerAvailability,
  WorkerProfile,
  WorkerProfileUpdateInput,
  WorkerRegistrationInput,
} from '../types'

interface AuthContextValue {
  user: DemoUser | null
  session: AppSession | null
  isInitializing: boolean
  registerWorker: (input: WorkerRegistrationInput) => Promise<AuthRegistrationResult>
  registerCustomer: (input: CustomerRegistrationInput) => Promise<AuthRegistrationResult>
  login: (input: LoginInput) => Promise<DemoUser>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  updateWorkerProfile: (input: WorkerProfileUpdateInput) => Promise<DemoWorkerAccount>
  updateWorkerAvailability: (availability: WorkerAvailability) => Promise<DemoWorkerAccount>
  addWorkerPortfolioItem: (item: PortfolioHighlight) => Promise<DemoWorkerAccount>
  removeWorkerPortfolioItem: (itemIdOrIndex: string | number) => Promise<DemoWorkerAccount>
  updateCustomerProfile: (input: CustomerProfileUpdateInput) => Promise<DemoCustomerAccount>
  toggleSavedWorker: (workerId: string) => Promise<DemoCustomerAccount>
  fetchPublicWorkers: () => Promise<WorkerProfile[]>
  fetchPublicWorkerById: (workerId: string) => Promise<WorkerProfile | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null)
  const [session, setSession] = useState<AppSession | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const skipNextSignedInSyncRef = useRef(false)

  const syncFromSupabase = useCallback(async () => {
    try {
      const result = await supabaseService.getSessionAndUser()
      setSession(result.session)
      setUser(result.user)
    } catch {
      // Preserve current auth state on transient sync hiccups; explicit login/logout updates directly.
    }
  }, [])

  useEffect(() => {
    let active = true

    const hydrate = async () => {
      try {
        const result = await supabaseService.getSessionAndUser()
        if (!active) return
        setSession(result.session)
        setUser(result.user)
      } catch {
        if (!active) return
        setSession(null)
        setUser(null)
      } finally {
        if (active) {
          setIsInitializing(false)
        }
      }
    }

    void hydrate()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setSession(null)
        setUser(null)
        return
      }
      if (event === 'SIGNED_IN' && skipNextSignedInSyncRef.current) {
        skipNextSignedInSyncRef.current = false
        return
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        // Defer DB fetch off the synchronous auth callback to avoid lock contention.
        setTimeout(() => {
          if (active) {
            void syncFromSupabase()
          }
        }, 0)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [syncFromSupabase])

  const registerWorker = useCallback(async (input: WorkerRegistrationInput) => {
    skipNextSignedInSyncRef.current = true
    try {
      const result = await supabaseService.registerWorker(input)
      if (result.user) {
        await syncFromSupabase()
      } else {
        skipNextSignedInSyncRef.current = false
      }
      return result
    } catch (error) {
      skipNextSignedInSyncRef.current = false
      throw error
    }
  }, [syncFromSupabase])

  const registerCustomer = useCallback(async (input: CustomerRegistrationInput) => {
    skipNextSignedInSyncRef.current = true
    try {
      const result = await supabaseService.registerCustomer(input)
      if (result.user) {
        await syncFromSupabase()
      } else {
        skipNextSignedInSyncRef.current = false
      }
      return result
    } catch (error) {
      skipNextSignedInSyncRef.current = false
      throw error
    }
  }, [syncFromSupabase])

  const login = useCallback(async (input: LoginInput) => {
    skipNextSignedInSyncRef.current = true
    try {
      const result = await supabaseService.login(input)
      setSession(result.session)
      setUser(result.user)
      return result.user
    } catch (error) {
      skipNextSignedInSyncRef.current = false
      throw error
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await supabaseService.logout()
    } finally {
      setSession(null)
      setUser(null)
    }
  }, [])

  const updateWorkerProfile = useCallback(
    async (input: WorkerProfileUpdateInput) => {
      if (!user || user.role !== 'worker') {
        throw new Error('Only signed-in workers can update a worker profile.')
      }
      const updated = await supabaseService.updateWorkerProfile(user.id, input)
      setUser(updated)
      return updated
    },
    [user]
  )

  const updateWorkerAvailability = useCallback(
    async (availability: WorkerAvailability) => {
      if (!user || user.role !== 'worker') {
        throw new Error('Only signed-in workers can update availability.')
      }
      const updated = await supabaseService.updateWorkerAvailability(user.id, availability)
      setUser(updated)
      return updated
    },
    [user]
  )

  const addWorkerPortfolioItem = useCallback(
    async (item: PortfolioHighlight) => {
      if (!user || user.role !== 'worker') {
        throw new Error('Only signed-in workers can add portfolio samples.')
      }
      const updated = await supabaseService.addWorkerPortfolioItem(user.id, item)
      setUser(updated)
      return updated
    },
    [user]
  )

  const removeWorkerPortfolioItem = useCallback(
    async (itemIdOrIndex: string | number) => {
      if (!user || user.role !== 'worker') {
        throw new Error('Only signed-in workers can edit portfolio samples.')
      }
      const updated = await supabaseService.removeWorkerPortfolioItem(user.id, itemIdOrIndex)
      setUser(updated)
      return updated
    },
    [user]
  )

  const updateCustomerProfile = useCallback(
    async (input: CustomerProfileUpdateInput) => {
      if (!user || user.role !== 'customer') {
        throw new Error('Only signed-in customers can update customer profiles.')
      }
      const updated = await supabaseService.updateCustomerProfile(user.id, input)
      setUser(updated)
      return updated
    },
    [user]
  )

  const toggleSavedWorker = useCallback(
    async (workerId: string) => {
      if (!user || user.role !== 'customer') {
        throw new Error('Only signed-in customers can save worker profiles.')
      }
      const updated = await supabaseService.toggleSavedWorker(user.id, workerId)
      setUser(updated)
      return updated
    },
    [user]
  )

  const fetchPublicWorkers = useCallback(() => supabaseService.fetchPublicWorkers(), [])
  const fetchPublicWorkerById = useCallback(
    (workerId: string) => supabaseService.fetchPublicWorkerById(workerId),
    []
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isInitializing,
      registerWorker,
      registerCustomer,
      login,
      logout,
      refreshUser: syncFromSupabase,
      updateWorkerProfile,
      updateWorkerAvailability,
      addWorkerPortfolioItem,
      removeWorkerPortfolioItem,
      updateCustomerProfile,
      toggleSavedWorker,
      fetchPublicWorkers,
      fetchPublicWorkerById,
    }),
    [
      user,
      session,
      isInitializing,
      registerWorker,
      registerCustomer,
      login,
      logout,
      syncFromSupabase,
      updateWorkerProfile,
      updateWorkerAvailability,
      addWorkerPortfolioItem,
      removeWorkerPortfolioItem,
      updateCustomerProfile,
      toggleSavedWorker,
      fetchPublicWorkers,
      fetchPublicWorkerById,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }
  return context
}
