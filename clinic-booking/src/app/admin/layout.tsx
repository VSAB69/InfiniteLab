import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen flex bg-gray-100">
      <aside className="w-64 bg-gray-900 text-white p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-10">
          Infinite Clinic
        </h2>

        <nav className="space-y-3 text-sm">
          <Link href="/admin/tests" className="block px-3 py-2 rounded hover:bg-gray-800 transition">
            Individual Tests
          </Link>

          <Link href="/admin/parent-tests" className="block px-3 py-2 rounded hover:bg-gray-800 transition">
            Parent Tests
          </Link>

          <Link href="/admin/packages" className="block px-3 py-2 rounded hover:bg-gray-800 transition">
            Packages
          </Link>
        </nav>

        <div className="mt-auto text-xs text-gray-400 pt-6">
          Admin Panel
        </div>
      </aside>

      <main className="flex-1 p-10">
        {children}
      </main>
    </div>
  )
}
