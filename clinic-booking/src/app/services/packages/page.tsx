import { createClient } from "@/lib/supabase/server"
import { addToCart } from "../actions"

export default async function PackagesPage() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("packages")
    .select(`
      id,
      name,
      category,
      price,
      home_collection_available,
      package_test_items (
        test_id,
        tests (
          id,
          name
        )
      ),
      package_parent_items (
        parent_test_id,
        parent_tests (
          id,
          name
        )
      )
    `)

  if (error) {
    throw new Error(error.message)
  }

  const packages = data ?? []

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">
        Health Packages
      </h1>

      {packages.length === 0 && (
        <div className="text-gray-500">
          No packages available.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {packages.map((pkg: any) => (
          <div
            key={pkg.id}
            className="bg-white p-6 rounded-xl shadow-sm border"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {pkg.name}
                </h2>
                <p className="text-sm text-gray-500">
                  {pkg.category}
                </p>
              </div>

              <div className="text-xl font-bold text-blue-600">
                ₹{pkg.price}
              </div>
            </div>

            {pkg.home_collection_available && (
              <div className="inline-block text-xs bg-green-100 text-green-700 px-2 py-1 rounded mb-3">
                Home Collection Available
              </div>
            )}

            <div className="mt-4">
              <p className="text-sm font-medium mb-2">
                Included Tests:
              </p>

              <ul className="text-sm text-gray-600 space-y-1">
                {pkg.package_test_items?.map((item: any) => (
                  <li key={item.tests.id}>
                    • {item.tests.name}
                  </li>
                ))}

                {pkg.package_parent_items?.map((item: any) => (
                  <li key={item.parent_tests.id}>
                    • {item.parent_tests.name}
                  </li>
                ))}
              </ul>
            </div>

            {/* ADD TO CART BUTTON (WIRED) */}
            <div className="mt-6">
              <form
                action={async () => {
                  "use server"
                  await addToCart("package", pkg.id)
                }}
              >
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition"
                >
                  Add to Cart
                </button>
              </form>
            </div>

          </div>
        ))}
      </div>
    </div>
  )
}
