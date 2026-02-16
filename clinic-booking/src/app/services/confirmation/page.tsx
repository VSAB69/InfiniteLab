import { createClient } from "@/lib/supabase/server"
import { createBooking } from "./actions"

export default async function ConfirmationPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return <div>Please login.</div>

  /* =====================================
     FETCH SLOT SELECTION
  ===================================== */

  const { data: selection } = await supabase
    .from("booking_selections")
    .select("*")
    .eq("user_id", user.id)
    .single()

  if (!selection) {
    return (
      <div className="p-10 text-red-500">
        No slot selected. Please go back and choose a time slot.
      </div>
    )
  }

  const parsedHome =
    selection.home_slot_date && selection.home_slot_time
      ? [selection.home_slot_date, selection.home_slot_time]
      : null

  const parsedClinic =
    selection.clinic_slot_date && selection.clinic_slot_time
      ? [selection.clinic_slot_date, selection.clinic_slot_time]
      : null

  /* =====================================
     FETCH CART
  ===================================== */

  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .single()

  if (!cart) return <div>No cart found.</div>

  const { data: cartItems } = await supabase
    .from("cart_items")
    .select(`
      *,
      cart_item_patients (
        id,
        patient_id,
        patients (
          id,
          full_name
        )
      )
    `)
    .eq("cart_id", cart.id)

  if (!cartItems || cartItems.length === 0)
    return <div>Cart empty.</div>

  /* =====================================
     ENRICH ITEMS
  ===================================== */

  const enriched = await Promise.all(
    cartItems.map(async (item) => {
      const table =
        item.item_type === "test"
          ? "tests"
          : item.item_type === "parent_test"
          ? "parent_tests"
          : "packages"

      const { data } = await supabase
        .from(table)
        .select("name")
        .eq("id", item.item_id)
        .single()

      const quantity = item.cart_item_patients?.length || 0
      const total = quantity * Number(item.price_at_add)

      return {
        ...item,
        name: data?.name || "Item",
        quantity,
        total,
      }
    })
  )

  const subtotal = enriched.reduce(
    (sum, item) => sum + item.total,
    0
  )

  /* =====================================
     RENDER
  ===================================== */

  return (
    <div className="max-w-5xl mx-auto py-10 space-y-10">
      <h1 className="text-3xl font-semibold">
        Confirm Your Booking
      </h1>

      {/* ITEMS */}
      <div className="space-y-6">
        {enriched.map((item) => (
          <div
            key={item.id}
            className="bg-white p-6 rounded-xl border shadow-sm"
          >
            <div className="flex justify-between">
              <div>
                <p className="font-medium text-lg">
                  {item.name}
                </p>
                <p className="text-sm text-gray-500 capitalize">
                  {item.collection_type}
                </p>
              </div>

              <div className="text-right">
                <p>
                  ₹{item.price_at_add} × {item.quantity}
                </p>
                <p className="font-semibold text-blue-600">
                  ₹{item.total}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-sm font-medium">
                Patients:
              </p>
              <ul className="text-sm text-gray-600 list-disc ml-5">
                {item.cart_item_patients.map((p: any) => (
                  <li key={p.id}>
                    {p.patients.full_name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* SLOT DETAILS */}
      <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
        <h2 className="text-xl font-semibold">
          Selected Slots
        </h2>

        {parsedHome && (
          <p>
            <strong>Home Collection:</strong>{" "}
            {new Date(parsedHome[0]).toLocaleDateString("en-IN")}{" "}
            at {parsedHome[1].slice(0, 5)}
          </p>
        )}

        {parsedClinic && (
          <p>
            <strong>Clinic Visit:</strong>{" "}
            {new Date(parsedClinic[0]).toLocaleDateString("en-IN")}{" "}
            at {parsedClinic[1].slice(0, 5)}
          </p>
        )}
      </div>

      {/* TOTAL */}
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <div className="flex justify-between text-xl font-semibold">
          <span>Total</span>
          <span>₹{subtotal}</span>
        </div>
      </div>

      {/* BOOK BUTTON */}
      <form
        action={async () => {
          "use server"
          await createBooking()
        }}
      >
        <button
          type="submit"
          className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition"
        >
          Book Now
        </button>
      </form>
    </div>
  )
}
