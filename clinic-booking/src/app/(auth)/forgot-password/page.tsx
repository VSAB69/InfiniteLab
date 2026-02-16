'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { normalizePhone } from '@/lib/utils/phone'
import { adminClient } from '@/lib/supabase/admin'

export default function ForgotPassword() {
  const supabase = createClient()
  const router = useRouter()

  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [message, setMessage] = useState('')

  const sendOtp = async () => {
    const cleanPhone = normalizePhone(phone)

    // Check directly in auth.users using server
    const res = await fetch('/api/check-user', {
      method: 'POST',
      body: JSON.stringify({ phone: cleanPhone }),
    })

    const data = await res.json()

    if (!data.exists) {
      setMessage('No account found with this phone number.')
      return
    }

    const { error } = await supabase.auth.signInWithOtp({
      phone: cleanPhone,
    })

    if (error) {
      setMessage('Unable to send OTP.')
      return
    }

    setStep('otp')
  }

  const resetPassword = async () => {
    const cleanPhone = normalizePhone(phone)

    const { error } = await supabase.auth.verifyOtp({
      phone: cleanPhone,
      token: otp,
      type: 'sms',
    })

    if (error) {
      setMessage('Invalid OTP.')
      return
    }

    await supabase.auth.updateUser({ password })

    router.push('/auth/login')
  }

  return (
    <div className="p-10 space-y-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold">Forgot Password</h1>

      {step === 'phone' && (
        <>
          <input
            className="border p-2 w-full"
            placeholder="+91XXXXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <button
            onClick={sendOtp}
            className="bg-blue-600 text-white p-2 w-full rounded"
          >
            Send OTP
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

          <input
            type="password"
            className="border p-2 w-full"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={resetPassword}
            className="bg-green-600 text-white p-2 w-full rounded"
          >
            Reset Password
          </button>
        </>
      )}

      {message && <p className="text-red-500">{message}</p>}
    </div>
  )
}
