import { CircleCheck, Moon, Truck, TriangleAlert } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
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
  status: DriverStatus
  currentStop: string
  shiftEnds: string
}

const DRIVERS: Driver[] = [
  {
    id: "DRV-101",
    name: "Amara Okafor",
    vehicle: "Electric van",
    status: "available",
    currentStop: "None",
    shiftEnds: "14:00",
  },
  {
    id: "DRV-102",
    name: "Luca Moretti",
    vehicle: "Cargo bike",
    status: "on-delivery",
    currentStop: "Hillside Terrace, 4 Elm Row",
    shiftEnds: "16:30",
  },
  {
    id: "DRV-103",
    name: "Priya Raman",
    vehicle: "Box truck",
    status: "on-delivery",
    currentStop: "Mill Lane Bakery, 22 Mill Lane",
    shiftEnds: "18:00",
  },
  {
    id: "DRV-104",
    name: "Tomasz Nowak",
    vehicle: "Hatchback",
    status: "available",
    currentStop: "None",
    shiftEnds: "15:00",
  },
  {
    id: "DRV-105",
    name: "Grace Lindqvist",
    vehicle: "Electric van",
    status: "off-shift",
    currentStop: "None",
    shiftEnds: "Starts 06:00 tomorrow",
  },
  {
    id: "DRV-106",
    name: "Kwame Mensah",
    vehicle: "Cargo bike",
    status: "off-shift",
    currentStop: "None",
    shiftEnds: "Starts 12:00 today",
  },
]

const STATUS_BADGE: Record<
  DriverStatus,
  { label: string; variant: "success" | "info" | "secondary"; icon: typeof Truck }
> = {
  available: { label: "Available", variant: "success", icon: CircleCheck },
  "on-delivery": { label: "On delivery", variant: "info", icon: Truck },
  "off-shift": { label: "Off shift", variant: "secondary", icon: Moon },
}

export default function DriverStatusPanel() {
  const countFor = (status: DriverStatus) =>
    DRIVERS.filter((driver) => driver.status === status).length

  const summary: { status: DriverStatus; count: number }[] = [
    { status: "available", count: countFor("available") },
    { status: "on-delivery", count: countFor("on-delivery") },
    { status: "off-shift", count: countFor("off-shift") },
  ]

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Driver status</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market dispatch. Who is available, on a delivery or off shift.
          </p>
        </header>

        <section
          aria-label="Status totals"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {summary.map(({ status, count }) => {
            const config = STATUS_BADGE[status]
            const Icon = config.icon
            return (
              <Card key={status}>
                <CardHeader>
                  <CardDescription>
                    <Badge variant={config.variant}>
                      <Icon />
                      {config.label}
                    </Badge>
                  </CardDescription>
                  <CardTitle className="text-3xl tabular-nums">{count}</CardTitle>
                </CardHeader>
              </Card>
            )
          })}
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Drivers</CardTitle>
            <CardDescription>
              Live status for every driver on the roster.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Current stop</TableHead>
                  <TableHead className="text-right">Shift</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DRIVERS.map((driver) => {
                  const config = STATUS_BADGE[driver.status]
                  const Icon = config.icon
                  return (
                    <TableRow key={driver.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{driver.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {driver.id}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{driver.vehicle}</TableCell>
                      <TableCell>
                        <Badge variant={config.variant}>
                          <Icon />
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {driver.currentStop}
                      </TableCell>
                      <TableCell className="text-right">{driver.shiftEnds}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="warning">
            <TriangleAlert />
            Example data
          </Badge>
          Driver names and shift times are placeholders until the roster feed is connected.
        </p>
      </div>
    </main>
  )
}
