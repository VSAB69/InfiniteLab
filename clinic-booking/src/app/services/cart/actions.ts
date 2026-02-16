"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

/* =====================================
   UPDATE COLLECTION TYPE
===================================== */

export async function updateCollectionType(
  cartItemId: string,
  collectionType: "home" | "clinic"
) {
  const supabase = await createClient()

  await supabase
    .from("cart_items")
    .update({ collection_type: collectionType })
    .eq("id", cartItemId)

  revalidatePath("/services/cart")
}

/* =====================================
   REMOVE CART ITEM
===================================== */

export async function removeCartItem(cartItemId: string) {
  const supabase = await createClient()

  await supabase
    .from("cart_items")
    .delete()
    .eq("id", cartItemId)

  revalidatePath("/services/cart")
}

/* =====================================
   PATIENT MANAGEMENT
===================================== */

export async function addCartItemPatient(
  cartItemId: string,
  patientId: string
) {
  const supabase = await createClient()
  if (!patientId) return

  await supabase.from("cart_item_patients").insert({
    cart_item_id: cartItemId,
    patient_id: patientId,
  })

  revalidatePath("/services/cart")
}

export async function removeCartItemPatient(
  cartItemPatientId: string
) {
  const supabase = await createClient()

  await supabase
    .from("cart_item_patients")
    .delete()
    .eq("id", cartItemPatientId)

  revalidatePath("/services/cart")
}
