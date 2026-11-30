import { createClient } from '@supabase/supabase-js'

// Publishable (anon) values are safe to ship in the browser; RLS allows read-only access.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://dsmqeufcvvnlwgdawpgc.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || 'sb_publishable_LPCe4F_vv0zzhAlyF5TwgA_WNXZHpHB'

export const supabase = createClient(url, key)
