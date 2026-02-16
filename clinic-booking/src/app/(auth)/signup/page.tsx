'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { normalizePhone } from '@/lib/utils/phone'
import { createProfileServer } from '../profile-actions'

export default function SignupPage() {
  const supabase = createClient()
  const router = useRouter()

  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'form' | 'otp'>('form')
  const [message, setMessage] = useState('')

  const handleSignup = async () => {
    const cleanPhone = normalizePhone(phone)

    const { error } = await supabase.auth.signUp({
      phone: cleanPhone,
      password,
    })

    if (error) {
      setMessage(error.message)
      return
    }

    setStep('otp')
  }

  const verifyOtp = async () => {
    const cleanPhone = normalizePhone(phone)

    const { data, error } = await supabase.auth.verifyOtp({
      phone: cleanPhone,
      token: otp,
      type: 'sms',
    })

    if (error) {
      setMessage('Invalid OTP')
      return
    }

    // Create profile immediately after verification
    if (data.user) {
      await createProfileServer(data.user.id, data.user.phone!)
    }

    router.push('/complete-profile')

  }

  return (
    <div className="p-10 space-y-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold">Signup</h1>

      {step === 'form' && (
        <>
          <input
            className="border p-2 w-full"
            placeholder="+91XXXXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            type="password"
            className="border p-2 w-full"
            placeholder="Create Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleSignup}
            className="bg-blue-600 text-white p-2 w-full rounded"
          >
            Create Account
          </button>
        </>
      )}

      {step === 'otp' && (
        <>
          <input
            className="border p-2 w-full"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />

          <button
            onClick={verifyOtp}
            className="bg-green-600 text-white p-2 w-full rounded"
          >
            Verify OTP
          </button>
        </>
      )}

      {message && <p className="text-red-500">{message}</p>}
    </div>
  )
}
