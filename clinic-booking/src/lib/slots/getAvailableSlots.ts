"use server"

import { createClient } from "@/lib/supabase/server"
import { maintainTimeSlots } from "./maintainSlots"

type SlotType = "home" | "clinic"

export async function getAvailableSlots(slotType: SlotType) {
  const supabase = await createClient()

  /* =====================================
     1️⃣ Ensure rolling 10-day slots exist
  ===================================== */

  await maintainTimeSlots()

  const now = new Date()
  const oneHourLater = new Date(
    now.getTime() + 60 * 60 * 1000
  )

  const todayISO = now.toISOString().split("T")[0]

  const tenDaysLater = new Date()
  tenDaysLater.setDate(now.getDate() + 9)

  const endISO = tenDaysLater
    .toISOString()
    .split("T")[0]

  /* =====================================
     2️⃣ Fetch slots
  ===================================== */

  const { data: slots } = await supabase
    .from("time_slots")
    .select("*")
    .eq("slot_type", slotType)
    .gte("slot_date", todayISO)
    .lte("slot_date", endISO)
    .eq("is_active", true)
    .order("slot_date")
    .order("slot_time")

  if (!slots) return {}

  /* =====================================
     3️⃣ Filter + Normalize shape
  ===================================== */

  const grouped: Record<
    string,
    {
      id: string
      date: string
      start_time: string
      end_time: string
    }[]
  > = {}

  for (const slot of slots) {
    const slotDateTime = new Date(
      `${slot.slot_date}T${slot.slot_time}`
    )

    // ⛔ Enforce 1 hour future rule
    if (slotDateTime <= oneHourLater) continue

    // ⛔ Capacity check
    if (slot.capacity !== null) {
      const { count } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .eq("slot_type", slotType)
        .eq(
          slotType === "home"
            ? "home_slot_date"
            : "clinic_slot_date",
          slot.slot_date
        )
        .eq(
          slotType === "home"
            ? "home_slot_time"
            : "clinic_slot_time",
          slot.slot_time
        )

      if (count && count >= slot.capacity) {
        continue
      }
    }

    // ✅ Convert slot_time → start_time & end_time
    const start = slot.slot_time

    const endDate = new Date(
      `${slot.slot_date}T${slot.slot_time}`
    )
    endDate.setHours(endDate.getHours() + 1)

    const end = endDate
      .toTimeString()
      .slice(0, 8)

    if (!grouped[slot.slot_date]) {
      grouped[slot.slot_date] = []
    }

    grouped[slot.slot_date].push({
      id: slot.id,
      date: slot.slot_date,
      start_time: start,
      end_time: end,
    })
  }

  return grouped
}
