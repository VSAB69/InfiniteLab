'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import AdminTable from '@/components/admin/AdminTable'
import AdminModal from '@/components/admin/AdminModal'
import AdminFormField from '@/components/admin/AdminFormField'

export default function ParentTestsPage() {
  const supabase = createClient()

  const [parents, setParents] = useState<any[]>([])
  const [tests, setTests] = useState<any[]>([])

  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    home_collection_available: false,
    selectedTests: [] as string[],
  })

  const fetchData = async () => {
    const { data: parentData } = await supabase
      .from('parent_tests')
      .select('*')
      .order('created_at', { ascending: false })

    const { data: testData } = await supabase
      .from('tests')
      .select('*')

    setParents(parentData || [])
    setTests(testData || [])
  }

  useEffect(() => {
    fetchData()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({
      name: '',
      description: '',
      price: '',
      category: '',
      home_collection_available: false,
      selectedTests: [],
    })
    setShowModal(true)
  }

  const openEdit = async (parent: any) => {
    const { data } = await supabase
      .from('parent_test_items')
      .select('test_id')
      .eq('parent_test_id', parent.id)

    setEditing(parent)
    setForm({
      name: parent.name,
      description: parent.description || '',
      price: parent.price,
      category: parent.category || '',
      home_collection_available: parent.home_collection_available,
      selectedTests: data?.map((i) => i.test_id) || [],
    })
    setShowModal(true)
  }

  const saveParent = async () => {
    if (!form.name || !form.price) return

    let parentId = editing?.id

    if (editing) {
      await supabase
        .from('parent_tests')
        .update({
          name: form.name,
          description: form.description,
          price: Number(form.price),
          category: form.category,
          home_collection_available: form.home_collection_available,
        })
        .eq('id', editing.id)
    } else {
      const { data } = await supabase
        .from('parent_tests')
        .insert({
          name: form.name,
          description: form.description,
          price: Number(form.price),
          category: form.category,
          home_collection_available: form.home_collection_available,
        })
        .select()
        .single()

      parentId = data.id
    }

    await supabase
      .from('parent_test_items')
      .delete()
      .eq('parent_test_id', parentId)

    if (form.selectedTests.length > 0) {
      await supabase.from('parent_test_items').insert(
        form.selectedTests.map((testId) => ({
          parent_test_id: parentId,
          test_id: testId,
        }))
      )
    }

    setShowModal(false)
    fetchData()
  }

  const deleteParent = async (id: string) => {
    await supabase.from('parent_tests').delete().eq('id', id)
    fetchData()
  }

  const toggleTest = (id: string) => {
    setForm((prev) => ({
      ...prev,
      selectedTests: prev.selectedTests.includes(id)
        ? prev.selectedTests.filter((t) => t !== id)
        : [...prev.selectedTests, id],
    }))
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Parent Tests
        </h1>

        <button
          onClick={openCreate}
          className="bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800 transition"
        >
          + Add Parent Test
        </button>
      </div>

      <AdminTable
        headers={[
          'Name',
          'Category',
          'Price',
          'Home',
          'Actions',
        ]}
      >
        {parents.map((parent) => (
          <tr
            key={parent.id}
            className="border-t hover:bg-gray-50 transition"
          >
            <td className="px-6 py-4 text-sm font-medium">
              {parent.name}
            </td>

            <td className="px-6 py-4 text-sm">
              {parent.category}
            </td>

            <td className="px-6 py-4 text-sm">
              ₹ {parent.price}
            </td>

            <td className="px-6 py-4 text-sm">
              {parent.home_collection_available ? 'Yes' : 'No'}
            </td>

            <td className="px-6 py-4 text-sm space-x-3">
              <button
                onClick={() => openEdit(parent)}
                className="text-blue-600 hover:underline"
              >
                Edit
              </button>

              <button
                onClick={() =>
                  deleteParent(parent.id)
                }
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
          title={
            editing
              ? 'Edit Parent Test'
              : 'Create Parent Test'
          }
          onClose={() => setShowModal(false)}
        >
          <div className="space-y-4">
            <AdminFormField label="Name">
              <input
                className="border p-2 w-full rounded"
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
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

            <AdminFormField label="Price">
              <input
                type="number"
                step="0.01"
                className="border p-2 w-full rounded"
                value={form.price}
                onChange={(e) =>
                  setForm({
                    ...form,
                    price: e.target.value,
                  })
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

            <AdminFormField label="Assign Tests">
              <div className="max-h-40 overflow-y-auto border rounded p-2 space-y-2">
                {tests.map((test) => (
                  <label
                    key={test.id}
                    className="flex items-center space-x-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={form.selectedTests.includes(
                        test.id
                      )}
                      onChange={() =>
                        toggleTest(test.id)
                      }
                    />
                    <span>{test.name}</span>
                  </label>
                ))}
              </div>
            </AdminFormField>

            <button
              onClick={saveParent}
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
