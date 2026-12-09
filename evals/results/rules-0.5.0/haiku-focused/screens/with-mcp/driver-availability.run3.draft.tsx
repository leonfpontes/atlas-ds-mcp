import { CircleCheck, Moon, Truck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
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
  { id: "DRV-101", name: "Amara Okafor", vehicle: "Electric van", status: "available", currentStop: "Waiting at hub", shiftEnds: "18:00" },
  { id: "DRV-102", name: "Luis Moreno", vehicle: "Cargo bike", status: "on-delivery", currentStop: "Drop 3 of 5, Elm Street", shiftEnds: "17:30" },
  { id: "DRV-103", name: "Priya Raman", vehicle: "Van", status: "on-delivery", currentStop: "Drop 1 of 4, Harbor Road", shiftEnds: "19:00" },
  { id: "DRV-104", name: "Tom Becker", vehicle: "Car", status: "off-shift", currentStop: "No active route", shiftEnds: "Off shift" },
  { id: "DRV-105", name: "Sofia Lind", vehicle: "Cargo bike", status: "available", currentStop: "Waiting at hub", shiftEnds: "16:00" },
  { id: "DRV-106", name: "Kenji Mori", vehicle: "Van", status: "off-shift", currentStop: "No active route", shiftEnds: "Off shift" },
]

const STATUS_BADGE: Record<DriverStatus, { label: string; variant: "success" | "info" | "secondary" }> = {
  available: { label: "Available", variant: "success" },
  "on-delivery": { label: "On delivery", variant: "info" },
  "off-shift": { label: "Off shift", variant: "secondary" },
}

function StatusIcon({ status }: { status: DriverStatus }) {
  if (status === "available") return <CircleCheck aria-hidden="true" className="size-3.5" />
  if (status === "on-delivery") return <Truck aria-hidden="true" className="size-3.5" />
  return <Moon aria-hidden="true" className="size-3.5" />
}

export default function DriverAvailabilityPanel() {
  const counts = {
    available: DRIVERS.filter((d) => d.status === "available").length,
    "on-delivery": DRIVERS.filter((d) => d.status === "on-delivery").length,
    "off-shift": DRIVERS.filter((d) => d.status === "off-shift").length,
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Driver availability</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market dispatch, live driver status.</p>
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {(Object.keys(STATUS_BADGE) as DriverStatus[]).map((status) => (
          <Card key={status}>
            <CardContent className="flex flex-col gap-2 p-4">
              <dt className="flex items-center gap-2">
                <Badge variant={STATUS_BADGE[status].variant}>
                  <StatusIcon status={status} />
                  {STATUS_BADGE[status].label}
                </Badge>
              </dt>
              <dd className="text-3xl font-semibold tabular-nums">{counts[status]}</dd>
            </CardContent>
          </Card>
        ))}
      </dl>

      <Card>
        <CardHeader>
          <CardTitle>Drivers</CardTitle>
          <CardDescription>{DRIVERS.length} drivers scheduled today</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Driver</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current activity</TableHead>
                <TableHead className="text-right">Shift ends</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DRIVERS.map((driver) => (
                <TableRow key={driver.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{driver.name}</span>
                      <span className="text-xs text-muted-foreground">{driver.id}</span>
                    </div>
                  </TableCell>
                  <TableCell>{driver.vehicle}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_BADGE[driver.status].variant}>
                      <StatusIcon status={driver.status} />
                      {STATUS_BADGE[driver.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{driver.currentStop}</TableCell>
                  <TableCell className="text-right tabular-nums">{driver.shiftEnds}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}