import { useMemo, useState } from "react"
import { Truck, Moon, CircleCheck } from "lucide-react"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

type DriverStatus = "available" | "on_delivery" | "off_shift"

type Driver = {
  id: string
  name: string
  vehicle: string
  zone: string
  status: DriverStatus
  activeDrops: number
  shiftEnds: string
}

const STATUS_ORDER: DriverStatus[] = ["available", "on_delivery", "off_shift"]

const STATUS_META: Record<
  DriverStatus,
  {
    label: string
    description: string
    dot: string
    ring: string
    badge: string
    icon: typeof Truck
    nextLabel: string
  }
> = {
  available: {
    label: "Available",
    description: "Ready for a new dispatch",
    dot: "bg-emerald-500",
    ring: "border-emerald-500/40",
    badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    icon: CircleCheck,
    nextLabel: "Mark on delivery",
  },
  on_delivery: {
    label: "On delivery",
    description: "Currently out with orders",
    dot: "bg-amber-500",
    ring: "border-amber-500/40",
    badge: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    icon: Truck,
    nextLabel: "Mark off shift",
  },
  off_shift: {
    label: "Off shift",
    description: "Not taking dispatches",
    dot: "bg-zinc-400",
    ring: "border-zinc-400/40",
    badge: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400",
    icon: Moon,
    nextLabel: "Mark available",
  },
}

const INITIAL_DRIVERS: Driver[] = [
  {
    id: "drv-101",
    name: "Maya Okafor",
    vehicle: "Cargo van",
    zone: "North Hills",
    status: "available",
    activeDrops: 0,
    shiftEnds: "17:00",
  },
  {
    id: "drv-102",
    name: "Liam Brennan",
    vehicle: "Electric bike",
    zone: "Riverside",
    status: "on_delivery",
    activeDrops: 3,
    shiftEnds: "16:30",
  },
  {
    id: "drv-103",
    name: "Priya Raman",
    vehicle: "Hatchback",
    zone: "Old Town",
    status: "on_delivery",
    activeDrops: 1,
    shiftEnds: "18:00",
  },
  {
    id: "drv-104",
    name: "Tomasz Kowal",
    vehicle: "Cargo van",
    zone: "Eastgate",
    status: "available",
    activeDrops: 0,
    shiftEnds: "15:00",
  },
  {
    id: "drv-105",
    name: "Hana Sato",
    vehicle: "Electric bike",
    zone: "Fernhill Central",
    status: "off_shift",
    activeDrops: 0,
    shiftEnds: "—",
  },
  {
    id: "drv-106",
    name: "Diego Ruiz",
    vehicle: "Hatchback",
    zone: "Westside",
    status: "off_shift",
    activeDrops: 0,
    shiftEnds: "—",
  },
]

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export default function DriverStatusPanel() {
  const [drivers, setDrivers] = useState<Driver[]>(INITIAL_DRIVERS)

  const counts = useMemo(() => {
    const result: Record<DriverStatus, number> = {
      available: 0,
      on_delivery: 0,
      off_shift: 0,
    }
    for (const driver of drivers) result[driver.status] += 1
    return result
  }, [drivers])

  function advanceStatus(id: string) {
    setDrivers((current) =>
      current.map((driver) => {
        if (driver.id !== id) return driver
        const nextStatus =
          STATUS_ORDER[(STATUS_ORDER.indexOf(driver.status) + 1) % STATUS_ORDER.length]
        toast.success(`${driver.name} is now ${STATUS_META[nextStatus].label.toLowerCase()}`)
        return {
          ...driver,
          status: nextStatus,
          activeDrops: nextStatus === "on_delivery" ? Math.max(driver.activeDrops, 1) : 0,
        }
      })
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Driver status</h1>
        <p className="text-sm text-muted-foreground">
          Fernhill Market dispatch. Live availability for delivery drivers.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Status summary">
        {STATUS_ORDER.map((status) => {
          const meta = STATUS_META[status]
          const Icon = meta.icon
          return (
            <Card key={status} className={meta.ring}>
              <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{meta.label}</p>
                  <p className="text-3xl font-semibold tabular-nums">{counts[status]}</p>
                </div>
                <div className={`flex size-10 items-center justify-center rounded-full ${meta.badge}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <section aria-label="Drivers" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {drivers.map((driver) => {
          const meta = STATUS_META[driver.status]
          const Icon = meta.icon
          return (
            <Card key={driver.id} className={`border-l-4 ${meta.ring}`}>
              <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarFallback>{initialsOf(driver.name)}</AvatarFallback>
                    </Avatar>
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-background ${meta.dot}`}
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <CardTitle className="text-base">{driver.name}</CardTitle>
                    <CardDescription>
                      {driver.vehicle} · {driver.zone}
                    </CardDescription>
                  </div>
                </div>
                <Badge className={`gap-1 border-transparent ${meta.badge}`}>
                  <Icon className="size-3.5" aria-hidden="true" />
                  {meta.label}
                </Badge>
              </CardHeader>

              <CardContent className="flex items-center justify-between gap-4">
                <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                  <dt className="text-muted-foreground">Active drops</dt>
                  <dd className="text-right font-medium tabular-nums">{driver.activeDrops}</dd>
                  <dt className="text-muted-foreground">Shift ends</dt>
                  <dd className="text-right font-medium tabular-nums">{driver.shiftEnds}</dd>
                </dl>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => advanceStatus(driver.id)}
                  aria-label={`${meta.nextLabel} for ${driver.name}`}
                >
                  {meta.nextLabel}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <footer className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        {STATUS_ORDER.map((status) => (
          <span key={status} className="flex items-center gap-2">
            <span className={`size-2.5 rounded-full ${STATUS_META[status].dot}`} aria-hidden="true" />
            {STATUS_META[status].label}: {STATUS_META[status].description}
          </span>
        ))}
      </footer>
    </div>
  )
}
