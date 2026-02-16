'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { createProfileServer } from '../profile-actions'

export default function CompleteProfile() {
  const supabase = createClient()
  const router = useRouter()

  const [fullName, setFullName] = useState('')
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async () => {
    setLoading(true)
    setMessage('')

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setMessage('Session expired.')
      setLoading(false)
      return
    }

    try {
      await createProfileServer(
        user.id,
        user.phone!,
        fullName,
        dob,
        gender
      )

      router.push('/dashboard')
    } catch (err: any) {
      setMessage('Profile setup failed.')
      setLoading(false)
    }
  }

  return (
    <div className="p-10 max-w-md mx-auto space-y-4">
      <h1 className="text-2xl font-bold">
        Complete Your Profile
      </h1>

      <input
        className="border p-2 w-full"
        placeholder="Full Name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />

      <input
        type="date"
        className="border p-2 w-full"
        value={dob}
        onChange={(e) => setDob(e.target.value)}
      />

      <select
        className="border p-2 w-full"
        value={gender}
        onChange={(e) => setGender(e.target.value)}
      >
        <option value="">Select Gender</option>
        <option>Male</option>
        <option>Female</option>
        <option>Other</option>
      </select>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="bg-blue-600 text-white p-2 w-full rounded"
      >
        {loading ? 'Saving...' : 'Continue'}
      </button>

      {message && <p className="text-red-500">{message}</p>}
    </div>
  )
}
