import { useState } from "react"
import { CalendarDays, Check, Clock } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type Day = { id: string; label: string; date: string }
type Slot = { id: string; label: string; available: boolean }

const DAYS: Day[] = [
  { id: "mon", label: "Mon 12 May", date: "Monday, 12 May" },
  { id: "tue", label: "Tue 13 May", date: "Tuesday, 13 May" },
  { id: "wed", label: "Wed 14 May", date: "Wednesday, 14 May" },
  { id: "thu", label: "Thu 15 May", date: "Thursday, 15 May" },
  { id: "fri", label: "Fri 16 May", date: "Friday, 16 May" },
]

const SLOTS_BY_DAY: Record<string, Slot[]> = {
  mon: [
    { id: "mon-0800", label: "08:00–10:00", available: true },
    { id: "mon-1000", label: "10:00–12:00", available: false },
    { id: "mon-1200", label: "12:00–14:00", available: true },
    { id: "mon-1400", label: "14:00–16:00", available: true },
    { id: "mon-1600", label: "16:00–18:00", available: false },
    { id: "mon-1800", label: "18:00–20:00", available: true },
  ],
  tue: [
    { id: "tue-0800", label: "08:00–10:00", available: false },
    { id: "tue-1000", label: "10:00–12:00", available: true },
    { id: "tue-1200", label: "12:00–14:00", available: true },
    { id: "tue-1400", label: "14:00–16:00", available: false },
    { id: "tue-1600", label: "16:00–18:00", available: true },
    { id: "tue-1800", label: "18:00–20:00", available: true },
  ],
  wed: [
    { id: "wed-0800", label: "08:00–10:00", available: true },
    { id: "wed-1000", label: "10:00–12:00", available: true },
    { id: "wed-1200", label: "12:00–14:00", available: false },
    { id: "wed-1400", label: "14:00–16:00", available: true },
    { id: "wed-1600", label: "16:00–18:00", available: true },
    { id: "wed-1800", label: "18:00–20:00", available: false },
  ],
  thu: [
    { id: "thu-0800", label: "08:00–10:00", available: true },
    { id: "thu-1000", label: "10:00–12:00", available: false },
    { id: "thu-1200", label: "12:00–14:00", available: false },
    { id: "thu-1400", label: "14:00–16:00", available: true },
    { id: "thu-1600", label: "16:00–18:00", available: true },
    { id: "thu-1800", label: "18:00–20:00", available: true },
  ],
  fri: [
    { id: "fri-0800", label: "08:00–10:00", available: true },
    { id: "fri-1000", label: "10:00–12:00", available: true },
    { id: "fri-1200", label: "12:00–14:00", available: true },
    { id: "fri-1400", label: "14:00–16:00", available: false },
    { id: "fri-1600", label: "16:00–18:00", available: false },
    { id: "fri-1800", label: "18:00–20:00", available: false },
  ],
}

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string>(DAYS[0].id)
  const [slotId, setSlotId] = useState<string | null>(null)

  const selectedDay = DAYS.find((day) => day.id === dayId)
  const slots = SLOTS_BY_DAY[dayId] ?? []
  const selectedSlot = slots.find((slot) => slot.id === slotId)

  function handleDayChange(value: string) {
    if (!value) return
    setDayId(value)
    setSlotId(null)
  }

  function handleConfirm() {
    if (!selectedDay || !selectedSlot) return
    toast.success(
      `Delivery set for ${selectedDay.date}, ${selectedSlot.label}`
    )
  }

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Delivery time</CardTitle>
        <CardDescription>
          Choose a day and a two-hour window. Full windows can't be selected.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        <section className="flex flex-col gap-2">
          <h2 id="delivery-day-heading" className="text-sm font-medium">
            <CalendarDays className="mr-1 inline size-4 align-text-bottom" aria-hidden="true" />
            Day
          </h2>
          <ToggleGroup
            type="single"
            variant="outline"
            value={dayId}
            onValueChange={handleDayChange}
            aria-labelledby="delivery-day-heading"
            className="flex-wrap justify-start"
          >
            {DAYS.map((day) => (
              <ToggleGroupItem key={day.id} value={day.id}>
                {day.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </section>

        <section className="flex flex-col gap-2">
          <h2 id="delivery-window-heading" className="text-sm font-medium">
            <Clock className="mr-1 inline size-4 align-text-bottom" aria-hidden="true" />
            Two-hour window
          </h2>
          <div
            role="group"
            aria-labelledby="delivery-window-heading"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {slots.map((slot) => {
              const selected = slot.id === slotId
              return (
                <Button
                  key={slot.id}
                  type="button"
                  variant={selected ? "default" : "outline"}
                  aria-pressed={selected}
                  disabled={!slot.available}
                  onClick={() => setSlotId(slot.id)}
                  className="h-auto flex-col gap-0.5 py-3"
                >
                  <span className="font-medium">{slot.label}</span>
                  <span className="text-xs">
                    {slot.available ? "Available" : "Full"}
                  </span>
                </Button>
              )
            })}
          </div>
        </section>
      </CardContent>

      <CardFooter className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {selectedSlot && selectedDay ? (
            <span className="inline-flex items-center gap-1 text-foreground">
              <Check className="size-4 text-success" aria-hidden="true" />
              {selectedDay.date}, {selectedSlot.label}
            </span>
          ) : (
            "Pick a window to continue."
          )}
        </p>
        <Button type="button" onClick={handleConfirm} disabled={!selectedSlot}>
          Confirm delivery slot
        </Button>
      </CardFooter>
    </Card>
  )
}
