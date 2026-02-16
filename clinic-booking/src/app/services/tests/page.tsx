import { createClient } from "@/lib/supabase/server"
import { addTestToCart } from "../actions"

export default async function TestsPage() {
  const supabase = await createClient()

  const { data: tests } = await supabase
    .from("tests")
    .select("*")
    .order("category")

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Individual Tests</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tests?.map((test) => (
          <div
            key={test.id}
            className="bg-white border rounded-xl shadow-sm p-6 hover:shadow-md transition"
          >
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold">{test.name}</h2>
              <span className="text-blue-600 font-bold">
                ₹{test.price}
              </span>
            </div>

            <p className="text-sm text-gray-500 mb-2">
              Category: {test.category}
            </p>

            {test.note && (
              <p className="text-sm text-gray-600 mb-2">
                Note: {test.note}
              </p>
            )}

            {test.home_collection_available && (
              <span className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full mb-3">
                Home Collection Available
              </span>
            )}

            {/* PROPER SERVER ACTION FORM */}
            <form action={addTestToCart}>
              <input
                type="hidden"
                name="itemId"
                value={test.id}
              />

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Add to Cart
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  )
}
