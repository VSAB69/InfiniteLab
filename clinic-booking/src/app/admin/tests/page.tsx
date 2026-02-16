'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import AdminTable from '@/components/admin/AdminTable'
import AdminModal from '@/components/admin/AdminModal'
import AdminFormField from '@/components/admin/AdminFormField'

export default function AdminTestsPage() {
  const supabase = createClient()

  const [tests, setTests] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)

  const [form, setForm] = useState({
    name: '',
    description: '',
    note: '',
    price: '',
    category: '',
    home_collection_available: false,
  })

  const fetchTests = async () => {
    const { data } = await supabase
      .from('tests')
      .select('*')
      .order('created_at', { ascending: false })

    setTests(data || [])
  }

  useEffect(() => {
    fetchTests()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({
      name: '',
      description: '',
      note: '',
      price: '',
      category: '',
      home_collection_available: false,
    })
    setShowModal(true)
  }

  const openEdit = (test: any) => {
    setEditing(test)
    setForm({
      name: test.name,
      description: test.description || '',
      note: test.note || '',
      price: test.price,
      category: test.category || '',
      home_collection_available: test.home_collection_available,
    })
    setShowModal(true)
  }

  const saveTest = async () => {
    if (!form.name || !form.price) return

    if (editing) {
      await supabase
        .from('tests')
        .update({ ...form, price: Number(form.price) })
        .eq('id', editing.id)
    } else {
      await supabase
        .from('tests')
        .insert({ ...form, price: Number(form.price) })
    }

    setShowModal(false)
    fetchTests()
  }

  const deleteTest = async (id: string) => {
    await supabase.from('tests').delete().eq('id', id)
    fetchTests()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Individual Tests
        </h1>

        <button
          onClick={openCreate}
          className="bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800 transition"
        >
          + Add Test
        </button>
      </div>

      <AdminTable
        headers={['Name', 'Category', 'Price', 'Home', 'Actions']}
      >
        {tests.map((test) => (
          <tr key={test.id} className="border-t hover:bg-gray-50 transition">
            <td className="px-6 py-4 text-sm">
              <div className="font-medium">{test.name}</div>
              <div className="text-xs text-gray-500">
                {test.note}
              </div>
            </td>

            <td className="px-6 py-4 text-sm">
              {test.category}
            </td>

            <td className="px-6 py-4 text-sm">
              ₹ {test.price}
            </td>

            <td className="px-6 py-4 text-sm">
              {test.home_collection_available ? 'Yes' : 'No'}
            </td>

            <td className="px-6 py-4 text-sm space-x-3">
              <button
                onClick={() => openEdit(test)}
                className="text-blue-600 hover:underline"
              >
                Edit
              </button>

              <button
                onClick={() => deleteTest(test.id)}
                className="text-red-600 hover:underline"
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </AdminTable>

      {showModal && (
        <AdminModal
          title={editing ? 'Edit Test' : 'Create Test'}
          onClose={() => setShowModal(false)}
        >
          <div className="space-y-4">
            <AdminFormField label="Name">
              <input
                className="border p-2 w-full rounded"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </AdminFormField>

            <AdminFormField label="Description">
              <textarea
                className="border p-2 w-full rounded"
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
              />
            </AdminFormField>

            <AdminFormField label="Note">
              <input
                className="border p-2 w-full rounded"
                value={form.note}
                onChange={(e) =>
                  setForm({ ...form, note: e.target.value })
                }
              />
            </AdminFormField>

            <AdminFormField label="Price">
              <input
                type="number"
                step="0.01"
                className="border p-2 w-full rounded"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
              />
            </AdminFormField>

            <AdminFormField label="Category">
              <input
                className="border p-2 w-full rounded"
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value,
                  })
                }
              />
            </AdminFormField>

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={form.home_collection_available}
                onChange={(e) =>
                  setForm({
                    ...form,
                    home_collection_available:
                      e.target.checked,
                  })
                }
              />
              <span>Home Collection Available</span>
            </label>

            <button
              onClick={saveTest}
              className="bg-black text-white px-4 py-2 rounded-lg w-full"
            >
              Save
            </button>
          </div>
        </AdminModal>
      )}
    </div>
  )
}
