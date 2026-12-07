import { useState } from "react"
import { toast } from "sonner"
import { Truck, Clock, Moon, RefreshCw, MapPin } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

type DriverStatus = "available" | "on-delivery" | "off-shift"

type Driver = {
  id: string
  name: string
  vehicle: string
  shift: string
  status: DriverStatus
  currentStop?: string
  minutesSinceUpdate: number
}

const STATUS_META: Record<
  DriverStatus,
  { label: string; dotClass: string; barClass: string; badgeClass: string; icon: typeof Truck }
> = {
  available: {
    label: "Available",
    dotClass: "bg-emerald-500",
    barClass: "bg-emerald-500",
    badgeClass: "border-emerald-500/40 text-emerald-700 dark:text-emerald-400",
    icon: Truck,
  },
  "on-delivery": {
    label: "On delivery",
    dotClass: "bg-amber-500",
    barClass: "bg-amber-500",
    badgeClass: "border-amber-500/40 text-amber-700 dark:text-amber-400",
    icon: MapPin,
  },
  "off-shift": {
    label: "Off shift",
    dotClass: "bg-muted-foreground/50",
    barClass: "bg-muted-foreground/40",
    badgeClass: "border-muted-foreground/30 text-muted-foreground",
    icon: Moon,
  },
}

const INITIAL_DRIVERS: Driver[] = [
  {
    id: "drv-101",
    name: "Maya Okafor",
    vehicle: "Van 3",
    shift: "06:00 – 14:00",
    status: "available",
    minutesSinceUpdate: 2,
  },
  {
    id: "drv-102",
    name: "Luis Ferreira",
    vehicle: "Cargo Bike 1",
    shift: "08:00 – 16:00",
    status: "on-delivery",
    currentStop: "Hawthorne Terrace, 4 items",
    minutesSinceUpdate: 1,
  },
  {
    id: "drv-103",
    name: "Priya Raman",
    vehicle: "Van 1",
    shift: "12:00 – 20:00",
    status: "on-delivery",
    currentStop: "Mill Lane Apartments, 11 items",
    minutesSinceUpdate: 5,
  },
  {
    id: "drv-104",
    name: "Tomasz Nowak",
    vehicle: "Van 2",
    shift: "14:00 – 22:00",
    status: "off-shift",
    minutesSinceUpdate: 38,
  },
  {
    id: "drv-105",
    name: "Aisha Bello",
    vehicle: "Car 4",
    shift: "10:00 – 18:00",
    status: "available",
    minutesSinceUpdate: 9,
  },
  {
    id: "drv-106",
    name: "Connor Doyle",
    vehicle: "Cargo Bike 2",
    shift: "16:00 – 00:00",
    status: "off-shift",
    minutesSinceUpdate: 74,
  },
]

type Filter = "all" | DriverStatus

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All drivers" },
  { value: "available", label: "Available" },
  { value: "on-delivery", label: "On delivery" },
  { value: "off-shift", label: "Off shift" },
]

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function formatAge(minutes: number) {
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  return `${hours} h ago`
}

export default function DriverAvailabilityPanel() {
  const [drivers, setDrivers] = useState<Driver[]>(INITIAL_DRIVERS)
  const [filter, setFilter] = useState<Filter>("all")
  const [isRefreshing, setIsRefreshing] = useState(false)

  const counts: Record<DriverStatus, number> = {
    available: drivers.filter((d) => d.status === "available").length,
    "on-delivery": drivers.filter((d) => d.status === "on-delivery").length,
    "off-shift": drivers.filter((d) => d.status === "off-shift").length,
  }

  const visibleDrivers = drivers.filter((d) => filter === "all" || d.status === filter)

  function handleRefresh() {
    setIsRefreshing(true)
    // Simulated refresh: age every update and keep statuses as they are.
    setTimeout(() => {
      setDrivers((prev) =>
        prev.map((d) => ({ ...d, minutesSinceUpdate: d.minutesSinceUpdate + 1 }))
      )
      setIsRefreshing(false)
      toast.success("Driver statuses refreshed")
    }, 600)
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Driver availability</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market dispatch · live driver status
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
          <RefreshCw className={`mr-2 size-4 ${isRefreshing ? "animate-spin" : ""}`} />
          {isRefreshing ? "Refreshing…" : "Refresh"}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {(Object.keys(STATUS_META) as DriverStatus[]).map((status) => {
          const meta = STATUS_META[status]
          const Icon = meta.icon
          return (
            <Card key={status} className="relative overflow-hidden">
              <span className={`absolute inset-y-0 left-0 w-1 ${meta.barClass}`} aria-hidden="true" />
              <CardContent className="flex items-center justify-between gap-4 py-5">
                <div>
                  <p className="text-sm text-muted-foreground">{meta.label}</p>
                  <p className="text-3xl font-semibold tabular-nums">{counts[status]}</p>
                </div>
                <Icon className="size-6 text-muted-foreground" aria-hidden="true" />
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter drivers by status">
        {FILTERS.map((f) => (
          <Button
            key={f.value}
            size="sm"
            variant={filter === f.value ? "default" : "outline"}
            onClick={() => setFilter(f.value)}
            aria-pressed={filter === f.value}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {visibleDrivers.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No drivers match this filter.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleDrivers.map((driver) => {
            const meta = STATUS_META[driver.status]
            const StatusIcon = meta.icon
            return (
              <Card key={driver.id} className="relative overflow-hidden">
                <span className={`absolute inset-y-0 left-0 w-1 ${meta.barClass}`} aria-hidden="true" />
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>{initialsOf(driver.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base">{driver.name}</CardTitle>
                      <CardDescription>{driver.vehicle}</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className={meta.badgeClass}>
                    <span className={`mr-1.5 inline-block size-2 rounded-full ${meta.dotClass}`} aria-hidden="true" />
                    {meta.label}
                  </Badge>
                </CardHeader>

                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="size-4" aria-hidden="true" />
                    <span>Shift {driver.shift}</span>
                  </div>

                  {driver.status === "on-delivery" && driver.currentStop ? (
                    <div className="flex items-start gap-2">
                      <StatusIcon className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
                      <span>{driver.currentStop}</span>
                    </div>
                  ) : driver.status === "available" ? (
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                      <StatusIcon className="size-4" aria-hidden="true" />
                      <span>Ready for dispatch</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <StatusIcon className="size-4" aria-hidden="true" />
                      <span>Not scheduled to work</span>
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground">
                    Updated {formatAge(driver.minutesSinceUpdate)}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
