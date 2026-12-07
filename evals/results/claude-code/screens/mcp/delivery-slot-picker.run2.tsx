import { useState } from "react"
import { CalendarDays, Check, CircleSlash, Clock, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type DeliveryDay = {
  id: string
  weekday: string
  date: string
}

type DeliveryWindow = {
  start: string
  end: string
}

// Example data: the days offered at checkout, Monday to Friday.
const DELIVERY_DAYS: DeliveryDay[] = [
  { id: "2026-12-07", weekday: "Mon", date: "7 Dec" },
  { id: "2026-12-08", weekday: "Tue", date: "8 Dec" },
  { id: "2026-12-09", weekday: "Wed", date: "9 Dec" },
  { id: "2026-12-10", weekday: "Thu", date: "10 Dec" },
  { id: "2026-12-11", weekday: "Fri", date: "11 Dec" },
]

// Example data: every two-hour window a van can run in a day.
const DELIVERY_WINDOWS: DeliveryWindow[] = [
  { start: "08:00", end: "10:00" },
  { start: "10:00", end: "12:00" },
  { start: "12:00", end: "14:00" },
  { start: "14:00", end: "16:00" },
  { start: "16:00", end: "18:00" },
  { start: "18:00", end: "20:00" },
]

// Example data: window start times that are already full, keyed by day id.
const FULL_WINDOWS_BY_DAY: Record<string, string[]> = {
  "2026-12-07": ["12:00", "16:00"],
  "2026-12-08": ["08:00"],
  "2026-12-09": [],
  "2026-12-10": ["10:00", "14:00", "18:00"],
  "2026-12-11": ["16:00", "18:00"],
}

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string>(DELIVERY_DAYS[0].id)
  const [selectedStart, setSelectedStart] = useState<string | null>(null)

  const selectedDay = DELIVERY_DAYS.find((day) => day.id === dayId)
  const fullStarts = FULL_WINDOWS_BY_DAY[dayId] ?? []
  const selectedWindow = DELIVERY_WINDOWS.find(
    (window) => window.start === selectedStart,
  )

  function handleDayChange(value: string) {
    // A single ToggleGroup sends an empty string when the picked day is clicked again.
    if (!value) return
    setDayId(value)
    // A window belongs to one day, so a new day clears the old window.
    setSelectedStart(null)
  }

  function handleConfirm() {
    if (!selectedDay || !selectedWindow) return
    toast.success(
      `Delivery booked for ${selectedDay.weekday} ${selectedDay.date}, ${selectedWindow.start} to ${selectedWindow.end}`,
    )
  }

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>Choose a delivery slot</CardTitle>
        <CardDescription>
          Pick a day and a two-hour window. Full windows can&apos;t be selected.
        </CardDescription>
        <CardAction>
          <Badge variant="warning">
            <TriangleAlert />
            Example data
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        <section className="flex flex-col gap-2">
          <p id="delivery-day-label" className="flex items-center gap-2 text-sm font-medium">
            <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
            Day
          </p>
          <ToggleGroup
            type="single"
            variant="outline"
            value={dayId}
            onValueChange={handleDayChange}
            aria-labelledby="delivery-day-label"
            className="w-full"
          >
            {DELIVERY_DAYS.map((day) => (
              <ToggleGroupItem key={day.id} value={day.id} className="flex-1">
                {day.weekday} {day.date}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </section>

        <section className="flex flex-col gap-2">
          <p id="delivery-window-label" className="flex items-center gap-2 text-sm font-medium">
            <Clock className="size-4 text-muted-foreground" aria-hidden />
            Two-hour window
          </p>
          <div
            role="group"
            aria-labelledby="delivery-window-label"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {DELIVERY_WINDOWS.map((window) => {
              const isFull = fullStarts.includes(window.start)
              const isSelected = selectedStart === window.start

              return (
                <Button
                  key={window.start}
                  type="button"
                  variant="outline"
                  disabled={isFull}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedStart(window.start)}
                  className={`h-auto flex-col gap-1 py-3 ${
                    isSelected ? "border-primary ring-1 ring-primary" : ""
                  }`}
                >
                  <span className="flex items-center gap-1 font-medium">
                    {isSelected && <Check className="size-4 text-primary" aria-hidden />}
                    {window.start} to {window.end}
                  </span>
                  {isFull && (
                    <Badge variant="secondary">
                      <CircleSlash />
                      Full
                    </Badge>
                  )}
                </Button>
              )
            })}
          </div>
        </section>
      </CardContent>

      <CardFooter className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {selectedWindow && selectedDay
            ? `${selectedDay.weekday} ${selectedDay.date}, ${selectedWindow.start} to ${selectedWindow.end}`
            : "Pick a window to continue."}
        </p>
        <Button type="button" onClick={handleConfirm} disabled={!selectedWindow}>
          Choose delivery slot
        </Button>
      </CardFooter>
    </Card>
  )
}
