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
import { CircleCheck, Moon, Truck } from "lucide-react"

type DriverStatus = "available" | "on-delivery" | "off-shift"

type Driver = {
  id: string
  name: string
  vehicle: string
  zone: string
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
    zone: "North",
    status: "available",
    currentStop: null,
    shiftEnds: "18:00",
    deliveriesToday: 9,
  },
  {
    id: "DRV-102",
    name: "Luca Brandt",
    vehicle: "Bike 1",
    zone: "Centre",
    status: "on-delivery",
    currentStop: "Orchard Lane, 12",
    shiftEnds: "17:30",
    deliveriesToday: 14,
  },
  {
    id: "DRV-103",
    name: "Priya Nair",
    vehicle: "Van 1",
    zone: "East",
    status: "on-delivery",
    currentStop: "Mill Road, 4",
    shiftEnds: "19:00",
    deliveriesToday: 11,
  },
  {
    id: "DRV-104",
    name: "Tomás Reyes",
    vehicle: "Car 2",
    zone: "South",
    status: "available",
    currentStop: null,
    shiftEnds: "16:00",
    deliveriesToday: 6,
  },
  {
    id: "DRV-105",
    name: "Hannah Lee",
    vehicle: "Van 2",
    zone: "West",
    status: "off-shift",
    currentStop: null,
    shiftEnds: "—",
    deliveriesToday: 0,
  },
  {
    id: "DRV-106",
    name: "Samuel Mensah",
    vehicle: "Bike 2",
    zone: "North",
    status: "off-shift",
    currentStop: null,
    shiftEnds: "—",
    deliveriesToday: 0,
  },
]

const STATUS_META: Record<
  DriverStatus,
  { label: string; variant: "success" | "info" | "outline"; icon: typeof CircleCheck }
> = {
  available: { label: "Available", variant: "success", icon: CircleCheck },
  "on-delivery": { label: "On delivery", variant: "info", icon: Truck },
  "off-shift": { label: "Off shift", variant: "outline", icon: Moon },
}

export default function DriverAvailabilityPanel() {
  const counts = DRIVERS.reduce(
    (acc, driver) => {
      acc[driver.status] += 1
      return acc
    },
    { available: 0, "on-delivery": 0, "off-shift": 0 } as Record<DriverStatus, number>
  )

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <Card className="mx-auto max-w-5xl">
        <CardHeader>
          <CardTitle>Driver availability</CardTitle>
          <CardDescription>
            Fernhill Market dispatch. {counts.available} available, {counts["on-delivery"]} on
            delivery, {counts["off-shift"]} off shift.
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
                <TableHead>Current stop</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Shift ends</TableHead>
                <TableHead className="text-right">Deliveries today</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DRIVERS.map((driver) => {
                const meta = STATUS_META[driver.status]
                const Icon = meta.icon
                return (
                  <TableRow key={driver.id}>
                    <TableCell>
                      <div className="font-medium">{driver.name}</div>
                      <div className="text-xs text-muted-foreground">{driver.id}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={meta.variant}>
                        <Icon />
                        {meta.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {driver.currentStop ?? "—"}
                    </TableCell>
                    <TableCell>{driver.zone}</TableCell>
                    <TableCell>{driver.vehicle}</TableCell>
                    <TableCell>{driver.shiftEnds}</TableCell>
                    <TableCell className="text-right">{driver.deliveriesToday}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
