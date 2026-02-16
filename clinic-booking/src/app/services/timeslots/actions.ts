"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function saveSlotSelection(
  formData: FormData
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error("Unauthorized")

  const homeSlot = formData.get("home_slot") as string | null
  const clinicSlot = formData.get("clinic_slot") as string | null

  // 🔥 VALIDATION
  if (!homeSlot && !clinicSlot) {
    throw new Error("No slot selected")
  }

  const parsedHome = homeSlot
    ? homeSlot.split("|")
    : null

  const parsedClinic = clinicSlot
    ? clinicSlot.split("|")
    : null

  // Remove previous selection
  await supabase
    .from("booking_selections")
    .delete()
    .eq("user_id", user.id)

  // Insert new selection
  const { error } = await supabase
    .from("booking_selections")
    .insert({
      user_id: user.id,
      home_slot_date: parsedHome ? parsedHome[0] : null,
      home_slot_time: parsedHome ? parsedHome[1] : null,
      clinic_slot_date: parsedClinic ? parsedClinic[0] : null,
      clinic_slot_time: parsedClinic ? parsedClinic[1] : null,
    })

  if (error) {
    console.error(error)
    throw new Error("Failed to save selection")
  }

  redirect("/services/confirmation")
}
