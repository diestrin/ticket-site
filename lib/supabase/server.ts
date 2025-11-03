import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Missing Supabase server environment variables')
}

// Server-side Supabase client for API routes
// This client can bypass RLS when needed using the service role key
export function createServerClient() {
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

// Factory function for creating server clients with error handling
export function getServerClient() {
  try {
    return createServerClient()
  } catch (error) {
    console.error('Failed to create Supabase server client:', error)
    throw new Error('Database connection failed')
  }
}