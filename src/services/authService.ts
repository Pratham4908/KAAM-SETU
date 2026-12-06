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

/**
 * Auth & Profile service contract designed so the Milestone 2 demo localStorage
 * implementation can be swapped cleanly for Supabase Auth & PostgreSQL later.
 */
export interface AuthService {
  getSessionAndUser(): Promise<{ session: DemoSession | null; user: DemoUser | null }>
  registerWorker(input: WorkerRegistrationInput): Promise<DemoWorkerAccount>
  registerCustomer(input: CustomerRegistrationInput): Promise<DemoCustomerAccount>
  login(input: LoginInput): Promise<{ session: DemoSession; user: DemoUser }>
  logout(): Promise<void>
  updateWorkerProfile(userId: string, input: WorkerProfileUpdateInput): Promise<DemoWorkerAccount>
  updateWorkerAvailability(
    userId: string,
    availability: WorkerAvailability
  ): Promise<DemoWorkerAccount>
  addWorkerPortfolioItem(userId: string, item: PortfolioHighlight): Promise<DemoWorkerAccount>
  removeWorkerPortfolioItem(userId: string, index: number): Promise<DemoWorkerAccount>
  updateCustomerProfile(
    userId: string,
    input: CustomerProfileUpdateInput
  ): Promise<DemoCustomerAccount>
  toggleSavedWorker(userId: string, workerId: string): Promise<DemoCustomerAccount>
  getAllPublicWorkers(): WorkerProfile[]
  getPublicWorkerById(workerId: string): WorkerProfile | null
}
