import { useMemo, useState } from "react"
import { CalendarDays, Check, Clock, Truck } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type DeliverySlot = {
  id: string
  label: string
}

const DAYS_TO_SHOW = 7

const DELIVERY_SLOTS: DeliverySlot[] = [
  { id: "08-10", label: "8:00 AM – 10:00 AM" },
  { id: "10-12", label: "10:00 AM – 12:00 PM" },
  { id: "12-14", label: "12:00 PM – 2:00 PM" },
  { id: "14-16", label: "2:00 PM – 4:00 PM" },
  { id: "16-18", label: "4:00 PM – 6:00 PM" },
  { id: "18-20", label: "6:00 PM – 8:00 PM" },
]

// Remaining delivery capacity per day (rows) and slot (columns).
// 0 means the slot is full and cannot be selected.
const REMAINING_CAPACITY: number[][] = [
  [4, 0, 6, 2, 0, 9],
  [3, 5, 0, 7, 1, 8],
  [0, 4, 6, 0, 5, 2],
  [6, 3, 4, 8, 0, 0],
  [2, 0, 5, 6, 3, 7],
  [5, 6, 0, 4, 2, 6],
  [4, 2, 3, 0, 7, 5],
]

const LOW_CAPACITY_THRESHOLD = 3

function buildUpcomingDays(count: number): Date[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Array.from({ length: count }, (_, offset) => {
    const day = new Date(today)
    day.setDate(today.getDate() + offset)
    return day
  })
}

export default function DeliverySlotPicker() {
  const days = useMemo(() => buildUpcomingDays(DAYS_TO_SHOW), [])

  const [dayIndex, setDayIndex] = useState<number>(0)
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null)

  const capacityForDay = REMAINING_CAPACITY[dayIndex] ?? []

  const selectedSlot = DELIVERY_SLOTS.find((slot) => slot.id === selectedSlotId) ?? null
  const selectedDay = days[dayIndex]

  const formatDayShort = (date: Date) =>
    date.toLocaleDateString("en-US", { weekday: "short" })

  const formatDayLong = (date: Date) =>
    date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    })

  const handleSelectDay = (index: number) => {
    setDayIndex(index)
    setSelectedSlotId(null)
  }

  const handleConfirm = () => {
    if (!selectedSlot || !selectedDay) return
    toast.success("Delivery window saved", {
      description: `${formatDayLong(selectedDay)}, ${selectedSlot.label}`,
    })
  }

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Truck className="size-4" aria-hidden="true" />
          <span className="text-sm font-medium">Fernhill Market delivery</span>
        </div>
        <CardTitle className="text-xl">Choose a delivery window</CardTitle>
        <CardDescription>
          Pick a day, then a two-hour window. Full windows can't be booked.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        <section aria-labelledby="delivery-day-heading" className="flex flex-col gap-3">
          <h3
            id="delivery-day-heading"
            className="flex items-center gap-2 text-sm font-medium text-foreground"
          >
            <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
            Day
          </h3>
          <div
            role="group"
            aria-label="Delivery day"
            className="grid grid-cols-4 gap-2 sm:grid-cols-7"
          >
            {days.map((date, index) => {
              const isActive = index === dayIndex
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectDay(index)}
                  className={`flex flex-col items-center justify-center rounded-md border px-2 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <span className="text-xs uppercase tracking-wide opacity-80">
                    {formatDayShort(date)}
                  </span>
                  <span className="text-lg font-semibold">{date.getDate()}</span>
                </button>
              )
            })}
          </div>
        </section>

        <section aria-labelledby="delivery-window-heading" className="flex flex-col gap-3">
          <h3
            id="delivery-window-heading"
            className="flex items-center gap-2 text-sm font-medium text-foreground"
          >
            <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
            Two-hour window
          </h3>
          <div role="radiogroup" aria-labelledby="delivery-window-heading" className="grid gap-2 sm:grid-cols-2">
            {DELIVERY_SLOTS.map((slot, slotIndex) => {
              const remaining = capacityForDay[slotIndex] ?? 0
              const isFull = remaining <= 0
              const isSelected = slot.id === selectedSlotId
              const isLow = !isFull && remaining <= LOW_CAPACITY_THRESHOLD

              return (
                <button
                  key={slot.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-disabled={isFull}
                  disabled={isFull}
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={`flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed ${
                    isSelected
                      ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary"
                      : isFull
                        ? "border-border bg-muted text-muted-foreground opacity-70"
                        : "border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {isSelected ? (
                      <Check className="size-4 text-primary" aria-hidden="true" />
                    ) : (
                      <span className="size-4" aria-hidden="true" />
                    )}
                    <span className="font-medium">{slot.label}</span>
                  </span>

                  {isFull ? (
                    <Badge variant="secondary">Full</Badge>
                  ) : isLow ? (
                    <Badge variant="outline">Only {remaining} left</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">Available</span>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {selectedSlot && selectedDay ? (
            <>
              Delivering{" "}
              <span className="font-medium text-foreground">{formatDayLong(selectedDay)}</span>,{" "}
              <span className="font-medium text-foreground">{selectedSlot.label}</span>
            </>
          ) : (
            "Select a window to continue."
          )}
        </p>
        <Button onClick={handleConfirm} disabled={!selectedSlot} className="w-full sm:w-auto">
          Confirm delivery window
        </Button>
      </CardFooter>
    </Card>
  )
}
