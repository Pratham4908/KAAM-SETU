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

/**
 * Auth & Profile service contract powered by Supabase Auth & Postgres in Milestone 3.
 */
export interface AuthService {
  getSessionAndUser(): Promise<{ session: AppSession | null; user: DemoUser | null }>
  registerWorker(input: WorkerRegistrationInput): Promise<AuthRegistrationResult>
  registerCustomer(input: CustomerRegistrationInput): Promise<AuthRegistrationResult>
  login(input: LoginInput): Promise<{ session: AppSession; user: DemoUser }>
  logout(): Promise<void>
  updateWorkerProfile(userId: string, input: WorkerProfileUpdateInput): Promise<DemoWorkerAccount>
  updateWorkerAvailability(
    userId: string,
    availability: WorkerAvailability
  ): Promise<DemoWorkerAccount>
  addWorkerPortfolioItem(userId: string, item: PortfolioHighlight): Promise<DemoWorkerAccount>
  removeWorkerPortfolioItem(
    userId: string,
    itemIdOrIndex: string | number
  ): Promise<DemoWorkerAccount>
  updateCustomerProfile(
    userId: string,
    input: CustomerProfileUpdateInput
  ): Promise<DemoCustomerAccount>
  toggleSavedWorker(userId: string, workerId: string): Promise<DemoCustomerAccount>
  fetchPublicWorkers(): Promise<WorkerProfile[]>
  fetchPublicWorkerById(workerId: string): Promise<WorkerProfile | null>
}
