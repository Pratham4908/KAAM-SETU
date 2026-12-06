import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

const rawUrl = import.meta.env.VITE_SUPABASE_URL
const rawKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const supabaseUrl = typeof rawUrl === 'string' ? rawUrl.trim() : ''
const supabasePublishableKey = typeof rawKey === 'string' ? rawKey.trim() : ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

export const SUPABASE_CONFIG_ERROR =
  'Supabase is not configured on this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment variables and redeploy.'

function createUnconfiguredError() {
  return {
    message: SUPABASE_CONFIG_ERROR,
    status: 503,
    code: 'supabase_not_configured',
  }
}

function createUnconfiguredQueryBuilder(): Record<string, unknown> {
  const promise = Promise.resolve({ data: null, error: createUnconfiguredError() })
  const builder: unknown = new Proxy(() => builder, {
    get(_target, prop) {
      if (prop === 'then') return promise.then.bind(promise)
      if (prop === 'catch') return promise.catch.bind(promise)
      if (prop === 'finally') return promise.finally.bind(promise)
      return () => builder
    },
    apply() {
      return builder
    },
  })
  return builder as Record<string, unknown>
}

function createUnconfiguredSupabaseClient(): SupabaseClient<Database> {
  const failAsync = () =>
    Promise.resolve({ data: null, error: createUnconfiguredError() })

  const unconfiguredStorageBucket = {
    upload: failAsync,
    update: failAsync,
    remove: failAsync,
    download: failAsync,
    createSignedUrl: failAsync,
    getPublicUrl: () => ({ data: { publicUrl: '' } }),
  }

  return {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      signOut: () => Promise.resolve({ error: null }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
      signInWithPassword: failAsync,
      signUp: failAsync,
      resend: failAsync,
      resetPasswordForEmail: failAsync,
      updateUser: failAsync,
    },
    from: () => createUnconfiguredQueryBuilder(),
    rpc: () => createUnconfiguredQueryBuilder(),
    functions: {
      invoke: failAsync,
    },
    storage: {
      from: () => unconfiguredStorageBucket,
    },
  } as unknown as SupabaseClient<Database>
}

export const supabase: SupabaseClient<Database> = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : createUnconfiguredSupabaseClient()
