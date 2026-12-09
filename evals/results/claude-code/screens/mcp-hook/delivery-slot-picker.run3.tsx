import { useMemo, useState } from "react"
import { Ban, Check, Clock } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type Day = {
  id: string
  label: string
  shortLabel: string
}

type Slot = {
  id: string
  start: string
  end: string
  full: boolean
}

const DAYS: Day[] = [
  { id: "2026-12-08", label: "Tuesday 8 December", shortLabel: "Tue 8" },
  { id: "2026-12-09", label: "Wednesday 9 December", shortLabel: "Wed 9" },
  { id: "2026-12-10", label: "Thursday 10 December", shortLabel: "Thu 10" },
  { id: "2026-12-11", label: "Friday 11 December", shortLabel: "Fri 11" },
  { id: "2026-12-12", label: "Saturday 12 December", shortLabel: "Sat 12" },
]

// Two-hour windows, identified by their start time.
const WINDOWS: { start: string; end: string }[] = [
  { start: "08:00", end: "10:00" },
  { start: "10:00", end: "12:00" },
  { start: "12:00", end: "14:00" },
  { start: "14:00", end: "16:00" },
  { start: "16:00", end: "18:00" },
  { start: "18:00", end: "20:00" },
]

// Windows that are already full, per day (keyed by the window start time).
const FULL_WINDOWS_BY_DAY: Record<string, string[]> = {
  "2026-12-08": ["12:00", "18:00"],
  "2026-12-09": ["08:00", "10:00", "12:00"],
  "2026-12-10": [],
  "2026-12-11": ["14:00", "16:00", "18:00"],
  "2026-12-12": ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"],
}

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string>(DAYS[0].id)
  const [slotId, setSlotId] = useState<string | null>(null)

  const slots = useMemo<Slot[]>(() => {
    const fullStarts = FULL_WINDOWS_BY_DAY[dayId] ?? []
    return WINDOWS.map((window) => ({
      id: `${dayId}T${window.start}`,
      start: window.start,
      end: window.end,
      full: fullStarts.includes(window.start),
    }))
  }, [dayId])

  const selectedDay = DAYS.find((day) => day.id === dayId) ?? DAYS[0]
  const selectedSlot = slots.find((slot) => slot.id === slotId) ?? null
  const hasOpenSlots = slots.some((slot) => !slot.full)

  function handleDayChange(value: string) {
    // A single ToggleGroup sends "" when the active item is pressed again.
    if (!value) return
    setDayId(value)
    setSlotId(null)
  }

  function handleConfirm() {
    if (!selectedSlot) return
    toast.success(
      `Delivery set for ${selectedDay.label}, ${selectedSlot.start}–${selectedSlot.end}`
    )
  }

  return (
    <main className="mx-auto w-full max-w-2xl p-4 sm:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Choose a delivery slot</CardTitle>
          <CardDescription>
            Pick a day, then a two-hour window. Full windows can't be chosen.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <section aria-labelledby="delivery-day-heading" className="flex flex-col gap-2">
            <h2 id="delivery-day-heading" className="text-sm font-medium text-foreground">
              Day
            </h2>
            <ToggleGroup
              type="single"
              variant="outline"
              value={dayId}
              onValueChange={handleDayChange}
              aria-label="Delivery day"
              className="flex w-full flex-wrap"
            >
              {DAYS.map((day) => (
                <ToggleGroupItem key={day.id} value={day.id} className="flex-1">
                  {day.shortLabel}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </section>

          <section aria-labelledby="delivery-window-heading" className="flex flex-col gap-2">
            <h2 id="delivery-window-heading" className="text-sm font-medium text-foreground">
              Two-hour window
            </h2>

            {hasOpenSlots ? (
              <div role="group" aria-label="Delivery windows" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map((slot) => {
                  const isSelected = slot.id === slotId
                  return (
                    <Button
                      key={slot.id}
                      type="button"
                      variant="outline"
                      disabled={slot.full}
                      aria-pressed={isSelected}
                      aria-label={
                        slot.full
                          ? `${slot.start} to ${slot.end}, full`
                          : `${slot.start} to ${slot.end}`
                      }
                      onClick={() => setSlotId(slot.id)}
                      className={
                        "h-auto flex-col items-start gap-1 py-3 " +
                        (isSelected ? "border-primary bg-info-subtle text-primary" : "")
                      }
                    >
                      <span className="flex items-center gap-1.5 font-medium">
                        {isSelected ? (
                          <Check className="size-4" aria-hidden="true" />
                        ) : (
                          <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                        )}
                        {slot.start}–{slot.end}
                      </span>
                      {slot.full ? (
                        <Badge variant="secondary">
                          <Ban aria-hidden="true" />
                          Full
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">Available</span>
                      )}
                    </Button>
                  )
                })}
              </div>
            ) : (
              <p className="rounded-md border border-border bg-muted p-4 text-sm text-muted-foreground">
                All windows are full on {selectedDay.label}. Pick another day to see open times.
              </p>
            )}
          </section>

        </CardContent>

        <CardFooter className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {selectedSlot
              ? `${selectedDay.label}, ${selectedSlot.start}–${selectedSlot.end}`
              : "Choose a window to continue."}
          </p>
          <Button type="button" onClick={handleConfirm} disabled={!selectedSlot}>
            Use this delivery slot
          </Button>
        </CardFooter>
      </Card>

      <Toaster position="bottom-center" />
    </main>
  )
}
