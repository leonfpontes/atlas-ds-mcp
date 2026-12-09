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
import { Separator } from "@/components/ui/separator"

type TimeWindow = {
  id: string
  label: string
}

type DeliveryDay = {
  id: string
  weekday: string
  date: string
  // Open spots per time window. A value of 0 means the window is full.
  remaining: Record<string, number>
}

const TIME_WINDOWS: TimeWindow[] = [
  { id: "08-10", label: "8:00 – 10:00 AM" },
  { id: "10-12", label: "10:00 AM – 12:00 PM" },
  { id: "12-14", label: "12:00 – 2:00 PM" },
  { id: "14-16", label: "2:00 – 4:00 PM" },
  { id: "16-18", label: "4:00 – 6:00 PM" },
  { id: "18-20", label: "6:00 – 8:00 PM" },
]

const DELIVERY_DAYS: DeliveryDay[] = [
  {
    id: "2025-10-14",
    weekday: "Tue",
    date: "14 Oct",
    remaining: { "08-10": 4, "10-12": 0, "12-14": 2, "14-16": 5, "16-18": 0, "18-20": 1 },
  },
  {
    id: "2025-10-15",
    weekday: "Wed",
    date: "15 Oct",
    remaining: { "08-10": 3, "10-12": 3, "12-14": 0, "14-16": 0, "16-18": 4, "18-20": 2 },
  },
  {
    id: "2025-10-16",
    weekday: "Thu",
    date: "16 Oct",
    remaining: { "08-10": 0, "10-12": 0, "12-14": 0, "14-16": 0, "16-18": 0, "18-20": 0 },
  },
  {
    id: "2025-10-17",
    weekday: "Fri",
    date: "17 Oct",
    remaining: { "08-10": 6, "10-12": 4, "12-14": 3, "14-16": 2, "16-18": 1, "18-20": 0 },
  },
  {
    id: "2025-10-18",
    weekday: "Sat",
    date: "18 Oct",
    remaining: { "08-10": 2, "10-12": 1, "12-14": 0, "14-16": 3, "16-18": 2, "18-20": 4 },
  },
  {
    id: "2025-10-19",
    weekday: "Sun",
    date: "19 Oct",
    remaining: { "08-10": 5, "10-12": 5, "12-14": 4, "14-16": 0, "16-18": 3, "18-20": 3 },
  },
]

const LOW_STOCK_THRESHOLD = 2

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string | null>(null)
  const [windowId, setWindowId] = useState<string | null>(null)

  const selectedDay = DELIVERY_DAYS.find((day) => day.id === dayId) ?? null
  const selectedWindow = TIME_WINDOWS.find((window) => window.id === windowId) ?? null

  const hasOpenSlots = (day: DeliveryDay) =>
    Object.values(day.remaining).some((count) => count > 0)

  const handleDaySelect = (id: string) => {
    setDayId(id)
    setWindowId(null)
  }

  const handleConfirm = () => {
    if (!selectedDay || !selectedWindow) return
    toast.success("Delivery slot reserved", {
      description: `${selectedDay.weekday} ${selectedDay.date}, ${selectedWindow.label}`,
    })
  }

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="size-5" aria-hidden="true" />
          Choose a delivery slot
        </CardTitle>
        <CardDescription>
          Pick a day, then a two-hour delivery window. Full windows can't be selected.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <section aria-labelledby="delivery-day-heading" className="space-y-3">
          <h3
            id="delivery-day-heading"
            className="flex items-center gap-2 text-sm font-medium"
          >
            <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
            Day
          </h3>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {DELIVERY_DAYS.map((day) => {
              const available = hasOpenSlots(day)
              const selected = day.id === dayId
              return (
                <Button
                  key={day.id}
                  type="button"
                  variant={selected ? "default" : "outline"}
                  disabled={!available}
                  aria-pressed={selected}
                  onClick={() => handleDaySelect(day.id)}
                  className="flex h-auto flex-col py-2"
                >
                  <span className="text-xs font-normal opacity-80">{day.weekday}</span>
                  <span className="text-sm font-semibold">{day.date}</span>
                  {!available && (
                    <span className="text-[10px] font-normal opacity-70">Fully booked</span>
                  )}
                </Button>
              )
            })}
          </div>
        </section>

        <Separator />

        <section aria-labelledby="delivery-window-heading" className="space-y-3">
          <h3
            id="delivery-window-heading"
            className="flex items-center gap-2 text-sm font-medium"
          >
            <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
            Time window
          </h3>

          {!selectedDay ? (
            <p className="text-sm text-muted-foreground">Select a day to see open windows.</p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {TIME_WINDOWS.map((window) => {
                const count = selectedDay.remaining[window.id] ?? 0
                const full = count === 0
                const selected = window.id === windowId
                return (
                  <Button
                    key={window.id}
                    type="button"
                    variant={selected ? "default" : "outline"}
                    disabled={full}
                    aria-pressed={selected}
                    onClick={() => setWindowId(window.id)}
                    className="flex h-auto items-center justify-between gap-3 px-4 py-3"
                  >
                    <span className="text-sm font-medium">{window.label}</span>
                    {full ? (
                      <Badge variant="secondary">Full</Badge>
                    ) : selected ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : count <= LOW_STOCK_THRESHOLD ? (
                      <Badge variant="outline">
                        {count} {count === 1 ? "spot" : "spots"} left
                      </Badge>
                    ) : null}
                  </Button>
                )
              })}
            </div>
          )}
        </section>
      </CardContent>

      <CardFooter className="flex flex-col items-stretch gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {selectedDay && selectedWindow
            ? `${selectedDay.weekday} ${selectedDay.date}, ${selectedWindow.label}`
            : "No slot selected"}
        </p>
        <Button type="button" onClick={handleConfirm} disabled={!selectedDay || !selectedWindow}>
          Confirm delivery slot
        </Button>
      </CardFooter>
    </Card>
  )
}
