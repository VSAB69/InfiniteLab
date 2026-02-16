"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import AdminTable from "@/components/admin/AdminTable";
import AdminModal from "@/components/admin/AdminModal";
import AdminFormField from "@/components/admin/AdminFormField";


interface Test {
  id: string;
  name: string;
}

interface ParentTest {
  id: string;
  name: string;
}

interface Package {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  home_collection_available: boolean;
}

export default function AdminPackagesPage() {
  const supabase = createClient();

  const [packages, setPackages] = useState<Package[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [parentTests, setParentTests] = useState<ParentTest[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Package | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    home_collection_available: false,
    selectedTests: [] as string[],
    selectedParentTests: [] as string[],
  });

  // ================= FETCH DATA =================

  async function fetchData() {
    const { data: pkg } = await supabase.from("packages").select("*").order("created_at", { ascending: false });
    const { data: t } = await supabase.from("tests").select("id,name");
    const { data: pt } = await supabase.from("parent_tests").select("id,name");

    setPackages(pkg || []);
    setTests(t || []);
    setParentTests(pt || []);
  }

  useEffect(() => {
    fetchData();
  }, []);

  // ================= OPEN MODAL =================

  async function openCreate() {
    setEditing(null);
    setForm({
      name: "",
      description: "",
      price: "",
      category: "",
      home_collection_available: false,
      selectedTests: [],
      selectedParentTests: [],
    });
    setShowModal(true);
  }

  async function openEdit(pkg: Package) {
    setEditing(pkg);

    const { data: testItems } = await supabase
      .from("package_test_items")
      .select("test_id")
      .eq("package_id", pkg.id);

    const { data: parentItems } = await supabase
      .from("package_parent_items")
      .select("parent_test_id")
      .eq("package_id", pkg.id);

    setForm({
      name: pkg.name,
      description: pkg.description || "",
      price: pkg.price,
      category: pkg.category || "",
      home_collection_available: pkg.home_collection_available,
      selectedTests: testItems?.map((t) => t.test_id) || [],
      selectedParentTests: parentItems?.map((p) => p.parent_test_id) || [],
    });

    setShowModal(true);
  }

  // ================= SAVE =================

  async function handleSubmit() {
    let packageId = editing?.id;

    if (editing) {
      await supabase
        .from("packages")
        .update({
          name: form.name,
          description: form.description,
          price: form.price,
          category: form.category,
          home_collection_available: form.home_collection_available,
        })
        .eq("id", editing.id);
    } else {
      const { data } = await supabase
        .from("packages")
        .insert({
          name: form.name,
          description: form.description,
          price: form.price,
          category: form.category,
          home_collection_available: form.home_collection_available,
        })
        .select()
        .single();

      packageId = data?.id;
    }

    if (!packageId) return;

    // Clear old mappings
    await supabase.from("package_test_items").delete().eq("package_id", packageId);
    await supabase.from("package_parent_items").delete().eq("package_id", packageId);

    // Insert new test mappings
    if (form.selectedTests.length > 0) {
      await supabase.from("package_test_items").insert(
        form.selectedTests.map((id) => ({
          package_id: packageId,
          test_id: id,
        }))
      );
    }

    // Insert new parent mappings
    if (form.selectedParentTests.length > 0) {
      await supabase.from("package_parent_items").insert(
        form.selectedParentTests.map((id) => ({
          package_id: packageId,
          parent_test_id: id,
        }))
      );
    }

    setShowModal(false);
    fetchData();
  }

  async function deletePackage(id: string) {
    await supabase.from("packages").delete().eq("id", id);
    fetchData();
  }

  // ================= RENDER =================

  return (
    <div className="space-y-6">
      <AdminTable
        title="Packages"
        headers={["Name", "Category", "Price", "Home", "Actions"]}
        onAdd={openCreate}
      >
        {packages.map((pkg) => (
          <tr key={pkg.id} className="border-b">
            <td className="px-6 py-4">{pkg.name}</td>
            <td className="px-6 py-4">{pkg.category}</td>
            <td className="px-6 py-4">₹{pkg.price}</td>
            <td className="px-6 py-4">
              {pkg.home_collection_available ? "Yes" : "No"}
            </td>
            <td className="px-6 py-4 space-x-3">
              <button onClick={() => openEdit(pkg)} className="text-blue-600">Edit</button>
              <button onClick={() => deletePackage(pkg.id)} className="text-red-600">Delete</button>
            </td>
          </tr>
        ))}
      </AdminTable>

      {showModal && (
        <AdminModal
          title={editing ? "Edit Package" : "Create Package"}
          onClose={() => setShowModal(false)}
        >
          <div className="space-y-4">
            <AdminFormField label="Name">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border p-2 rounded"
              />
            </AdminFormField>

            <AdminFormField label="Description">
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border p-2 rounded"
              />
            </AdminFormField>

            <AdminFormField label="Price">
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full border p-2 rounded"
              />
            </AdminFormField>

            <AdminFormField label="Category">
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full border p-2 rounded"
              />
            </AdminFormField>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={form.home_collection_available}
                onChange={(e) =>
                  setForm({ ...form, home_collection_available: e.target.checked })
                }
              />
              <label>Home Collection Available</label>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Assign Individual Tests</h3>
              {tests.map((test) => (
                <div key={test.id}>
                  <input
                    type="checkbox"
                    checked={form.selectedTests.includes(test.id)}
                    onChange={(e) => {
                      const updated = e.target.checked
                        ? [...form.selectedTests, test.id]
                        : form.selectedTests.filter((id) => id !== test.id);
                      setForm({ ...form, selectedTests: updated });
                    }}
                  />
                  <label className="ml-2">{test.name}</label>
                </div>
              ))}
            </div>

            <div>
              <h3 className="font-semibold mb-2">Assign Parent Tests</h3>
              {parentTests.map((pt) => (
                <div key={pt.id}>
                  <input
                    type="checkbox"
                    checked={form.selectedParentTests.includes(pt.id)}
                    onChange={(e) => {
                      const updated = e.target.checked
                        ? [...form.selectedParentTests, pt.id]
                        : form.selectedParentTests.filter((id) => id !== pt.id);
                      setForm({ ...form, selectedParentTests: updated });
                    }}
                  />
                  <label className="ml-2">{pt.name}</label>
                </div>
              ))}
            </div>

            <button
              onClick={handleSubmit}
              className="bg-black text-white px-4 py-2 rounded"
            >
              Save Package
            </button>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
