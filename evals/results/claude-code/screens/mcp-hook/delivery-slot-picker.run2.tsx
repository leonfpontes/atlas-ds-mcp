import { useState } from "react"
import { Ban, CalendarDays, Check, Clock, Truck, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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

// Example data. Replace with the delivery slots returned by the checkout API.

// Days the market delivers, as ISO dates (Sundays are closed).
const DELIVERY_DAYS: string[] = [
  "2026-12-08",
  "2026-12-09",
  "2026-12-10",
  "2026-12-11",
  "2026-12-12",
  "2026-12-14",
]

// Two-hour delivery windows, the same for every day.
const DELIVERY_WINDOWS: { id: string; start: string; end: string }[] = [
  { id: "08-10", start: "08:00", end: "10:00" },
  { id: "10-12", start: "10:00", end: "12:00" },
  { id: "12-14", start: "12:00", end: "14:00" },
  { id: "14-16", start: "14:00", end: "16:00" },
  { id: "16-18", start: "16:00", end: "18:00" },
  { id: "18-20", start: "18:00", end: "20:00" },
]

// Orders left per window on each day. 0 means the window is full.
const REMAINING_ORDERS: Record<string, Record<string, number>> = {
  "2026-12-08": { "08-10": 4, "10-12": 0, "12-14": 2, "14-16": 6, "16-18": 0, "18-20": 3 },
  "2026-12-09": { "08-10": 0, "10-12": 5, "12-14": 0, "14-16": 1, "16-18": 4, "18-20": 0 },
  "2026-12-10": { "08-10": 0, "10-12": 0, "12-14": 0, "14-16": 0, "16-18": 0, "18-20": 0 },
  "2026-12-11": { "08-10": 3, "10-12": 3, "12-14": 3, "14-16": 2, "16-18": 5, "18-20": 4 },
  "2026-12-12": { "08-10": 1, "10-12": 0, "12-14": 4, "14-16": 0, "16-18": 2, "18-20": 6 },
  "2026-12-14": { "08-10": 2, "10-12": 2, "12-14": 0, "14-16": 3, "16-18": 1, "18-20": 0 },
}

const dayLabelFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  day: "numeric",
  month: "long",
})

function formatDay(iso: string): string {
  return dayLabelFormatter.format(new Date(`${iso}T00:00:00`))
}

export default function DeliverySlotPicker() {
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [selectedWindowId, setSelectedWindowId] = useState<string | null>(null)

  const windowsForDay = DELIVERY_WINDOWS.map((window) => ({
    ...window,
    remaining: selectedDay ? (REMAINING_ORDERS[selectedDay]?.[window.id] ?? 0) : 0,
  }))

  const selectedWindow = windowsForDay.find((window) => window.id === selectedWindowId)
  const dayIsFullyBooked = selectedDay !== null && windowsForDay.every((window) => window.remaining === 0)
  const canConfirm = selectedDay !== null && selectedWindow !== undefined && selectedWindow.remaining > 0

  function handleDayChange(value: string) {
    setSelectedDay(value)
    setSelectedWindowId(null)
  }

  function handleConfirm() {
    if (!selectedDay || !selectedWindow) return
    toast.success(
      `Delivery set for ${formatDay(selectedDay)}, ${selectedWindow.start}–${selectedWindow.end}`,
    )
  }

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Choose a delivery slot</CardTitle>
        <CardDescription>
          Pick a day, then a two-hour window. Full windows can&apos;t be chosen.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="delivery-day" className="text-sm font-medium text-foreground">
            Delivery day
          </label>
          <Select value={selectedDay ?? ""} onValueChange={handleDayChange}>
            <SelectTrigger id="delivery-day" className="w-full">
              <CalendarDays aria-hidden="true" />
              <SelectValue placeholder="Choose a day" />
            </SelectTrigger>
            <SelectContent>
              {DELIVERY_DAYS.map((iso) => (
                <SelectItem key={iso} value={iso}>
                  {formatDay(iso)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <p id="delivery-window-label" className="text-sm font-medium text-foreground">
            Delivery window
          </p>

          {selectedDay === null ? (
            <p className="text-sm text-muted-foreground">Choose a day to see its windows.</p>
          ) : dayIsFullyBooked ? (
            <Alert variant="warning">
              <TriangleAlert aria-hidden="true" />
              <AlertTitle>No windows left on this day</AlertTitle>
              <AlertDescription>Choose another day to see open windows.</AlertDescription>
            </Alert>
          ) : (
            <div
              role="group"
              aria-labelledby="delivery-window-label"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {windowsForDay.map((window) => {
                const isFull = window.remaining === 0
                const isSelected = window.id === selectedWindowId
                const timeLabel = `${window.start}–${window.end}`

                return (
                  <Button
                    key={window.id}
                    type="button"
                    variant="outline"
                    disabled={isFull}
                    aria-pressed={isSelected}
                    aria-label={
                      isFull ? `${timeLabel}, full` : `${timeLabel}, ${window.remaining} left`
                    }
                    onClick={() => setSelectedWindowId(window.id)}
                    className={
                      "h-auto justify-between gap-3 px-3 py-2 " +
                      (isSelected ? "border-primary bg-info-subtle text-primary" : "")
                    }
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Clock aria-hidden="true" />
                      {timeLabel}
                    </span>
                    {isFull ? (
                      <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Ban aria-hidden="true" />
                        Full
                      </span>
                    ) : isSelected ? (
                      <span className="flex items-center gap-1 text-sm">
                        <Check aria-hidden="true" />
                        Selected
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {window.remaining} left
                      </span>
                    )}
                  </Button>
                )
              })}
            </div>
          )}
        </div>

        {selectedDay !== null && selectedWindow !== undefined && selectedWindow.remaining > 0 ? (
          <p className="flex items-center gap-2 text-sm text-foreground" aria-live="polite">
            <Truck aria-hidden="true" />
            Delivery on {formatDay(selectedDay)}, {selectedWindow.start}–{selectedWindow.end}
          </p>
        ) : null}
      </CardContent>

      <CardFooter className="flex flex-col items-stretch gap-2">
        <Button
          type="button"
          onClick={handleConfirm}
          disabled={!canConfirm}
          aria-describedby={canConfirm ? undefined : "delivery-confirm-hint"}
        >
          Use this delivery slot
        </Button>
        {!canConfirm ? (
          <p id="delivery-confirm-hint" className="text-sm text-muted-foreground">
            Choose a day and an open window to continue.
          </p>
        ) : null}
      </CardFooter>
    </Card>
  )
}
