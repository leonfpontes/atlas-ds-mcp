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
import { Separator } from "@/components/ui/separator"

const STORE_NAME = "Fernhill Market"
const DAY_COUNT = 7
const LOW_STOCK_THRESHOLD = 2

const TIME_WINDOWS = [
  { id: "08-10", label: "8:00 AM – 10:00 AM" },
  { id: "10-12", label: "10:00 AM – 12:00 PM" },
  { id: "12-14", label: "12:00 PM – 2:00 PM" },
  { id: "14-16", label: "2:00 PM – 4:00 PM" },
  { id: "16-18", label: "4:00 PM – 6:00 PM" },
  { id: "18-20", label: "6:00 PM – 8:00 PM" },
] as const

type WindowId = (typeof TIME_WINDOWS)[number]["id"]

// Remaining delivery capacity keyed by day offset (0 = today) and window id.
const SLOT_CAPACITY: Record<number, Record<WindowId, number>> = {
  0: { "08-10": 4, "10-12": 0, "12-14": 6, "14-16": 2, "16-18": 0, "18-20": 5 },
  1: { "08-10": 6, "10-12": 3, "12-14": 0, "14-16": 5, "16-18": 1, "18-20": 4 },
  2: { "08-10": 0, "10-12": 5, "12-14": 4, "14-16": 0, "16-18": 6, "18-20": 2 },
  3: { "08-10": 3, "10-12": 2, "12-14": 5, "14-16": 4, "16-18": 0, "18-20": 0 },
  4: { "08-10": 5, "10-12": 6, "12-14": 1, "14-16": 3, "16-18": 4, "18-20": 6 },
  5: { "08-10": 2, "10-12": 0, "12-14": 0, "14-16": 6, "16-18": 5, "18-20": 3 },
  6: { "08-10": 6, "10-12": 4, "12-14": 3, "14-16": 0, "16-18": 2, "18-20": 5 },
}

type DayOption = {
  offset: number
  weekday: string
  date: string
  isoLabel: string
}

export default function DeliverySlotPicker() {
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [selectedWindow, setSelectedWindow] = useState<WindowId | null>(null)
  const [confirmed, setConfirmed] = useState<{ day: string; window: string } | null>(null)

  const days = useMemo<DayOption[]>(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return Array.from({ length: DAY_COUNT }, (_, offset) => {
      const d = new Date(today)
      d.setDate(today.getDate() + offset)
      return {
        offset,
        weekday: offset === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }),
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        isoLabel: d.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        }),
      }
    })
  }, [])

  const remainingFor = (day: number, windowId: WindowId) =>
    SLOT_CAPACITY[day]?.[windowId] ?? 0

  const handleSelectDay = (offset: number) => {
    setSelectedDay(offset)
    setConfirmed(null)
    // Clear the chosen window if it is full on the newly selected day.
    if (selectedWindow && remainingFor(offset, selectedWindow) <= 0) {
      setSelectedWindow(null)
    }
  }

  const handleSelectWindow = (windowId: WindowId) => {
    setSelectedWindow(windowId)
    setConfirmed(null)
  }

  const handleConfirm = () => {
    if (selectedDay === null || selectedWindow === null) return
    const day = days[selectedDay]
    const window = TIME_WINDOWS.find((w) => w.id === selectedWindow)
    if (!day || !window) return

    if (remainingFor(selectedDay, selectedWindow) <= 0) {
      toast.error("That window just filled up. Please pick another time.")
      setSelectedWindow(null)
      return
    }

    const summary = { day: day.isoLabel, window: window.label }
    setConfirmed(summary)
    toast.success(`Delivery scheduled for ${summary.day}, ${summary.window}`)
  }

  const selectedDayOption = selectedDay !== null ? days[selectedDay] : null
  const selectedWindowOption = TIME_WINDOWS.find((w) => w.id === selectedWindow) ?? null
  const canConfirm = selectedDay !== null && selectedWindow !== null

  return (
    <div className="mx-auto w-full max-w-2xl p-4 sm:p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Truck className="size-4" aria-hidden="true" />
            <span className="text-sm font-medium">{STORE_NAME} Delivery</span>
          </div>
          <CardTitle className="text-xl">Choose a delivery time</CardTitle>
          <CardDescription>
            Pick a day, then a two-hour window. Full windows can't be selected.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <section aria-labelledby="day-heading" className="space-y-3">
            <h2
              id="day-heading"
              className="flex items-center gap-2 text-sm font-semibold text-foreground"
            >
              <CalendarDays className="size-4" aria-hidden="true" />
              Day
            </h2>
            <div
              role="radiogroup"
              aria-labelledby="day-heading"
              className="grid grid-cols-4 gap-2 sm:grid-cols-7"
            >
              {days.map((day) => {
                const isSelected = selectedDay === day.offset
                return (
                  <button
                    key={day.offset}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectDay(day.offset)}
                    className={[
                      "flex flex-col items-center rounded-md border px-2 py-3 text-sm transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background hover:bg-accent hover:text-accent-foreground",
                    ].join(" ")}
                  >
                    <span className="font-medium">{day.weekday}</span>
                    <span className={isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}>
                      {day.date}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <Separator />

          <section aria-labelledby="window-heading" className="space-y-3">
            <h2
              id="window-heading"
              className="flex items-center gap-2 text-sm font-semibold text-foreground"
            >
              <Clock className="size-4" aria-hidden="true" />
              Time window
            </h2>

            {selectedDay === null ? (
              <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
                Select a day to see available time windows.
              </p>
            ) : (
              <div
                role="radiogroup"
                aria-labelledby="window-heading"
                className="grid gap-2 sm:grid-cols-2"
              >
                {TIME_WINDOWS.map((window) => {
                  const remaining = remainingFor(selectedDay, window.id)
                  const isFull = remaining <= 0
                  const isLow = !isFull && remaining <= LOW_STOCK_THRESHOLD
                  const isSelected = selectedWindow === window.id

                  return (
                    <button
                      key={window.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-disabled={isFull}
                      disabled={isFull}
                      onClick={() => handleSelectWindow(window.id)}
                      className={[
                        "flex items-center justify-between rounded-md border px-4 py-3 text-left text-sm transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isFull
                          ? "cursor-not-allowed border-dashed bg-muted text-muted-foreground line-through opacity-70"
                          : isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input bg-background hover:bg-accent hover:text-accent-foreground",
                      ].join(" ")}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        {isSelected && <Check className="size-4" aria-hidden="true" />}
                        {window.label}
                      </span>
                      {isFull ? (
                        <Badge variant="secondary">Full</Badge>
                      ) : isLow ? (
                        <Badge variant="outline">Only {remaining} left</Badge>
                      ) : null}
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          {confirmed && (
            <div
              role="status"
              className="rounded-md border border-primary/30 bg-primary/5 p-4 text-sm"
            >
              <p className="font-medium text-foreground">Delivery scheduled</p>
              <p className="text-muted-foreground">
                {confirmed.day}, {confirmed.window}
              </p>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {selectedDayOption && selectedWindowOption
              ? `${selectedDayOption.isoLabel}, ${selectedWindowOption.label}`
              : "No delivery time selected"}
          </p>
          <Button onClick={handleConfirm} disabled={!canConfirm} className="w-full sm:w-auto">
            Confirm delivery time
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
