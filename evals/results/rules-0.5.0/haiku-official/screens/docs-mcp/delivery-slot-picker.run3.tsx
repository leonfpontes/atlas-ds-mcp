import { useState } from "react"
import { Truck, CalendarDays, Clock, CircleCheck, TriangleAlert } from "lucide-react"
import { toast, Toaster } from "sonner"

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"

type Day = { id: string; short: string; long: string }
type Window = { id: string; label: string }

const DAYS: Day[] = [
  { id: "2025-06-12", short: "Thu 12 Jun", long: "Thursday 12 June" },
  { id: "2025-06-13", short: "Fri 13 Jun", long: "Friday 13 June" },
  { id: "2025-06-14", short: "Sat 14 Jun", long: "Saturday 14 June" },
  { id: "2025-06-15", short: "Sun 15 Jun", long: "Sunday 15 June" },
  { id: "2025-06-16", short: "Mon 16 Jun", long: "Monday 16 June" },
]

const WINDOWS: Window[] = [
  { id: "08:00", label: "08:00–10:00" },
  { id: "10:00", label: "10:00–12:00" },
  { id: "12:00", label: "12:00–14:00" },
  { id: "14:00", label: "14:00–16:00" },
  { id: "16:00", label: "16:00–18:00" },
  { id: "18:00", label: "18:00–20:00" },
]

// Window ids that are already full, per day id.
const FULL_WINDOWS: Record<string, string[]> = {
  "2025-06-12": ["12:00", "18:00"],
  "2025-06-13": ["08:00", "10:00", "12:00", "14:00", "16:00"],
  "2025-06-14": ["16:00"],
  "2025-06-15": ["10:00", "14:00", "18:00"],
  "2025-06-16": ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"],
}

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string>(DAYS[0].id)
  const [slotId, setSlotId] = useState<string>("")

  const selectedDay = DAYS.find((d) => d.id === dayId)
  const selectedSlot = WINDOWS.find((w) => w.id === slotId)
  const fullForDay = FULL_WINDOWS[dayId] ?? []
  const openCount = WINDOWS.length - fullForDay.length
  const dayIsFull = openCount === 0

  const handleDayChange = (value: string) => {
    if (!value) return
    setDayId(value)
    setSlotId("")
  }

  const handleSlotChange = (value: string) => {
    if (!value) return
    setSlotId(value)
  }

  const handleSave = () => {
    if (!selectedDay || !selectedSlot) return
    toast.success(
      `Delivery set for ${selectedDay.short}, ${selectedSlot.label}`
    )
  }

  return (
    <main className="flex min-h-screen items-start justify-center bg-background p-4 text-foreground sm:p-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="size-5 text-muted-foreground" aria-hidden="true" />
            Delivery slot
          </CardTitle>
          <CardDescription>
            Choose a day and a two-hour window for your Fernhill Market order.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-medium">
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
              Day
            </h2>
            <ToggleGroup
              type="single"
              variant="outline"
              value={dayId}
              onValueChange={handleDayChange}
              aria-label="Delivery day"
              className="flex flex-wrap justify-start gap-2"
            >
              {DAYS.map((day) => (
                <ToggleGroupItem
                  key={day.id}
                  value={day.id}
                  className="rounded-md border"
                >
                  {day.short}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-medium">
              <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
              Two-hour window
            </h2>

            {dayIsFull ? (
              <Alert variant="warning">
                <TriangleAlert />
                <AlertTitle>No slots left on {selectedDay?.short}</AlertTitle>
                <AlertDescription>
                  Every window is full for this day. Pick another day to see open times.
                </AlertDescription>
              </Alert>
            ) : (
              <p className="text-sm text-muted-foreground">
                {openCount} of {WINDOWS.length} windows open. Full windows can&apos;t be selected.
              </p>
            )}

            <ToggleGroup
              type="single"
              variant="outline"
              value={slotId}
              onValueChange={handleSlotChange}
              aria-label="Delivery window"
              className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            >
              {WINDOWS.map((win) => {
                const isFull = fullForDay.includes(win.id)
                return (
                  <ToggleGroupItem
                    key={`${dayId}-${win.id}`}
                    value={win.id}
                    disabled={isFull}
                    className="h-auto flex-col gap-0.5 rounded-md border py-2 disabled:text-muted-foreground"
                  >
                    <span>{win.label}</span>
                    {isFull ? (
                      <span className="text-xs font-normal">Full</span>
                    ) : null}
                  </ToggleGroupItem>
                )
              })}
            </ToggleGroup>
          </section>

          <p
            className="flex items-center gap-2 text-sm text-muted-foreground"
            aria-live="polite"
          >
            {selectedDay && selectedSlot ? (
              <>
                <CircleCheck className="size-4 text-success" aria-hidden="true" />
                <span className="text-foreground">
                  {selectedDay.long}, {selectedSlot.label}
                </span>
              </>
            ) : (
              "No delivery window selected yet."
            )}
          </p>
        </CardContent>

        <CardFooter className="justify-end">
          <Button onClick={handleSave} disabled={!selectedSlot}>
            Save delivery slot
          </Button>
        </CardFooter>
      </Card>

      <Toaster />
    </main>
  )
}
