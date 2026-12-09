import { useState } from "react"
import { CircleCheck, Moon, RefreshCw, Truck } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type DriverStatus = "available" | "delivering" | "off-shift"

type Driver = {
  id: string
  name: string
  vehicle: string
  status: DriverStatus
  currentStop: string | null
  shiftEnds: string
}

const DRIVERS: Driver[] = [
  {
    id: "DRV-101",
    name: "Amara Okafor",
    vehicle: "Electric van (EV-04)",
    status: "delivering",
    currentStop: "Birch Lane, 4 stops left",
    shiftEnds: "18:00",
  },
  {
    id: "DRV-102",
    name: "Diego Ramírez",
    vehicle: "Cargo bike (CB-02)",
    status: "available",
    currentStop: null,
    shiftEnds: "17:30",
  },
  {
    id: "DRV-103",
    name: "Priya Nair",
    vehicle: "Van (VN-11)",
    status: "delivering",
    currentStop: "Mill Road, 1 stop left",
    shiftEnds: "19:00",
  },
  {
    id: "DRV-104",
    name: "Tom Halvorsen",
    vehicle: "Van (VN-07)",
    status: "off-shift",
    currentStop: null,
    shiftEnds: "—",
  },
  {
    id: "DRV-105",
    name: "Lena Brandt",
    vehicle: "Car (CR-03)",
    status: "available",
    currentStop: null,
    shiftEnds: "16:00",
  },
  {
    id: "DRV-106",
    name: "Kwame Mensah",
    vehicle: "Electric van (EV-02)",
    status: "off-shift",
    currentStop: null,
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
  delivering: { label: "On delivery", variant: "info", icon: Truck },
  "off-shift": { label: "Off shift", variant: "secondary", icon: Moon },
}

const STATUS_ORDER: DriverStatus[] = ["available", "delivering", "off-shift"]

export default function DispatchDriversPanel() {
  const [lastUpdated, setLastUpdated] = useState(() => new Date())

  const counts = STATUS_ORDER.reduce<Record<DriverStatus, number>>(
    (acc, status) => {
      acc[status] = DRIVERS.filter((d) => d.status === status).length
      return acc
    },
    { available: 0, delivering: 0, "off-shift": 0 }
  )

  const handleRefresh = () => {
    const now = new Date()
    setLastUpdated(now)
    toast.success("Driver roster refreshed")
  }

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <Toaster />

      <div className="mx-auto max-w-5xl">
        <Card>
          <CardHeader>
            <CardTitle>Driver availability</CardTitle>
            <CardDescription>
              Fernhill Market dispatch · Updated{" "}
              {lastUpdated.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </CardDescription>
            <CardAction>
              <Button variant="outline" onClick={handleRefresh}>
                <RefreshCw />
                Refresh roster
              </Button>
            </CardAction>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {STATUS_ORDER.map((status) => {
                const meta = STATUS_META[status]
                const Icon = meta.icon
                return (
                  <Badge key={status} variant={meta.variant}>
                    <Icon />
                    {counts[status]} {meta.label.toLowerCase()}
                  </Badge>
                )
              })}
              <Badge variant="warning" className="ml-auto">
                Example data
              </Badge>
            </div>

            <Table>
              <TableCaption>
                Drivers on today&apos;s roster and their current status.
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Current stop</TableHead>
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
                          <span className="font-medium">{driver.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {driver.id}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {driver.vehicle}
                      </TableCell>
                      <TableCell>
                        <Badge variant={meta.variant}>
                          <Icon />
                          {meta.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {driver.currentStop ?? (
                          <span className="text-muted-foreground">
                            No active stop
                          </span>
                        )}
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
    </main>
  )
}
