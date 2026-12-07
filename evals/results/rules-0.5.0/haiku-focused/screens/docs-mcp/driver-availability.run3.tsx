import { CircleCheck, Moon, Truck, type LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type DriverStatus = "available" | "delivering" | "off-shift"

type Driver = {
  id: string
  name: string
  vehicle: string
  status: DriverStatus
  currentStop: string | null
  shiftEnds: string
  deliveriesToday: number
}

const DRIVERS: Driver[] = [
  {
    id: "DRV-101",
    name: "Amara Okafor",
    vehicle: "Van 3",
    status: "available",
    currentStop: null,
    shiftEnds: "18:00",
    deliveriesToday: 9,
  },
  {
    id: "DRV-102",
    name: "Luca Bianchi",
    vehicle: "Bike 1",
    status: "delivering",
    currentStop: "Elm Street, 14 Elm St",
    shiftEnds: "17:00",
    deliveriesToday: 12,
  },
  {
    id: "DRV-103",
    name: "Priya Raman",
    vehicle: "Van 1",
    status: "delivering",
    currentStop: "Harbour Road, 221 Harbour Rd",
    shiftEnds: "19:00",
    deliveriesToday: 6,
  },
  {
    id: "DRV-104",
    name: "Tomasz Nowak",
    vehicle: "Car 2",
    status: "available",
    currentStop: null,
    shiftEnds: "16:00",
    deliveriesToday: 7,
  },
  {
    id: "DRV-105",
    name: "Grace Mensah",
    vehicle: "Van 2",
    status: "off-shift",
    currentStop: null,
    shiftEnds: "—",
    deliveriesToday: 0,
  },
  {
    id: "DRV-106",
    name: "Diego Herrera",
    vehicle: "Bike 2",
    status: "off-shift",
    currentStop: null,
    shiftEnds: "—",
    deliveriesToday: 0,
  },
]

const STATUS_CONFIG: Record<
  DriverStatus,
  {
    label: string
    variant: "success" | "info" | "secondary"
    icon: LucideIcon
  }
> = {
  available: { label: "Available", variant: "success", icon: CircleCheck },
  delivering: { label: "On delivery", variant: "info", icon: Truck },
  "off-shift": { label: "Off shift", variant: "secondary", icon: Moon },
}

const STATUS_ORDER: DriverStatus[] = ["available", "delivering", "off-shift"]

export default function DriverAvailabilityPanel() {
  const counts = STATUS_ORDER.reduce<Record<DriverStatus, number>>(
    (acc, status) => {
      acc[status] = DRIVERS.filter((driver) => driver.status === status).length
      return acc
    },
    { available: 0, delivering: 0, "off-shift": 0 }
  )

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Fernhill Market · Dispatch</p>
          <h1 className="text-2xl font-semibold tracking-tight">Driver availability</h1>
        </header>

        <section
          aria-label="Availability summary"
          className="grid gap-4 sm:grid-cols-3"
        >
          {STATUS_ORDER.map((status) => {
            const config = STATUS_CONFIG[status]
            const Icon = config.icon
            return (
              <Card key={status} className="gap-2 py-4">
                <CardContent className="flex items-center justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">{config.label}</span>
                    <span className="text-2xl font-semibold tabular-nums">
                      {counts[status]}
                    </span>
                  </div>
                  <Badge variant={config.variant}>
                    <Icon aria-hidden="true" />
                    {config.label}
                  </Badge>
                </CardContent>
              </Card>
            )
          })}
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Drivers</CardTitle>
            <CardDescription>
              {DRIVERS.length} drivers on the roster today
            </CardDescription>
            <CardAction>
              <Badge variant="warning">Example data</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Current stop</TableHead>
                  <TableHead>Shift ends</TableHead>
                  <TableHead className="text-right">Deliveries today</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DRIVERS.map((driver) => {
                  const config = STATUS_CONFIG[driver.status]
                  const Icon = config.icon
                  return (
                    <TableRow key={driver.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{driver.name}</span>
                          <span className="text-xs text-muted-foreground">{driver.id}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={config.variant}>
                          <Icon aria-hidden="true" />
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell>{driver.vehicle}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {driver.currentStop ?? "—"}
                      </TableCell>
                      <TableCell className="tabular-nums">{driver.shiftEnds}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {driver.deliveriesToday}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
