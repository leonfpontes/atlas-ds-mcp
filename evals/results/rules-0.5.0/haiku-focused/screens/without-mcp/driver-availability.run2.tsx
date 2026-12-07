import { useMemo, useState } from "react"
import { Truck, Clock, CircleCheck, Moon, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

type Status = "available" | "on-delivery" | "off-shift"
type Filter = "all" | Status

type Driver = {
  id: string
  name: string
  vehicle: string
  status: Status
  currentStop?: string
  eta?: string
  shiftEnds?: string
  deliveriesToday: number
}

const DRIVERS: Driver[] = [
  {
    id: "drv-101",
    name: "Maya Okafor",
    vehicle: "Cargo bike",
    status: "available",
    deliveriesToday: 9,
    shiftEnds: "4:00 PM",
  },
  {
    id: "drv-102",
    name: "Luis Ferreira",
    vehicle: "Van - FM 22",
    status: "on-delivery",
    currentStop: "Alder Street, 14 Units",
    eta: "12 min",
    deliveriesToday: 14,
    shiftEnds: "6:00 PM",
  },
  {
    id: "drv-103",
    name: "Priya Nair",
    vehicle: "Hatchback - FM 07",
    status: "on-delivery",
    currentStop: "Fernhill Terrace 3B",
    eta: "5 min",
    deliveriesToday: 11,
    shiftEnds: "5:30 PM",
  },
  {
    id: "drv-104",
    name: "Tomasz Wieczorek",
    vehicle: "Van - FM 15",
    status: "available",
    deliveriesToday: 6,
    shiftEnds: "7:00 PM",
  },
  {
    id: "drv-105",
    name: "Aisha Rahman",
    vehicle: "Cargo bike",
    status: "off-shift",
    deliveriesToday: 0,
  },
  {
    id: "drv-106",
    name: "Diego Alvarez",
    vehicle: "Hatchback - FM 11",
    status: "off-shift",
    deliveriesToday: 0,
  },
  {
    id: "drv-107",
    name: "Hana Kim",
    vehicle: "Van - FM 09",
    status: "on-delivery",
    currentStop: "Millbrook Court 8",
    eta: "23 min",
    deliveriesToday: 10,
    shiftEnds: "8:00 PM",
  },
]

const STATUS_CONFIG: Record<
  Status,
  {
    label: string
    description: string
    icon: typeof Truck
    dotClass: string
    badgeClass: string
  }
> = {
  available: {
    label: "Available",
    description: "Ready for the next dispatch",
    icon: CircleCheck,
    dotClass: "bg-emerald-500",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  "on-delivery": {
    label: "On delivery",
    description: "Currently out with a route",
    icon: Truck,
    dotClass: "bg-amber-500",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  "off-shift": {
    label: "Off shift",
    description: "Not scheduled right now",
    icon: Moon,
    dotClass: "bg-muted-foreground/40",
    badgeClass: "border-border bg-muted text-muted-foreground",
  },
}

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All drivers" },
  { value: "available", label: "Available" },
  { value: "on-delivery", label: "On delivery" },
  { value: "off-shift", label: "Off shift" },
]

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export default function DriverStatusPanel() {
  const [filter, setFilter] = useState<Filter>("all")
  const [lastUpdated, setLastUpdated] = useState<Date>(() => new Date())

  const counts = useMemo(() => {
    const result: Record<Status, number> = {
      available: 0,
      "on-delivery": 0,
      "off-shift": 0,
    }
    for (const driver of DRIVERS) {
      result[driver.status] += 1
    }
    return result
  }, [])

  const visibleDrivers = useMemo(
    () =>
      filter === "all"
        ? DRIVERS
        : DRIVERS.filter((driver) => driver.status === filter),
    [filter]
  )

  function handleRefresh() {
    setLastUpdated(new Date())
    toast.success("Driver board refreshed")
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Driver status
          </h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market dispatch · Updated{" "}
            {lastUpdated.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh}>
          <RefreshCw className="size-4" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {(Object.keys(STATUS_CONFIG) as Status[]).map((status) => {
          const config = STATUS_CONFIG[status]
          const Icon = config.icon
          return (
            <Card key={status} className="gap-2 py-4">
              <CardContent className="flex items-center gap-3">
                <div
                  className={`flex size-10 items-center justify-center rounded-full ${config.badgeClass}`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl font-semibold leading-none">
                    {counts[status]}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {config.label}
                  </p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div
        role="group"
        aria-label="Filter drivers by status"
        className="flex flex-wrap gap-2"
      >
        {FILTERS.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={filter === option.value ? "default" : "outline"}
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Drivers</CardTitle>
          <CardDescription>
            Showing {visibleDrivers.length} of {DRIVERS.length} drivers
          </CardDescription>
        </CardHeader>
        <CardContent>
          {visibleDrivers.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No drivers match this filter.
            </p>
          ) : (
            <ul aria-label="Drivers" className="divide-y">
              {visibleDrivers.map((driver) => {
                const config = STATUS_CONFIG[driver.status]
                return (
                  <li
                    key={driver.id}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar>
                          <AvatarFallback>
                            {initials(driver.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span
                          aria-hidden="true"
                          className={`absolute -right-0.5 -bottom-0.5 size-3 rounded-full ring-2 ring-background ${config.dotClass}`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{driver.name}</p>
                        <p className="truncate text-sm text-muted-foreground">
                          {driver.vehicle}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 sm:items-end">
                      <Badge variant="outline" className={config.badgeClass}>
                        {config.label}
                      </Badge>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        {driver.status === "on-delivery" &&
                        driver.currentStop ? (
                          <>
                            <Clock className="size-3" aria-hidden="true" />
                            {driver.currentStop} · ETA {driver.eta}
                          </>
                        ) : driver.status === "available" ? (
                          <>
                            {config.description}
                            {driver.shiftEnds
                              ? ` · Shift ends ${driver.shiftEnds}`
                              : ""}
                          </>
                        ) : (
                          config.description
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {driver.deliveriesToday} deliveries today
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
