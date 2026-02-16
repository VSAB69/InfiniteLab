"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function createBooking() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error("Unauthorized")

  /* =====================================
     FETCH SAVED SLOT SELECTION
  ===================================== */

  const { data: selection } = await supabase
    .from("booking_selections")
    .select("*")
    .eq("user_id", user.id)
    .single()

  if (!selection)
    throw new Error("No slot selected")

  const parsedHome =
    selection.home_slot_date &&
    selection.home_slot_time
      ? [
          selection.home_slot_date,
          selection.home_slot_time,
        ]
      : null

  const parsedClinic =
    selection.clinic_slot_date &&
    selection.clinic_slot_time
      ? [
          selection.clinic_slot_date,
          selection.clinic_slot_time,
        ]
      : null

  /* =====================================
     FETCH CART
  ===================================== */

  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .single()

  if (!cart) throw new Error("Cart missing")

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
    throw new Error("Cart empty")

  /* =====================================
     CALCULATE TOTAL
  ===================================== */

  let subtotal = 0

  for (const item of cartItems) {
    const quantity =
      item.cart_item_patients?.length || 0
    subtotal +=
      quantity * Number(item.price_at_add)
  }

  /* =====================================
     GENERATE BOOKING REFERENCE
  ===================================== */

  const bookingRef =
    "CLINIC-" +
    new Date().getFullYear() +
    "-" +
    Math.floor(1000 + Math.random() * 9000)

  /* =====================================
     CREATE BOOKING
  ===================================== */

  const { data: booking, error } =
    await supabase
      .from("bookings")
      .insert({
        user_id: user.id,
        booking_reference: bookingRef,
        home_slot_date: parsedHome
          ? parsedHome[0]
          : null,
        home_slot_time: parsedHome
          ? parsedHome[1]
          : null,
        clinic_slot_date: parsedClinic
          ? parsedClinic[0]
          : null,
        clinic_slot_time: parsedClinic
          ? parsedClinic[1]
          : null,
        subtotal,
      })
      .select()
      .single()

  if (error || !booking)
    throw new Error("Booking failed")

  /* =====================================
     INSERT BOOKING ITEMS
  ===================================== */

  for (const item of cartItems) {
    const quantity =
      item.cart_item_patients?.length || 0

    const total =
      quantity * Number(item.price_at_add)

    const { data: source } = await supabase
      .from(
        item.item_type === "test"
          ? "tests"
          : item.item_type === "parent_test"
          ? "parent_tests"
          : "packages"
      )
      .select("name")
      .eq("id", item.item_id)
      .single()

    const { data: bookingItem } =
      await supabase
        .from("booking_items")
        .insert({
          booking_id: booking.id,
          item_type: item.item_type,
          item_id: item.item_id,
          item_name: source?.name,
          collection_type: item.collection_type,
          price_per_unit: item.price_at_add,
          quantity,
          total_price: total,
        })
        .select()
        .single()

    for (const p of item.cart_item_patients) {
      await supabase
        .from("booking_item_patients")
        .insert({
          booking_item_id: bookingItem.id,
          patient_id: p.patient_id,
          patient_name_snapshot:
            p.patients.full_name,
        })
    }
  }

  /* =====================================
     CLEAR CART + SELECTION
  ===================================== */

  await supabase
    .from("cart_items")
    .delete()
    .eq("cart_id", cart.id)

  await supabase
    .from("carts")
    .delete()
    .eq("id", cart.id)

  await supabase
    .from("booking_selections")
    .delete()
    .eq("user_id", user.id)

  /* =====================================
     REDIRECT
  ===================================== */

  redirect(`/services/bookings/${booking.id}`)
}
