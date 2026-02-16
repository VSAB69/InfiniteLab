import { createClient } from "@/lib/supabase/server";
import { addToCart } from "../actions";

export default async function ParentTestsPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("parent_tests")
    .select(`
      *,
      parent_test_items(
        tests(name)
      )
    `);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Parent Tests</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data?.map((parent) => (
          <div
            key={parent.id}
            className="bg-white border rounded-xl shadow-sm p-6"
          >
            <div className="flex justify-between mb-3">
              <h2 className="text-lg font-semibold">
                {parent.name}
              </h2>
              <span className="text-blue-600 font-bold">
                ₹{parent.price}
              </span>
            </div>

            <p className="text-sm text-gray-500 mb-3">
              Category: {parent.category}
            </p>

            <ul className="text-sm text-gray-600 list-disc ml-4 mb-4">
              {parent.parent_test_items?.map((item: any, i: number) => (
                <li key={i}>{item.tests?.name}</li>
              ))}
            </ul>

            {/* ADD TO CART BUTTON (WIRED) */}
            <form
              action={async () => {
                "use server";
                await addToCart("parent_test", parent.id);
              }}
            >
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
              >
                Add to Cart
              </button>
            </form>

          </div>
        ))}
      </div>
    </div>
  );
}
