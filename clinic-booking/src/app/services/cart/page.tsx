import { createClient } from "@/lib/supabase/server"
import {
  updateCollectionType,
  addCartItemPatient,
  removeCartItemPatient,
  removeCartItem,
} from "./actions"

export default async function CartPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return <div>Please login.</div>

  /* ================================
     GET CART
  ================================= */

  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .single()

  if (!cart)
    return (
      <div className="p-10">
        <h1 className="text-2xl font-semibold">Cart</h1>
        <p>Your cart is empty.</p>
      </div>
    )

  /* ================================
     GET CART ITEMS + PATIENTS
  ================================= */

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

  const { data: patients } = await supabase
    .from("patients")
    .select("id, full_name")
    .eq("profile_id", user.id)

  /* ================================
     ENRICH WITH LIVE AVAILABILITY
  ================================= */

  const itemsWithLiveData = await Promise.all(
    (cartItems || []).map(async (item) => {
      const table =
        item.item_type === "test"
          ? "tests"
          : item.item_type === "parent_test"
          ? "parent_tests"
          : "packages"

      const { data } = await supabase
        .from(table)
        .select("name, home_collection_available")
        .eq("id", item.item_id)
        .single()

      const quantity = item.cart_item_patients?.length || 0
      const itemTotal = quantity * Number(item.price_at_add)

      return {
        ...item,
        itemName: data?.name,
        homeAvailable: data?.home_collection_available ?? false,
        quantity,
        itemTotal,
        // 🔥 IMPORTANT FIX
        effectiveCollectionType:
          item.collection_type || "clinic",
      }
    })
  )

  const cartTotal =
    itemsWithLiveData.reduce(
      (sum, item) => sum + item.itemTotal,
      0
    ) || 0

  const hasUnassigned = itemsWithLiveData.some(
    (item) => item.quantity === 0
  )

  /* ================================
     RENDER
  ================================= */

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-8">
      <h1 className="text-3xl font-semibold">Your Cart</h1>

      <div className="space-y-6">
        {itemsWithLiveData.map((item) => (
          <div
            key={item.id}
            className="bg-white p-6 rounded-xl border shadow-sm"
          >
            {/* HEADER */}
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="font-medium text-lg">
                  {item.itemName}
                </p>
                <p className="text-sm text-gray-500 capitalize">
                  {item.item_type.replace("_", " ")}
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm text-gray-500">
                  ₹{item.price_at_add} × {item.quantity}
                </p>
                <p className="text-lg font-bold text-blue-600">
                  ₹{item.itemTotal}
                </p>
              </div>
            </div>

            {/* QUANTITY */}
            <div className="mb-4">
              <span className="text-sm font-medium">
                Quantity:{" "}
                <span className="text-blue-600 font-semibold">
                  {item.quantity}
                </span>
              </span>
            </div>

            {/* ================================
               COLLECTION TYPE
            ================================= */}

            <div className="mb-4">
              {item.homeAvailable ? (
                <form
                  action={async (formData) => {
                    "use server"
                    await updateCollectionType(
                      item.id,
                      formData.get("collection") as
                        | "home"
                        | "clinic"
                    )
                  }}
                  className="flex items-center gap-3"
                >
                  <label className="text-sm font-medium">
                    Collection Type:
                  </label>

                  {/* 🔥 FIXED SELECT */}
                  <select
                    name="collection"
                    key={item.effectiveCollectionType}
                    defaultValue={
                      item.effectiveCollectionType
                    }
                    className="border rounded p-2"
                  >
                    <option value="home">
                      Home Collection
                    </option>
                    <option value="clinic">
                      Clinic Visit
                    </option>
                  </select>

                  <button
                    type="submit"
                    className="text-sm text-blue-600"
                  >
                    Save
                  </button>
                </form>
              ) : (
                <p className="text-sm text-red-600 font-medium">
                  Clinic visit mandatory
                </p>
              )}
            </div>

            {/* ================================
               PATIENT MANAGEMENT
            ================================= */}

            <div className="mb-4">
              <p className="text-sm font-medium mb-2">
                Assigned Patients
              </p>

              {item.cart_item_patients?.length > 0 ? (
                <div className="space-y-2 mb-3">
                  {item.cart_item_patients.map((p: any) => (
                    <div
                      key={p.id}
                      className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded"
                    >
                      <span>{p.patients.full_name}</span>

                      <form
                        action={async () => {
                          "use server"
                          await removeCartItemPatient(p.id)
                        }}
                      >
                        <button
                          type="submit"
                          className="text-xs text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-red-500 mb-2">
                  No patient assigned
                </p>
              )}

              <form
                action={async (formData) => {
                  "use server"
                  await addCartItemPatient(
                    item.id,
                    formData.get("patient") as string
                  )
                }}
                className="flex gap-2"
              >
                <select
                  name="patient"
                  className="flex-1 border rounded-lg p-2"
                >
                  <option value="">Select Patient</option>
                  {patients?.map((patient) => (
                    <option
                      key={patient.id}
                      value={patient.id}
                    >
                      {patient.full_name}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 rounded-lg"
                >
                  Add
                </button>
              </form>
            </div>

            {/* REMOVE */}
            <form
              action={async () => {
                "use server"
                await removeCartItem(item.id)
              }}
            >
              <button
                type="submit"
                className="text-sm text-red-600 hover:underline"
              >
                Remove Item
              </button>
            </form>
          </div>
        ))}
      </div>

      {/* SUMMARY */}

      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <div className="flex justify-between text-xl font-semibold">
          <span>Total</span>
          <span>₹{cartTotal}</span>
        </div>

        <form action="/services/timeslots">
          <button
            disabled={hasUnassigned}
            className={`mt-6 w-full py-3 rounded-lg text-white font-medium ${
              hasUnassigned
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            Proceed to Choose Time Slots
          </button>
        </form>

        {hasUnassigned && (
          <p className="text-sm text-red-500 mt-2">
            Please assign at least one patient to each item.
          </p>
        )}
      </div>
    </div>
  )
}
