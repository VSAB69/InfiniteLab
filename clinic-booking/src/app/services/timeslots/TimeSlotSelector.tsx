"use client"

import { useState } from "react"

type Slot = {
  id: string
  date: string
  start_time: string
  end_time: string
}

export default function TimeSlotSelector({
  title,
  slotType,
  slots,
}: {
  title: string
  slotType: "home" | "clinic"
  slots: Record<string, Slot[]>
}) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedValue, setSelectedValue] = useState<string>("")

  const dates = Object.keys(slots)

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">{title}</h2>

      {/* DATE SELECTOR */}
      <div className="flex flex-wrap gap-3">
        {dates.map((date) => (
          <button
            key={date}
            type="button"
            onClick={() => {
              setSelectedDate(date)
              setSelectedValue("")
            }}
            className={`px-4 py-2 rounded-lg border transition ${
              selectedDate === date
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-transparent"
            }`}
          >
            {new Date(date).toLocaleDateString("en-IN", {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </button>
        ))}
      </div>

      {/* TIME SELECTOR */}
      {selectedDate && (
        <div className="flex flex-wrap gap-3">
          {slots[selectedDate]?.map((slot) => {
            const value = `${slot.date}|${slot.start_time}`

            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => setSelectedValue(value)}
                className={`px-4 py-2 rounded-lg border transition ${
                  selectedValue === value
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-transparent"
                }`}
              >
                {slot.start_time.slice(0, 5)} -{" "}
                {slot.end_time.slice(0, 5)}
              </button>
            )
          })}
        </div>
      )}

      {/* 🔥 REQUIRED hidden input */}
      <input
        type="hidden"
        name={`${slotType}_slot`}
        value={selectedValue}
        required
      />
    </div>
  )
}
