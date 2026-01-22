import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'

let supabaseClient: SupabaseClient | null = null

/**
 * Creates a Supabase client for use in browser components.
 * Uses singleton pattern to avoid creating multiple clients.
 */
export function createClient() {
  if (supabaseClient) {
    return supabaseClient
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // During build, these might not be available
  if (!supabaseUrl || !supabaseAnonKey) {
    // Create a dummy client that will fail gracefully
    // The middleware will handle auth, so pages won't render without proper setup
    console.warn('Supabase environment variables not configured')
    return createBrowserClient(
      'https://placeholder.supabase.co',
      'placeholder-key'
    )
  }

  supabaseClient = createBrowserClient(supabaseUrl, supabaseAnonKey)
  return supabaseClient
}
