'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { createProfileServer } from '../profile-actions'

export default function SetPasswordPage() {
  const supabase = createClient()
  const router = useRouter()

  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSignupFlow, setIsSignupFlow] = useState(false)

  useEffect(() => {
    const flag = sessionStorage.getItem('signupFlow')
    if (flag === 'true') {
      setIsSignupFlow(true)
      sessionStorage.removeItem('signupFlow')
    }
  }, [])

  const handleSetPassword = async () => {
    setMessage('')
    setLoading(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setMessage('Session expired.')
      setLoading(false)
      return
    }

    const { error } = await supabase.auth.updateUser({ password })

    if (error) {
      setMessage('Unable to set password.')
      setLoading(false)
      return
    }

    try {
      if (isSignupFlow) {
        await createProfileServer(user.id, user.phone!)
      }

      router.push('/dashboard')
    } catch {
      setMessage('Profile creation failed.')
      setLoading(false)
    }
  }

  return (
    <div className="p-10 space-y-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold">
        {isSignupFlow ? 'Create Password' : 'Reset Password'}
      </h1>

      <input
        type="password"
        className="border p-2 w-full"
        placeholder="Enter New Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        onClick={handleSetPassword}
        disabled={loading}
        className="bg-purple-600 text-white p-2 w-full rounded disabled:opacity-50"
      >
        {loading ? 'Processing...' : 'Save Password'}
      </button>

      {message && <p className="text-red-500">{message}</p>}
    </div>
  )
}
