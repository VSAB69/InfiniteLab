'use server'

import { adminClient } from '@/lib/supabase/admin'
import { normalizePhone } from '@/lib/utils/phone'

export async function checkUserExists(phone: string) {
  const normalized = normalizePhone(phone)

  const { data, error } = await adminClient
    .from('auth.users')
    .select('id')
    .eq('phone', normalized)
    .maybeSingle()

  if (error) return false

  return !!data
}
