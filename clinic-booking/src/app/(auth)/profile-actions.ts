'use server'

import { adminClient } from '@/lib/supabase/admin'

export async function createProfileServer(
  userId: string,
  phone: string,
  fullName?: string,
  dob?: string,
  gender?: string
) {
  // 1️⃣ Create profile
  const { error: profileError } = await adminClient
    .from('profiles')
    .upsert(
      {
        id: userId,
        phone,
        role: 'user',
        full_name: fullName || null,
      },
      { onConflict: 'id' }
    )

  if (profileError) {
    throw new Error(profileError.message)
  }

  // 2️⃣ If primary info provided, create primary patient
  if (fullName && dob && gender) {
    const { error: patientError } = await adminClient
      .from('patients')
      .insert({
        profile_id: userId,
        full_name: fullName,
        date_of_birth: dob,
        gender: gender,
        relationship: 'Self',
        phone,
        is_primary: true,
      })

    if (patientError) {
      throw new Error(patientError.message)
    }
  }
}
