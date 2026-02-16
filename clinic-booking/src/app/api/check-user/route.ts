import { adminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const { phone } = await req.json()

  const { data, error } =
    await adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    })

  if (error) {
    return NextResponse.json({ exists: false })
  }

  const exists = data.users.some(
    (user) => user.phone === phone
  )

  return NextResponse.json({ exists })
}
