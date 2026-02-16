import { createClient } from "@/lib/supabase/server"
import { getAvailableSlots } from "@/lib/slots/getAvailableSlots"
import TimeSlotSelector from "./TimeSlotSelector"
import { saveSlotSelection } from "./actions"

export default async function TimeSlotsPage() {
  const supabase = await createClient()

  /* =====================================
     AUTH
  ===================================== */

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return <div>Please login.</div>

  /* =====================================
     GET CART
  ===================================== */

  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .single()

  if (!cart) return <div>No cart found.</div>

  const { data: cartItems } = await supabase
    .from("cart_items")
    .select("*")
    .eq("cart_id", cart.id)

  if (!cartItems || cartItems.length === 0)
    return <div>Cart empty.</div>

  /* =====================================
     DETERMINE SLOT REQUIREMENTS
  ===================================== */

  const needsHome = cartItems.some(
    (item) => item.collection_type === "home"
  )

  const needsClinic = cartItems.some(
    (item) => item.collection_type === "clinic"
  )

  if (!needsHome && !needsClinic) {
    return <div>No slot required.</div>
  }

  /* =====================================
     FETCH AVAILABLE SLOTS
  ===================================== */

  const homeSlots = needsHome
    ? await getAvailableSlots("home")
    : {}

  const clinicSlots = needsClinic
    ? await getAvailableSlots("clinic")
    : {}

  /* =====================================
     RENDER
  ===================================== */

  return (
    <div className="max-w-5xl mx-auto py-10 space-y-12">
      <h1 className="text-3xl font-semibold">
        Select Time Slots
      </h1>

      {/* 🔥 IMPORTANT: use server action */}
      <form action={saveSlotSelection}>
        {needsHome && (
          <TimeSlotSelector
            title="Home Collection"
            slotType="home"
            slots={homeSlots}
          />
        )}

        {needsClinic && (
          <TimeSlotSelector
            title="Clinic Visit"
            slotType="clinic"
            slots={clinicSlots}
          />
        )}

        <button
          type="submit"
          className="mt-10 w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Proceed to Confirmation
        </button>
      </form>
    </div>
  )
}
