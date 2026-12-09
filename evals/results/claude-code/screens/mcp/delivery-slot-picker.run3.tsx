import { useMemo, useState } from "react"
import { Ban, CalendarDays, Clock, Info } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Toaster } from "@/components/ui/sonner"

type DeliveryDay = {
  id: string
  label: string
  longLabel: string
}

type DeliverySlot = {
  id: string
  startHour: number
  full: boolean
}

// Example data. Replace with the slots returned by the Fernhill Market API.
const DELIVERY_DAYS: DeliveryDay[] = [
  { id: "2026-12-08", label: "Tue 8", longLabel: "Tuesday 8 December" },
  { id: "2026-12-09", label: "Wed 9", longLabel: "Wednesday 9 December" },
  { id: "2026-12-10", label: "Thu 10", longLabel: "Thursday 10 December" },
  { id: "2026-12-11", label: "Fri 11", longLabel: "Friday 11 December" },
  { id: "2026-12-12", label: "Sat 12", longLabel: "Saturday 12 December" },
]

// Example data. Each window is two hours long, starting at startHour (24 h clock).
const SLOTS_BY_DAY: Record<string, DeliverySlot[]> = {
  "2026-12-08": [
    { id: "08", startHour: 8, full: false },
    { id: "10", startHour: 10, full: true },
    { id: "12", startHour: 12, full: false },
    { id: "14", startHour: 14, full: false },
    { id: "16", startHour: 16, full: true },
    { id: "18", startHour: 18, full: false },
  ],
  "2026-12-09": [
    { id: "08", startHour: 8, full: true },
    { id: "10", startHour: 10, full: true },
    { id: "12", startHour: 12, full: false },
    { id: "14", startHour: 14, full: false },
    { id: "16", startHour: 16, full: false },
    { id: "18", startHour: 18, full: true },
  ],
  "2026-12-10": [
    { id: "08", startHour: 8, full: false },
    { id: "10", startHour: 10, full: false },
    { id: "12", startHour: 12, full: false },
    { id: "14", startHour: 14, full: false },
    { id: "16", startHour: 16, full: false },
    { id: "18", startHour: 18, full: false },
  ],
  "2026-12-11": [
    { id: "08", startHour: 8, full: false },
    { id: "10", startHour: 10, full: true },
    { id: "12", startHour: 12, full: true },
    { id: "14", startHour: 14, full: false },
    { id: "16", startHour: 16, full: false },
    { id: "18", startHour: 18, full: true },
  ],
  "2026-12-12": [
    { id: "08", startHour: 8, full: true },
    { id: "10", startHour: 10, full: true },
    { id: "12", startHour: 12, full: true },
    { id: "14", startHour: 14, full: true },
    { id: "16", startHour: 16, full: false },
    { id: "18", startHour: 18, full: false },
  ],
}

function formatHour(hour: number): string {
  return `${hour.toString().padStart(2, "0")}:00`
}

function formatWindow(slot: DeliverySlot): string {
  return `${formatHour(slot.startHour)}–${formatHour(slot.startHour + 2)}`
}

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string>(DELIVERY_DAYS[0].id)
  const [slotId, setSlotId] = useState<string | null>(null)

  const selectedDay = DELIVERY_DAYS.find((day) => day.id === dayId) ?? DELIVERY_DAYS[0]
  const slots = useMemo(() => SLOTS_BY_DAY[selectedDay.id] ?? [], [selectedDay.id])
  const availableCount = slots.filter((slot) => !slot.full).length
  const selectedSlot = slots.find((slot) => slot.id === slotId && !slot.full) ?? null

  function handleDayChange(value: string) {
    if (!value) return
    setDayId(value)
    setSlotId(null)
  }

  function handleConfirm() {
    if (!selectedSlot) return
    toast.success(`Delivery set for ${selectedDay.longLabel}, ${formatWindow(selectedSlot)}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 sm:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Choose a delivery time</CardTitle>
          <CardDescription>
            Pick a day, then a two-hour window. Full windows cannot be selected.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <section aria-labelledby="delivery-day-heading" className="flex flex-col gap-3">
            <h2 id="delivery-day-heading" className="flex items-center gap-2 text-sm font-medium">
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
              Day
            </h2>
            <ToggleGroup
              type="single"
              variant="outline"
              value={dayId}
              onValueChange={handleDayChange}
              aria-label="Delivery day"
              className="flex-wrap justify-start"
            >
              {DELIVERY_DAYS.map((day) => (
                <ToggleGroupItem key={day.id} value={day.id} aria-label={day.longLabel}>
                  {day.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </section>

          <section aria-labelledby="delivery-window-heading" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 id="delivery-window-heading" className="flex items-center gap-2 text-sm font-medium">
                <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                Two-hour window
              </h2>
              <span className="text-sm text-muted-foreground">
                {availableCount} of {slots.length} available
              </span>
            </div>

            {availableCount === 0 ? (
              <Alert variant="info">
                <Info aria-hidden="true" />
                <AlertTitle>No windows left on {selectedDay.longLabel}</AlertTitle>
                <AlertDescription>Choose another day to see open delivery windows.</AlertDescription>
              </Alert>
            ) : (
              <div role="group" aria-label={`Windows for ${selectedDay.longLabel}`} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map((slot) => {
                  const selected = slot.id === slotId
                  const label = formatWindow(slot)

                  if (slot.full) {
                    return (
                      <Button
                        key={slot.id}
                        variant="outline"
                        disabled
                        aria-label={`${label}, full`}
                        className="h-auto flex-col items-start gap-1 py-2 text-left"
                      >
                        <span className="font-medium">{label}</span>
                        <Badge variant="secondary">
                          <Ban aria-hidden="true" />
                          Full
                        </Badge>
                      </Button>
                    )
                  }

                  return (
                    <Button
                      key={slot.id}
                      variant={selected ? "default" : "outline"}
                      aria-pressed={selected}
                      onClick={() => setSlotId(slot.id)}
                      className="h-auto flex-col items-start gap-1 py-2 text-left"
                    >
                      <span className="font-medium">{label}</span>
                      <span className={selected ? "text-xs text-primary-foreground" : "text-xs text-muted-foreground"}>
                        {selected ? "Selected" : "Available"}
                      </span>
                    </Button>
                  )
                })}
              </div>
            )}
          </section>
        </CardContent>

        <CardFooter className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {selectedSlot
              ? `${selectedDay.longLabel}, ${formatWindow(selectedSlot)}`
              : "Select an available window to continue."}
          </p>
          <Button onClick={handleConfirm} disabled={!selectedSlot}>
            Confirm delivery time
          </Button>
        </CardFooter>
      </Card>

      <Toaster position="bottom-center" />
    </main>
  )
}
