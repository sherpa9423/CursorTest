import 'server-only'

import { createClient } from '@supabase/supabase-js'
import { getSupabaseEnv } from '@/lib/supabase/env'

export const createSupabaseServerClient = () => {
  const { url, anonKey } = getSupabaseEnv()

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}
