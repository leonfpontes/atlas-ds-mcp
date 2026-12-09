import { useState } from "react"
import { CircleAlert, Clock, Truck } from "lucide-react"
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

type Day = {
  id: string
  weekday: string
  date: string
}

type Slot = {
  id: string
  window: string
  full: boolean
}

const DAYS: Day[] = [
  { id: "2025-06-12", weekday: "Thu", date: "12 Jun" },
  { id: "2025-06-13", weekday: "Fri", date: "13 Jun" },
  { id: "2025-06-14", weekday: "Sat", date: "14 Jun" },
  { id: "2025-06-15", weekday: "Sun", date: "15 Jun" },
  { id: "2025-06-16", weekday: "Mon", date: "16 Jun" },
]

const SLOTS_BY_DAY: Record<string, Slot[]> = {
  "2025-06-12": [
    { id: "08-10", window: "08:00–10:00", full: false },
    { id: "10-12", window: "10:00–12:00", full: true },
    { id: "12-14", window: "12:00–14:00", full: false },
    { id: "16-18", window: "16:00–18:00", full: false },
    { id: "18-20", window: "18:00–20:00", full: true },
  ],
  "2025-06-13": [
    { id: "08-10", window: "08:00–10:00", full: true },
    { id: "10-12", window: "10:00–12:00", full: false },
    { id: "12-14", window: "12:00–14:00", full: true },
    { id: "16-18", window: "16:00–18:00", full: false },
    { id: "18-20", window: "18:00–20:00", full: false },
  ],
  "2025-06-14": [
    { id: "08-10", window: "08:00–10:00", full: false },
    { id: "10-12", window: "10:00–12:00", full: false },
    { id: "12-14", window: "12:00–14:00", full: false },
    { id: "16-18", window: "16:00–18:00", full: true },
    { id: "18-20", window: "18:00–20:00", full: true },
  ],
  "2025-06-15": [
    { id: "08-10", window: "08:00–10:00", full: true },
    { id: "10-12", window: "10:00–12:00", full: true },
    { id: "12-14", window: "12:00–14:00", full: false },
    { id: "16-18", window: "16:00–18:00", full: false },
    { id: "18-20", window: "18:00–20:00", full: false },
  ],
  "2025-06-16": [
    { id: "08-10", window: "08:00–10:00", full: false },
    { id: "10-12", window: "10:00–12:00", full: false },
    { id: "12-14", window: "12:00–14:00", full: false },
    { id: "16-18", window: "16:00–18:00", full: false },
    { id: "18-20", window: "18:00–20:00", full: false },
  ],
}

export default function DeliverySlotPicker() {
  const [selectedDayId, setSelectedDayId] = useState<string>("")
  const [selectedSlotId, setSelectedSlotId] = useState<string>("")

  const selectedDay = DAYS.find((day) => day.id === selectedDayId)
  const slots = selectedDay ? (SLOTS_BY_DAY[selectedDay.id] ?? []) : []
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId)
  const canConfirm = Boolean(selectedDay && selectedSlot)

  function handleDayChange(value: string) {
    if (!value) return
    setSelectedDayId(value)
    setSelectedSlotId("")
  }

  function handleSlotChange(value: string) {
    if (!value) return
    setSelectedSlotId(value)
  }

  function handleConfirm() {
    if (!selectedDay || !selectedSlot) return
    toast.success(
      `Delivery set for ${selectedDay.weekday} ${selectedDay.date}, ${selectedSlot.window}`
    )
  }

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Delivery slot</CardTitle>
        <CardDescription>
          Choose a day and a two-hour window for your order.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        <section className="flex flex-col gap-2">
          <h3 className="flex items-center gap-2 text-sm font-medium">
            <Truck className="size-4 text-muted-foreground" aria-hidden="true" />
            Day
          </h3>
          <ToggleGroup
            type="single"
            variant="outline"
            value={selectedDayId}
            onValueChange={handleDayChange}
            aria-label="Delivery day"
            className="flex flex-wrap justify-start"
          >
            {DAYS.map((day) => (
              <ToggleGroupItem
                key={day.id}
                value={day.id}
                className="flex h-auto flex-col items-center px-4 py-2"
              >
                <span className="text-xs text-muted-foreground">{day.weekday}</span>
                <span className="text-sm font-medium">{day.date}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="flex items-center gap-2 text-sm font-medium">
            <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
            Time window
          </h3>

          {selectedDay ? (
            <ToggleGroup
              type="single"
              variant="outline"
              value={selectedSlotId}
              onValueChange={handleSlotChange}
              aria-label={`Time windows for ${selectedDay.weekday} ${selectedDay.date}`}
              className="flex flex-wrap justify-start"
            >
              {slots.map((slot) => (
                <ToggleGroupItem
                  key={slot.id}
                  value={slot.id}
                  disabled={slot.full}
                  className="flex h-auto flex-col items-center px-4 py-2"
                >
                  <span className="text-sm font-medium">{slot.window}</span>
                  {slot.full ? (
                    <span className="text-xs text-muted-foreground">Full</span>
                  ) : null}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ) : (
            <p className="text-sm text-muted-foreground">
              Choose a day to see its time windows.
            </p>
          )}

          {selectedDay ? (
            <p className="text-sm text-muted-foreground">
              Full windows are unavailable. Pick another window or day.
            </p>
          ) : null}
        </section>
      </CardContent>

      <CardFooter className="flex flex-col items-stretch gap-3 border-t pt-6">
        {canConfirm ? (
          <p className="text-sm">
            Delivery on{" "}
            <span className="font-medium">
              {selectedDay?.weekday} {selectedDay?.date}
            </span>
            , <span className="font-medium">{selectedSlot?.window}</span>
          </p>
        ) : (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CircleAlert className="size-4" aria-hidden="true" />
            Choose a day and a time window to continue.
          </p>
        )}
        <Button size="lg" onClick={handleConfirm} disabled={!canConfirm}>
          Confirm delivery slot
        </Button>
      </CardFooter>
    </Card>
  )
}
