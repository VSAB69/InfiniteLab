"use server"

import { createClient } from "@/lib/supabase/server"

export async function maintainTimeSlots() {
  const supabase = await createClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const todayISO = today.toISOString().split("T")[0]

  /* =====================================
     1️⃣ DELETE PAST SLOTS
  ===================================== */

  await supabase
    .from("time_slots")
    .delete()
    .lt("slot_date", todayISO)

  /* =====================================
     2️⃣ GET EXISTING FUTURE DATES
  ===================================== */

  const { data: existingSlots } = await supabase
    .from("time_slots")
    .select("slot_date")
    .gte("slot_date", todayISO)

  const existingDates = new Set(
    existingSlots?.map((s) => s.slot_date)
  )

  /* =====================================
     3️⃣ DETERMINE REQUIRED 10 DAYS
  ===================================== */

  const requiredDates: string[] = []

  for (let i = 0; i < 10; i++) {
    const futureDate = new Date(today)
    futureDate.setDate(today.getDate() + i)

    const iso = futureDate.toISOString().split("T")[0]
    requiredDates.push(iso)
  }

  /* =====================================
     4️⃣ GET SLOT SETTINGS
  ===================================== */

  const { data: settings } = await supabase
    .from("slot_settings")
    .select("*")

  if (!settings || settings.length === 0) {
    throw new Error("Slot settings not configured")
  }

  /* =====================================
     5️⃣ GENERATE MISSING DATES
  ===================================== */

  for (const date of requiredDates) {
    if (existingDates.has(date)) continue

    for (const config of settings) {
      const start = new Date(`1970-01-01T${config.start_time}`)
      const end = new Date(`1970-01-01T${config.end_time}`)

      const interval = config.interval_minutes

      let current = new Date(start)

      while (current <= end) {
        const timeString = current
          .toTimeString()
          .slice(0, 8)

        await supabase.from("time_slots").insert({
          slot_date: date,
          slot_time: timeString,
          slot_type: config.slot_type,
          capacity: config.default_capacity,
          is_active: true,
        })

        current.setMinutes(
          current.getMinutes() + interval
        )
      }
    }
  }
}
