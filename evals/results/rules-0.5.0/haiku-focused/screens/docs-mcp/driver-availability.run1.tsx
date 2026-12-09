import { CircleCheck, Moon, Truck, TriangleAlert } from "lucide-react"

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

type DriverStatus = "available" | "on-delivery" | "off-shift"

type Driver = {
  id: string
  name: string
  vehicle: string
  zone: string
  status: DriverStatus
  deliveriesToday: number
  shiftEnds: string
}

const DRIVERS: Driver[] = [
  {
    id: "DRV-101",
    name: "Amara Okafor",
    vehicle: "Electric van",
    zone: "North Hill",
    status: "available",
    deliveriesToday: 14,
    shiftEnds: "17:00",
  },
  {
    id: "DRV-102",
    name: "Lukas Brandt",
    vehicle: "Cargo bike",
    zone: "Riverside",
    status: "on-delivery",
    deliveriesToday: 9,
    shiftEnds: "16:30",
  },
  {
    id: "DRV-103",
    name: "Priya Raman",
    vehicle: "Van 2",
    zone: "Old Town",
    status: "on-delivery",
    deliveriesToday: 11,
    shiftEnds: "18:00",
  },
  {
    id: "DRV-104",
    name: "Tomás Herrera",
    vehicle: "Car",
    zone: "Fernhill East",
    status: "off-shift",
    deliveriesToday: 0,
    shiftEnds: "—",
  },
  {
    id: "DRV-105",
    name: "Grace Lindqvist",
    vehicle: "Electric van",
    zone: "South Gate",
    status: "available",
    deliveriesToday: 12,
    shiftEnds: "17:30",
  },
  {
    id: "DRV-106",
    name: "Kenji Mori",
    vehicle: "Cargo bike",
    zone: "Riverside",
    status: "off-shift",
    deliveriesToday: 0,
    shiftEnds: "—",
  },
]

const STATUS_META: Record<
  DriverStatus,
  {
    label: string
    variant: "success" | "info" | "secondary"
    icon: typeof CircleCheck
  }
> = {
  available: { label: "Available", variant: "success", icon: CircleCheck },
  "on-delivery": { label: "On delivery", variant: "info", icon: Truck },
  "off-shift": { label: "Off shift", variant: "secondary", icon: Moon },
}

const STATUS_ORDER: DriverStatus[] = ["available", "on-delivery", "off-shift"]

export default function DriverAvailabilityPanel() {
  const counts = STATUS_ORDER.reduce<Record<DriverStatus, number>>(
    (acc, status) => {
      acc[status] = DRIVERS.filter((driver) => driver.status === status).length
      return acc
    },
    { available: 0, "on-delivery": 0, "off-shift": 0 }
  )

  return (
    <div className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto max-w-5xl">
        <Card>
          <CardHeader>
            <CardTitle>Driver availability</CardTitle>
            <CardDescription>
              Fernhill Market dispatch. Status of each delivery driver right now.
            </CardDescription>
            <CardAction>
              <Badge variant="warning">
                <TriangleAlert />
                Example data
              </Badge>
            </CardAction>
          </CardHeader>

          <CardContent className="flex flex-col gap-6">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {STATUS_ORDER.map((status) => {
                const meta = STATUS_META[status]
                const Icon = meta.icon
                return (
                  <div
                    key={status}
                    className="flex flex-col gap-2 rounded-md border border-border bg-card p-4"
                  >
                    <dt>
                      <Badge variant={meta.variant}>
                        <Icon />
                        {meta.label}
                      </Badge>
                    </dt>
                    <dd className="text-2xl font-semibold tabular-nums text-foreground">
                      {counts[status]}
                      <span className="ml-2 text-sm font-normal text-muted-foreground">
                        {counts[status] === 1 ? "driver" : "drivers"}
                      </span>
                    </dd>
                  </div>
                )
              })}
            </dl>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Zone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Deliveries today</TableHead>
                  <TableHead className="text-right">Shift ends</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DRIVERS.map((driver) => {
                  const meta = STATUS_META[driver.status]
                  const Icon = meta.icon
                  return (
                    <TableRow key={driver.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">
                            {driver.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {driver.id}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {driver.vehicle}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {driver.zone}
                      </TableCell>
                      <TableCell>
                        <Badge variant={meta.variant}>
                          <Icon />
                          {meta.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {driver.deliveriesToday}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {driver.shiftEnds}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
