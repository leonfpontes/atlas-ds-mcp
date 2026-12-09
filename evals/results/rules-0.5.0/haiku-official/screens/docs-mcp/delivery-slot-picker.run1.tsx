import { useState } from "react"
import { toast } from "sonner"
import { Ban, Check, Clock, CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Toaster } from "@/components/ui/sonner"

type Day = { id: string; label: string }
type Window = { id: string; label: string }

const DAYS: Day[] = [
  { id: "mon", label: "Mon 14 Jul" },
  { id: "tue", label: "Tue 15 Jul" },
  { id: "wed", label: "Wed 16 Jul" },
  { id: "thu", label: "Thu 17 Jul" },
  { id: "fri", label: "Fri 18 Jul" },
]

const WINDOWS: Window[] = [
  { id: "08-10", label: "8:00–10:00" },
  { id: "10-12", label: "10:00–12:00" },
  { id: "12-14", label: "12:00–14:00" },
  { id: "14-16", label: "14:00–16:00" },
  { id: "16-18", label: "16:00–18:00" },
  { id: "18-20", label: "18:00–20:00" },
]

// Remaining deliveries per day and window. A value of 0 means the slot is full.
const REMAINING: Record<string, Record<string, number>> = {
  mon: { "08-10": 4, "10-12": 0, "12-14": 2, "14-16": 5, "16-18": 0, "18-20": 3 },
  tue: { "08-10": 6, "10-12": 3, "12-14": 0, "14-16": 1, "16-18": 4, "18-20": 0 },
  wed: { "08-10": 0, "10-12": 0, "12-14": 0, "14-16": 2, "16-18": 3, "18-20": 5 },
  thu: { "08-10": 5, "10-12": 4, "12-14": 3, "14-16": 0, "16-18": 2, "18-20": 1 },
  fri: { "08-10": 2, "10-12": 0, "12-14": 6, "14-16": 4, "16-18": 0, "18-20": 0 },
}

function remainingFor(dayId: string, windowId: string): number {
  return REMAINING[dayId]?.[windowId] ?? 0
}

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string>(DAYS[0].id)
  const [windowId, setWindowId] = useState<string | null>(null)

  const selectedDay = DAYS.find((d) => d.id === dayId)
  const selectedWindow = WINDOWS.find((w) => w.id === windowId)

  function handleDayChange(value: string) {
    if (!value) return
    setDayId(value)
    if (windowId && remainingFor(value, windowId) === 0) {
      setWindowId(null)
    }
  }

  function handleConfirm() {
    if (!selectedDay || !selectedWindow) return
    toast.success("Delivery slot saved", {
      description: `${selectedDay.label}, ${selectedWindow.label}`,
    })
  }

  return (
    <main className="min-h-screen bg-background p-4 text-foreground sm:p-8">
      <Toaster />

      <Card className="mx-auto w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Choose a delivery slot</CardTitle>
          <CardDescription>
            Fernhill Market delivers in two-hour windows. Full windows cannot be selected.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-8">
          <section className="flex flex-col gap-3">
            <h2
              id="delivery-day-label"
              className="flex items-center gap-2 text-sm font-medium text-foreground"
            >
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
              Day
            </h2>
            <ToggleGroup
              type="single"
              variant="outline"
              value={dayId}
              onValueChange={handleDayChange}
              aria-labelledby="delivery-day-label"
              className="flex-wrap justify-start"
            >
              {DAYS.map((day) => (
                <ToggleGroupItem key={day.id} value={day.id}>
                  {day.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </section>

          <section className="flex flex-col gap-3">
            <h2
              id="delivery-window-label"
              className="flex items-center gap-2 text-sm font-medium text-foreground"
            >
              <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
              Two-hour window
            </h2>
            <div
              role="group"
              aria-labelledby="delivery-window-label"
              className="grid grid-cols-2 gap-3 sm:grid-cols-3"
            >
              {WINDOWS.map((window) => {
                const remaining = remainingFor(dayId, window.id)
                const isFull = remaining === 0
                const isSelected = windowId === window.id

                return (
                  <Button
                    key={window.id}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    disabled={isFull}
                    aria-pressed={isSelected}
                    onClick={() => setWindowId(window.id)}
                    className="h-auto flex-col items-start gap-1 py-3"
                  >
                    <span className="font-medium">{window.label}</span>
                    {isFull ? (
                      <span
                        className={
                          "flex items-center gap-1 text-xs " +
                          (isSelected ? "text-primary-foreground" : "text-muted-foreground")
                        }
                      >
                        <Ban className="size-3" aria-hidden="true" />
                        Full
                      </span>
                    ) : (
                      <span
                        className={
                          "flex items-center gap-1 text-xs " +
                          (isSelected ? "text-primary-foreground" : "text-muted-foreground")
                        }
                      >
                        {isSelected && <Check className="size-3" aria-hidden="true" />}
                        {remaining} {remaining === 1 ? "slot" : "slots"} left
                      </span>
                    )}
                  </Button>
                )
              })}
            </div>
          </section>
        </CardContent>

        <CardFooter className="flex flex-col items-stretch gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {selectedDay && selectedWindow
              ? `Delivery on ${selectedDay.label}, ${selectedWindow.label}`
              : "Choose a window to continue."}
          </p>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={!selectedDay || !selectedWindow}
          >
            Confirm delivery slot
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
