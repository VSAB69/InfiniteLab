'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function PatientsPage() {
  const supabase = createClient()

  const [patients, setPatients] = useState<any[]>([])

  const [form, setForm] = useState({
    full_name: '',
    date_of_birth: '',
    gender: '',
    relationship: '',
    phone: '',
  })

  const fetchPatients = async () => {
    const { data } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false })

    setPatients(data || [])
  }

  useEffect(() => {
    fetchPatients()
  }, [])

  const addPatient = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    await supabase.from('patients').insert({
      profile_id: user.id,
      ...form,
      is_primary: false,
    })

    setForm({
      full_name: '',
      date_of_birth: '',
      gender: '',
      relationship: '',
      phone: '',
    })

    fetchPatients()
  }

  const deletePatient = async (id: string) => {
    await supabase.from('patients').delete().eq('id', id)
    fetchPatients()
  }

  return (
    <div className="p-10 space-y-6">
      <h1 className="text-2xl font-bold">Member Patients</h1>

      <div className="space-y-2 border p-4">
        <input
          className="border p-2 w-full"
          placeholder="Full Name"
          value={form.full_name}
          onChange={(e) =>
            setForm({ ...form, full_name: e.target.value })
          }
        />

        <input
          type="date"
          className="border p-2 w-full"
          value={form.date_of_birth}
          onChange={(e) =>
            setForm({ ...form, date_of_birth: e.target.value })
          }
        />

        <select
          className="border p-2 w-full"
          value={form.gender}
          onChange={(e) =>
            setForm({ ...form, gender: e.target.value })
          }
        >
          <option value="">Select Gender</option>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>

        <input
          className="border p-2 w-full"
          placeholder="Relationship"
          value={form.relationship}
          onChange={(e) =>
            setForm({ ...form, relationship: e.target.value })
          }
        />

        <input
          className="border p-2 w-full"
          placeholder="Phone"
          value={form.phone}
          onChange={(e) =>
            setForm({ ...form, phone: e.target.value })
          }
        />

        <button
          onClick={addPatient}
          className="bg-blue-600 text-white p-2 rounded"
        >
          Add Patient
        </button>
      </div>

      <div className="space-y-2">
        {patients.map((p) => (
          <div
            key={p.id}
            className="border p-4 flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">{p.full_name}</p>
              <p className="text-sm text-gray-500">
                {p.relationship} • {p.gender}
              </p>
            </div>

            {!p.is_primary && (
              <button
                onClick={() => deletePatient(p.id)}
                className="text-red-500"
              >
                Delete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
