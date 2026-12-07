import { useState } from "react"
import { Ban, Check, Clock, Truck } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"

const WINDOWS = [
  { id: "08-10", label: "8:00 – 10:00" },
  { id: "10-12", label: "10:00 – 12:00" },
  { id: "12-14", label: "12:00 – 14:00" },
  { id: "14-16", label: "14:00 – 16:00" },
  { id: "16-18", label: "16:00 – 18:00" },
  { id: "18-20", label: "18:00 – 20:00" },
]

// capacity[i] is the number of deliveries still open in WINDOWS[i]. 0 means full.
const DAYS = [
  { id: "mon", label: "Monday 12 May", capacity: [2, 0, 4, 3, 1, 0] },
  { id: "tue", label: "Tuesday 13 May", capacity: [0, 0, 1, 2, 0, 0] },
  { id: "wed", label: "Wednesday 14 May", capacity: [3, 2, 0, 5, 4, 2] },
  { id: "thu", label: "Thursday 15 May", capacity: [1, 3, 2, 0, 2, 1] },
  { id: "fri", label: "Friday 16 May", capacity: [4, 4, 3, 2, 0, 0] },
]

export default function DeliverySlotPicker() {
  const [dayId, setDayId] = useState<string>(DAYS[0].id)
  const [windowId, setWindowId] = useState<string | null>(null)

  const day = DAYS.find((d) => d.id === dayId) ?? DAYS[0]
  const slots = WINDOWS.map((w, i) => ({ ...w, remaining: day.capacity[i] ?? 0 }))
  const selectedSlot = slots.find((s) => s.id === windowId && s.remaining > 0) ?? null
  const dayFullyBooked = slots.every((s) => s.remaining === 0)

  const handleDayChange = (value: string | null) => {
    if (!value) return
    setDayId(value)
    setWindowId(null)
  }

  const handleConfirm = () => {
    if (!selectedSlot) return
    toast.success(`Delivery set for ${day.label}, ${selectedSlot.label}`)
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground">
      <Toaster />

      <div className="mx-auto w-full max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="size-5" aria-hidden="true" />
              Delivery slot
            </CardTitle>
            <CardDescription>
              Choose a day and a two-hour window for your delivery.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="delivery-day" className="text-sm font-medium">
                Delivery day
              </label>
              <Select value={dayId} onValueChange={handleDayChange}>
                <SelectTrigger id="delivery-day" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <span id="delivery-window-label" className="text-sm font-medium">
                Two-hour window
              </span>
              <div
                role="group"
                aria-labelledby="delivery-window-label"
                className="grid grid-cols-2 gap-2 sm:grid-cols-3"
              >
                {slots.map((slot) => {
                  const isFull = slot.remaining === 0
                  const isActive = slot.id === windowId
                  return (
                    <Button
                      key={slot.id}
                      type="button"
                      variant="outline"
                      disabled={isFull}
                      aria-pressed={isActive}
                      aria-label={
                        isFull
                          ? `${slot.label}, full`
                          : `${slot.label}, ${slot.remaining} left`
                      }
                      onClick={() => setWindowId(slot.id)}
                      className={`h-auto flex-col items-stretch gap-1 py-3 text-left ${
                        isActive ? "border-primary bg-sidebar-accent" : ""
                      }`}
                    >
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-medium">
                          <Clock className="size-4" aria-hidden="true" />
                          {slot.label}
                        </span>
                        {isActive && (
                          <Check className="size-4 text-primary" aria-hidden="true" />
                        )}
                      </span>
                      <span
                        className={`flex items-center gap-1 text-xs ${
                          isFull ? "text-muted-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {isFull ? (
                          <>
                            <Ban className="size-3" aria-hidden="true" />
                            Full
                          </>
                        ) : (
                          `${slot.remaining} ${slot.remaining === 1 ? "slot" : "slots"} left`
                        )}
                      </span>
                    </Button>
                  )
                })}
              </div>
            </div>

            {dayFullyBooked && (
              <Alert variant="warning">
                <Ban />
                <AlertTitle>No windows left on {day.label}</AlertTitle>
                <AlertDescription>
                  Choose another day to see open delivery windows.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>

          <CardFooter className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {selectedSlot
                ? `Selected: ${day.label}, ${selectedSlot.label}`
                : "Choose an open window to continue."}
            </p>
            <Button type="button" onClick={handleConfirm} disabled={!selectedSlot}>
              Confirm delivery slot
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  )
}
