import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { demoAuthService } from '../services/demoAuthService'
import type {
  CustomerProfileUpdateInput,
  CustomerRegistrationInput,
  DemoCustomerAccount,
  DemoSession,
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
  session: DemoSession | null
  isInitializing: boolean
  registerWorker: (input: WorkerRegistrationInput) => Promise<DemoWorkerAccount>
  registerCustomer: (input: CustomerRegistrationInput) => Promise<DemoCustomerAccount>
  login: (input: LoginInput) => Promise<DemoUser>
  logout: () => Promise<void>
  updateWorkerProfile: (input: WorkerProfileUpdateInput) => Promise<DemoWorkerAccount>
  updateWorkerAvailability: (availability: WorkerAvailability) => Promise<DemoWorkerAccount>
  addWorkerPortfolioItem: (item: PortfolioHighlight) => Promise<DemoWorkerAccount>
  removeWorkerPortfolioItem: (index: number) => Promise<DemoWorkerAccount>
  updateCustomerProfile: (input: CustomerProfileUpdateInput) => Promise<DemoCustomerAccount>
  toggleSavedWorker: (workerId: string) => Promise<DemoCustomerAccount>
  getAllPublicWorkers: () => WorkerProfile[]
  getPublicWorkerById: (workerId: string) => WorkerProfile | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null)
  const [session, setSession] = useState<DemoSession | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)

  useEffect(() => {
    let active = true

    const hydrateSession = async () => {
      try {
        const result = await demoAuthService.getSessionAndUser()
        if (!active) return
        setSession(result.session)
        setUser(result.user)
      } finally {
        if (active) {
          setIsInitializing(false)
        }
      }
    }

    void hydrateSession()

    return () => {
      active = false
    }
  }, [])

  const registerWorker = useCallback(async (input: WorkerRegistrationInput) => {
    const created = await demoAuthService.registerWorker(input)
    const { session: nextSession } = await demoAuthService.getSessionAndUser()
    setUser(created)
    setSession(nextSession)
    return created
  }, [])

  const registerCustomer = useCallback(async (input: CustomerRegistrationInput) => {
    const created = await demoAuthService.registerCustomer(input)
    const { session: nextSession } = await demoAuthService.getSessionAndUser()
    setUser(created)
    setSession(nextSession)
    return created
  }, [])

  const login = useCallback(async (input: LoginInput) => {
    const result = await demoAuthService.login(input)
    setSession(result.session)
    setUser(result.user)
    return result.user
  }, [])

  const logout = useCallback(async () => {
    await demoAuthService.logout()
    setSession(null)
    setUser(null)
  }, [])

  const updateWorkerProfile = useCallback(
    async (input: WorkerProfileUpdateInput) => {
      if (!user || user.role !== 'worker') {
        throw new Error('Only signed-in workers can update a worker profile.')
      }
      const updated = await demoAuthService.updateWorkerProfile(user.id, input)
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
      const updated = await demoAuthService.updateWorkerAvailability(user.id, availability)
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
      const updated = await demoAuthService.addWorkerPortfolioItem(user.id, item)
      setUser(updated)
      return updated
    },
    [user]
  )

  const removeWorkerPortfolioItem = useCallback(
    async (index: number) => {
      if (!user || user.role !== 'worker') {
        throw new Error('Only signed-in workers can edit portfolio samples.')
      }
      const updated = await demoAuthService.removeWorkerPortfolioItem(user.id, index)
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
      const updated = await demoAuthService.updateCustomerProfile(user.id, input)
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
      const updated = await demoAuthService.toggleSavedWorker(user.id, workerId)
      setUser(updated)
      return updated
    },
    [user]
  )

  const getAllPublicWorkers = useCallback(() => demoAuthService.getAllPublicWorkers(), [])
  const getPublicWorkerById = useCallback(
    (workerId: string) => demoAuthService.getPublicWorkerById(workerId),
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
      updateWorkerProfile,
      updateWorkerAvailability,
      addWorkerPortfolioItem,
      removeWorkerPortfolioItem,
      updateCustomerProfile,
      toggleSavedWorker,
      getAllPublicWorkers,
      getPublicWorkerById,
    }),
    [
      user,
      session,
      isInitializing,
      registerWorker,
      registerCustomer,
      login,
      logout,
      updateWorkerProfile,
      updateWorkerAvailability,
      addWorkerPortfolioItem,
      removeWorkerPortfolioItem,
      updateCustomerProfile,
      toggleSavedWorker,
      getAllPublicWorkers,
      getPublicWorkerById,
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
