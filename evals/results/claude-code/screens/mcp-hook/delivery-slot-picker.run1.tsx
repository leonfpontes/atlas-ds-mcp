import { useState } from "react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type TimeWindow = {
  id: string
  label: string
}

type DeliveryDay = {
  id: string
  label: string
  // Open spots per window id. A window with 0 is full.
  remaining: Record<string, number>
}

const TIME_WINDOWS: TimeWindow[] = [
  { id: "08-10", label: "08:00–10:00" },
  { id: "10-12", label: "10:00–12:00" },
  { id: "12-14", label: "12:00–14:00" },
  { id: "14-16", label: "14:00–16:00" },
  { id: "16-18", label: "16:00–18:00" },
  { id: "18-20", label: "18:00–20:00" },
]

// Example data for the prototype. Replace with the slots API response.
const DELIVERY_DAYS: DeliveryDay[] = [
  {
    id: "2026-12-07",
    label: "Monday 7 December",
    remaining: { "08-10": 3, "10-12": 0, "12-14": 2, "14-16": 0, "16-18": 4, "18-20": 1 },
  },
  {
    id: "2026-12-08",
    label: "Tuesday 8 December",
    remaining: { "08-10": 0, "10-12": 0, "12-14": 0, "14-16": 0, "16-18": 0, "18-20": 0 },
  },
  {
    id: "2026-12-09",
    label: "Wednesday 9 December",
    remaining: { "08-10": 2, "10-12": 5, "12-14": 0, "14-16": 3, "16-18": 0, "18-20": 2 },
  },
  {
    id: "2026-12-10",
    label: "Thursday 10 December",
    remaining: { "08-10": 1, "10-12": 2, "12-14": 4, "14-16": 2, "16-18": 3, "18-20": 0 },
  },
  {
    id: "2026-12-11",
    label: "Friday 11 December",
    remaining: { "08-10": 0, "10-12": 1, "12-14": 0, "14-16": 2, "16-18": 1, "18-20": 3 },
  },
  {
    id: "2026-12-12",
    label: "Saturday 12 December",
    remaining: { "08-10": 4, "10-12": 4, "12-14": 1, "14-16": 0, "16-18": 2, "18-20": 0 },
  },
  {
    id: "2026-12-13",
    label: "Sunday 13 December",
    remaining: { "08-10": 2, "10-12": 0, "12-14": 3, "14-16": 3, "16-18": 0, "18-20": 1 },
  },
]

function openCount(day: DeliveryDay): number {
  return TIME_WINDOWS.filter((window) => day.remaining[window.id] > 0).length
}

function firstOpenDayId(days: DeliveryDay[]): string {
  const open = days.find((day) => openCount(day) > 0)
  return (open ?? days[0]).id
}

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string>(() => firstOpenDayId(DELIVERY_DAYS))
  const [windowId, setWindowId] = useState<string | null>(null)

  const day = DELIVERY_DAYS.find((item) => item.id === dayId) ?? DELIVERY_DAYS[0]
  const selectedWindow = TIME_WINDOWS.find((item) => item.id === windowId) ?? null

  function handleDayChange(nextDayId: string) {
    setDayId(nextDayId)
    // A slot belongs to one day, so the window choice resets with the day.
    setWindowId(null)
  }

  function handleSave() {
    if (!selectedWindow) return
    toast.success(`Delivery set for ${day.label}, ${selectedWindow.label}`)
  }

  const dayIsFullyBooked = openCount(day) === 0

  return (
    <main className="mx-auto w-full max-w-2xl p-4 sm:p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Choose a delivery slot</CardTitle>
            <Badge variant="warning">Example data</Badge>
          </div>
          <CardDescription>
            Pick a day, then a two-hour window. Full windows can&apos;t be chosen.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="delivery-day" className="text-sm font-medium text-foreground">
              Delivery day
            </label>
            <Select value={dayId} onValueChange={handleDayChange}>
              <SelectTrigger id="delivery-day" className="w-full">
                <CalendarDays aria-hidden="true" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DELIVERY_DAYS.map((item) => {
                  const open = openCount(item)
                  return (
                    <SelectItem key={item.id} value={item.id} disabled={open === 0}>
                      {open === 0
                        ? `${item.label} · Fully booked`
                        : `${item.label} · ${open} of ${TIME_WINDOWS.length} windows open`}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-foreground">
              Two-hour window
            </legend>

            {dayIsFullyBooked ? (
              <p className="text-sm text-muted-foreground">
                No windows are open on this day. Choose another day.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {TIME_WINDOWS.map((window) => {
                  const left = day.remaining[window.id] ?? 0
                  const isFull = left === 0
                  const isSelected = window.id === windowId

                  return (
                    <Button
                      key={window.id}
                      type="button"
                      variant={isSelected ? "secondary" : "outline"}
                      disabled={isFull}
                      aria-pressed={isSelected}
                      onClick={() => setWindowId(window.id)}
                      className={`h-auto flex-col items-start gap-1 py-3 text-left ${
                        isSelected ? "border-primary ring-1 ring-primary" : ""
                      }`}
                    >
                      <span className="flex w-full items-center justify-between gap-2 font-medium">
                        <span className="flex items-center gap-1.5">
                          <Clock aria-hidden="true" />
                          {window.label}
                        </span>
                        {isSelected ? <Check aria-hidden="true" className="text-primary" /> : null}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {isFull ? "Full" : `${left} ${left === 1 ? "spot" : "spots"} left`}
                      </span>
                    </Button>
                  )
                })}
              </div>
            )}
          </fieldset>

          <div
            className="flex items-start gap-2 rounded-md border border-border bg-muted p-3 text-sm"
            role="status"
            aria-live="polite"
          >
            <Truck aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
            {selectedWindow ? (
              <p className="text-foreground">
                Delivery on <span className="font-medium">{day.label}</span>, between{" "}
                <span className="font-medium">{selectedWindow.label}</span>.
              </p>
            ) : (
              <p className="text-muted-foreground">No delivery window selected yet.</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end">
          {!selectedWindow ? (
            <p className="text-sm text-muted-foreground sm:mr-auto">
              Choose a window to continue.
            </p>
          ) : null}
          <Button type="button" onClick={handleSave} disabled={!selectedWindow}>
            Save delivery slot
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
