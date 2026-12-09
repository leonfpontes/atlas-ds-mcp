import { useMemo, useState } from "react"
import { Clock, Truck, TriangleAlert } from "lucide-react"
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

type DeliveryDay = {
  value: string
  label: string
}

type TimeWindow = {
  value: string
  label: string
}

type WindowSlot = TimeWindow & {
  remaining: number
}

// Example data. Replace with the days and capacity returned by the delivery API.
const DELIVERY_DAYS: DeliveryDay[] = [
  { value: "2026-12-08", label: "Tuesday 8 December" },
  { value: "2026-12-09", label: "Wednesday 9 December" },
  { value: "2026-12-10", label: "Thursday 10 December" },
  { value: "2026-12-11", label: "Friday 11 December" },
  { value: "2026-12-12", label: "Saturday 12 December" },
  { value: "2026-12-13", label: "Sunday 13 December" },
  { value: "2026-12-14", label: "Monday 14 December" },
]

// Two-hour windows, in the order they are offered each day.
const TIME_WINDOWS: TimeWindow[] = [
  { value: "08-10", label: "8:00 am to 10:00 am" },
  { value: "10-12", label: "10:00 am to 12:00 pm" },
  { value: "12-14", label: "12:00 pm to 2:00 pm" },
  { value: "14-16", label: "2:00 pm to 4:00 pm" },
  { value: "16-18", label: "4:00 pm to 6:00 pm" },
  { value: "18-20", label: "6:00 pm to 8:00 pm" },
]

// Deliveries left per window, per day, in the order of TIME_WINDOWS. 0 means full.
const REMAINING_BY_DAY: Record<string, number[]> = {
  "2026-12-08": [3, 0, 5, 2, 0, 4],
  "2026-12-09": [0, 0, 1, 6, 2, 0],
  "2026-12-10": [4, 2, 0, 0, 3, 5],
  "2026-12-11": [0, 0, 0, 0, 0, 0],
  "2026-12-12": [6, 4, 2, 0, 1, 3],
  "2026-12-13": [2, 5, 0, 3, 0, 0],
  "2026-12-14": [1, 3, 4, 2, 6, 0],
}

function slotsForDay(day: string): WindowSlot[] {
  if (day === "") {
    return []
  }
  const remaining = REMAINING_BY_DAY[day] ?? TIME_WINDOWS.map(() => 0)
  return TIME_WINDOWS.map((window, index) => ({
    ...window,
    remaining: remaining[index] ?? 0,
  }))
}

export default function DeliverySlotPicker() {
  const [day, setDay] = useState("")
  const [windowValue, setWindowValue] = useState("")

  const slots = useMemo(() => slotsForDay(day), [day])

  const selectedDay = DELIVERY_DAYS.find((item) => item.value === day)
  const selectedSlot = slots.find(
    (slot) => slot.value === windowValue && slot.remaining > 0
  )
  const dayFullyBooked = day !== "" && slots.every((slot) => slot.remaining === 0)

  function handleDayChange(nextDay: string) {
    setDay(nextDay)
    setWindowValue("")
  }

  function handleConfirm() {
    if (!selectedDay || !selectedSlot) {
      return
    }
    toast.success(`Delivery set for ${selectedDay.label}, ${selectedSlot.label}`)
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck aria-hidden="true" className="size-5" />
          Delivery slot
        </CardTitle>
        <CardDescription>
          Choose a day and a two-hour window. Full windows can&apos;t be booked.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="delivery-day" className="text-sm font-medium">
            Day
          </label>
          <Select value={day} onValueChange={handleDayChange}>
            <SelectTrigger id="delivery-day" className="w-full">
              <SelectValue placeholder="Pick a day" />
            </SelectTrigger>
            <SelectContent>
              {DELIVERY_DAYS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label htmlFor="delivery-window" className="text-sm font-medium">
            Two-hour window
          </label>
          <Select
            value={windowValue}
            onValueChange={setWindowValue}
            disabled={day === ""}
          >
            <SelectTrigger id="delivery-window" className="w-full">
              <SelectValue
                placeholder={day === "" ? "Pick a day first" : "Pick a window"}
              />
            </SelectTrigger>
            <SelectContent>
              {slots.map((slot) => (
                <SelectItem
                  key={slot.value}
                  value={slot.value}
                  disabled={slot.remaining === 0}
                >
                  {slot.remaining === 0
                    ? `${slot.label} (full)`
                    : slot.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {dayFullyBooked && (
          <Alert variant="warning">
            <TriangleAlert aria-hidden="true" />
            <AlertTitle>No windows left on {selectedDay?.label}</AlertTitle>
            <AlertDescription>
              Pick another day to see open windows.
            </AlertDescription>
          </Alert>
        )}

        {selectedDay && selectedSlot && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock aria-hidden="true" className="size-4" />
            {selectedDay.label}, {selectedSlot.label}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-2">
        <Button size="lg" onClick={handleConfirm} disabled={!selectedSlot}>
          Use this delivery slot
        </Button>
        {!selectedSlot && (
          <p className="text-center text-sm text-muted-foreground">
            Choose a day and an open window to continue.
          </p>
        )}
      </CardFooter>
    </Card>
  )
}
