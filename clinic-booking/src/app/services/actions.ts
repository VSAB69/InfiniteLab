"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

/* =====================================================
   ADD TEST TO CART (FORM ENTRY)
===================================================== */

export async function addTestToCart(formData: FormData) {
  const itemId = formData.get("itemId") as string
  if (!itemId) throw new Error("Invalid test ID")

  await addToCart("test", itemId)
}

/* =====================================================
   CORE ADD TO CART
===================================================== */

export async function addToCart(
  itemType: "test" | "parent_test" | "package",
  itemId: string
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error("Unauthorized")

  /* 1️⃣ Get or create cart */
  const { data: existingCart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle()

  let cartId = existingCart?.id

  if (!cartId) {
    const { data: newCart, error } = await supabase
      .from("carts")
      .insert({ user_id: user.id })
      .select("id")
      .single()

    if (error || !newCart) throw new Error("Failed to create cart")

    cartId = newCart.id
  }

  /* 2️⃣ Fetch price + availability */
  let price = 0
  let homeAvailable = false

  const table =
    itemType === "test"
      ? "tests"
      : itemType === "parent_test"
      ? "parent_tests"
      : "packages"

  const { data, error } = await supabase
    .from(table)
    .select("price, home_collection_available")
    .eq("id", itemId)
    .single()

  if (error || !data) throw new Error("Item not found")

  price = Number(data.price)
  homeAvailable = data.home_collection_available ?? false

  /* 3️⃣ Prevent duplicate */
  const { data: existingItem } = await supabase
    .from("cart_items")
    .select("id")
    .eq("cart_id", cartId)
    .eq("item_type", itemType)
    .eq("item_id", itemId)
    .maybeSingle()

  if (existingItem) {
    redirect("/services/cart")
  }

  /* 4️⃣ Insert */
  const { error: insertError } = await supabase
    .from("cart_items")
    .insert({
      cart_id: cartId,
      item_type: itemType,
      item_id: itemId,
      price_at_add: price,
      collection_type: homeAvailable ? "home" : "clinic",
    })

  if (insertError) {
    console.error(insertError)
    throw new Error("Failed to add item to cart")
  }

  redirect("/services/cart")
}
