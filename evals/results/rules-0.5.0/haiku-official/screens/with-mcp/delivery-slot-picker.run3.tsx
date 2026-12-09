import { useState } from "react"
import { CircleAlert, CircleCheck, Clock, Truck } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type SlotWindow = { id: string; start: string; end: string; remaining: number }
type DeliveryDay = { id: string; weekday: string; date: string; windows: SlotWindow[] }

const DELIVERY_DAYS: DeliveryDay[] = [
  {
    id: "mon-2",
    weekday: "Mon",
    date: "2 Jun",
    windows: [
      { id: "08-10", start: "08:00", end: "10:00", remaining: 0 },
      { id: "10-12", start: "10:00", end: "12:00", remaining: 3 },
      { id: "12-14", start: "12:00", end: "14:00", remaining: 0 },
      { id: "14-16", start: "14:00", end: "16:00", remaining: 2 },
      { id: "16-18", start: "16:00", end: "18:00", remaining: 5 },
      { id: "18-20", start: "18:00", end: "20:00", remaining: 0 },
    ],
  },
  {
    id: "tue-3",
    weekday: "Tue",
    date: "3 Jun",
    windows: [
      { id: "08-10", start: "08:00", end: "10:00", remaining: 4 },
      { id: "10-12", start: "10:00", end: "12:00", remaining: 0 },
      { id: "12-14", start: "12:00", end: "14:00", remaining: 1 },
      { id: "14-16", start: "14:00", end: "16:00", remaining: 6 },
      { id: "16-18", start: "16:00", end: "18:00", remaining: 0 },
      { id: "18-20", start: "18:00", end: "20:00", remaining: 2 },
    ],
  },
  {
    id: "wed-4",
    weekday: "Wed",
    date: "4 Jun",
    windows: [
      { id: "08-10", start: "08:00", end: "10:00", remaining: 0 },
      { id: "10-12", start: "10:00", end: "12:00", remaining: 0 },
      { id: "12-14", start: "12:00", end: "14:00", remaining: 0 },
      { id: "14-16", start: "14:00", end: "16:00", remaining: 0 },
      { id: "16-18", start: "16:00", end: "18:00", remaining: 0 },
      { id: "18-20", start: "18:00", end: "20:00", remaining: 0 },
    ],
  },
  {
    id: "thu-5",
    weekday: "Thu",
    date: "5 Jun",
    windows: [
      { id: "08-10", start: "08:00", end: "10:00", remaining: 2 },
      { id: "10-12", start: "10:00", end: "12:00", remaining: 2 },
      { id: "12-14", start: "12:00", end: "14:00", remaining: 4 },
      { id: "14-16", start: "14:00", end: "16:00", remaining: 0 },
      { id: "16-18", start: "16:00", end: "18:00", remaining: 3 },
      { id: "18-20", start: "18:00", end: "20:00", remaining: 1 },
    ],
  },
  {
    id: "fri-6",
    weekday: "Fri",
    date: "6 Jun",
    windows: [
      { id: "08-10", start: "08:00", end: "10:00", remaining: 5 },
      { id: "10-12", start: "10:00", end: "12:00", remaining: 0 },
      { id: "12-14", start: "12:00", end: "14:00", remaining: 2 },
      { id: "14-16", start: "14:00", end: "16:00", remaining: 1 },
      { id: "16-18", start: "16:00", end: "18:00", remaining: 0 },
      { id: "18-20", start: "18:00", end: "20:00", remaining: 4 },
    ],
  },
]

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string | null>(null)
  const [windowId, setWindowId] = useState<string | null>(null)

  const selectedDay = DELIVERY_DAYS.find((day) => day.id === dayId) ?? null
  const selectedWindow =
    selectedDay?.windows.find((w) => w.id === windowId) ?? null
  const dayIsFull =
    selectedDay !== null && selectedDay.windows.every((w) => w.remaining === 0)

  function handleDayChange(value: string) {
    if (!value) return
    setDayId(value)
    setWindowId(null)
  }

  function handleWindowChange(value: string) {
    if (!value) return
    setWindowId(value)
  }

  function handleConfirm() {
    if (!selectedDay || !selectedWindow) return
    toast.success("Delivery slot saved", {
      description: `${selectedDay.weekday} ${selectedDay.date}, ${selectedWindow.start}–${selectedWindow.end}`,
    })
  }

  return (
    <main className="mx-auto w-full max-w-2xl p-4 sm:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Choose a delivery slot</CardTitle>
          <CardDescription>
            Pick a day, then a two-hour window. Full windows can't be booked.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <section className="flex flex-col gap-3" aria-labelledby="delivery-day-label">
            <h2
              id="delivery-day-label"
              className="flex items-center gap-2 text-sm font-medium text-foreground"
            >
              <Truck className="size-4 text-muted-foreground" aria-hidden="true" />
              Day
            </h2>
            <ToggleGroup
              type="single"
              variant="outline"
              value={dayId ?? ""}
              onValueChange={handleDayChange}
              aria-labelledby="delivery-day-label"
              className="flex-wrap"
            >
              {DELIVERY_DAYS.map((day) => (
                <ToggleGroupItem
                  key={day.id}
                  value={day.id}
                  className="flex h-auto flex-col items-center px-4 py-2"
                >
                  <span className="text-xs text-muted-foreground">{day.weekday}</span>
                  <span>{day.date}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="delivery-window-label">
            <h2
              id="delivery-window-label"
              className="flex items-center gap-2 text-sm font-medium text-foreground"
            >
              <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
              Two-hour window
            </h2>

            {selectedDay === null ? (
              <p className="text-sm text-muted-foreground">
                Choose a day to see its windows.
              </p>
            ) : dayIsFull ? (
              <Alert variant="warning">
                <CircleAlert />
                <AlertTitle>No windows left on {selectedDay.weekday} {selectedDay.date}</AlertTitle>
                <AlertDescription>Pick another day to find a delivery window.</AlertDescription>
              </Alert>
            ) : (
              <ToggleGroup
                type="single"
                variant="outline"
                value={windowId ?? ""}
                onValueChange={handleWindowChange}
                aria-labelledby="delivery-window-label"
                className="grid grid-cols-2 gap-2 sm:grid-cols-3"
              >
                {selectedDay.windows.map((w) => {
                  const full = w.remaining === 0
                  return (
                    <ToggleGroupItem
                      key={w.id}
                      value={w.id}
                      disabled={full}
                      className="flex h-auto flex-col items-start rounded-md border px-3 py-2 data-[state=on]:border-primary"
                    >
                      <span>
                        {w.start}–{w.end}
                      </span>
                      {full ? (
                        <Badge variant="secondary">Full</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {w.remaining} left
                        </span>
                      )}
                    </ToggleGroupItem>
                  )
                })}
              </ToggleGroup>
            )}
          </section>
        </CardContent>

        <CardFooter className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            {selectedDay && selectedWindow ? (
              <>
                <CircleCheck className="size-4 text-success" aria-hidden="true" />
                <span className="text-foreground">
                  {selectedDay.weekday} {selectedDay.date}, {selectedWindow.start}–{selectedWindow.end}
                </span>
              </>
            ) : (
              "Choose a day and a window to continue."
            )}
          </p>
          <Button onClick={handleConfirm} disabled={!selectedDay || !selectedWindow}>
            Confirm delivery slot
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
