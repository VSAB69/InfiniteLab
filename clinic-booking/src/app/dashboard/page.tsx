import { createClient } from '@/lib/supabase/server'
import SignOutButton from './signout-button'

export default async function Dashboard() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold mb-4">
        Welcome {user?.phone}
      </h1>

      <SignOutButton />
    </div>
  )
}
