import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"

export default async function BookingDetails({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params  // ✅ IMPORTANT FIX

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return <div>Please login.</div>

  /* =====================================
     FETCH BOOKING
  ===================================== */

  const { data: booking } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!booking) notFound()

  /* =====================================
     FETCH BOOKING ITEMS
  ===================================== */

  const { data: bookingItems } = await supabase
    .from("booking_items")
    .select(`
      *,
      booking_item_patients (
        id,
        patient_name_snapshot
      )
    `)
    .eq("booking_id", booking.id)

  return (
    <div className="max-w-5xl mx-auto py-10 space-y-10">
      <h1 className="text-3xl font-semibold">
        Booking Details
      </h1>

      <div className="bg-white p-6 rounded-xl border shadow-sm space-y-2">
        <p>
          <strong>Reference:</strong> {booking.booking_reference}
        </p>

        {booking.home_slot_date && (
          <p>
            <strong>Home Collection:</strong>{" "}
            {new Date(booking.home_slot_date).toLocaleDateString("en-IN")}{" "}
            at {booking.home_slot_time?.slice(0, 5)}
          </p>
        )}

        {booking.clinic_slot_date && (
          <p>
            <strong>Clinic Visit:</strong>{" "}
            {new Date(booking.clinic_slot_date).toLocaleDateString("en-IN")}{" "}
            at {booking.clinic_slot_time?.slice(0, 5)}
          </p>
        )}

        <p className="text-xl font-semibold">
          Total Paid: ₹{booking.subtotal}
        </p>
      </div>

      <div className="space-y-6">
        {bookingItems?.map((item) => (
          <div
            key={item.id}
            className="bg-white p-6 rounded-xl border shadow-sm"
          >
            <div className="flex justify-between">
              <div>
                <p className="font-medium text-lg">
                  {item.item_name}
                </p>
                <p className="text-sm text-gray-500 capitalize">
                  {item.collection_type}
                </p>
              </div>

              <div className="text-right">
                <p>
                  ₹{item.price_per_unit} × {item.quantity}
                </p>
                <p className="font-semibold text-blue-600">
                  ₹{item.total_price}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-sm font-medium">
                Patients:
              </p>
              <ul className="text-sm text-gray-600 list-disc ml-5">
                {item.booking_item_patients?.map((p: any) => (
                  <li key={p.id}>
                    {p.patient_name_snapshot}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
