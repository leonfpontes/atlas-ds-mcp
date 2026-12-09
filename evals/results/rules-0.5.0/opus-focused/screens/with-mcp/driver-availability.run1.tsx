import { useMemo, useState } from "react";
import { CircleCheck, Truck, MoonStar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell, TableCaption } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type DriverStatus = "available" | "on-delivery" | "off-shift";

type Driver = {
  id: string;
  name: string;
  vehicle: string;
  zone: string;
  status: DriverStatus;
  detail: string;
  deliveriesToday: number;
};

const DRIVERS: Driver[] = [
  { id: "D-01", name: "Amara Okafor", vehicle: "Van 3", zone: "North", status: "available", detail: "At Fernhill depot", deliveriesToday: 7 },
  { id: "D-02", name: "Tom Reilly", vehicle: "Van 1", zone: "Central", status: "on-delivery", detail: "Order #4821 · ETA 12 min", deliveriesToday: 9 },
  { id: "D-03", name: "Priya Shah", vehicle: "E-bike 2", zone: "Old Town", status: "on-delivery", detail: "Order #4826 · ETA 5 min", deliveriesToday: 11 },
  { id: "D-04", name: "Marcus Bell", vehicle: "Van 4", zone: "South", status: "off-shift", detail: "Back tomorrow 07:00", deliveriesToday: 0 },
  { id: "D-05", name: "Lena Novak", vehicle: "E-bike 1", zone: "Central", status: "available", detail: "Returning to depot", deliveriesToday: 6 },
  { id: "D-06", name: "Diego Ramos", vehicle: "Van 2", zone: "East", status: "on-delivery", detail: "Order #4830 · ETA 20 min", deliveriesToday: 4 },
  { id: "D-07", name: "Hannah Price", vehicle: "Car 1", zone: "West", status: "off-shift", detail: "Shift starts 16:00", deliveriesToday: 0 },
  { id: "D-08", name: "Kwame Asante", vehicle: "Van 5", zone: "North", status: "available", detail: "At Fernhill depot", deliveriesToday: 8 },
];

const STATUS_META: Record<
  DriverStatus,
  { label: string; variant: "success" | "info" | "secondary"; Icon: typeof CircleCheck }
> = {
  available: { label: "Available", variant: "success", Icon: CircleCheck },
  "on-delivery": { label: "On a delivery", variant: "info", Icon: Truck },
  "off-shift": { label: "Off shift", variant: "secondary", Icon: MoonStar },
};

const STATUS_ORDER: DriverStatus[] = ["available", "on-delivery", "off-shift"];

function StatusBadge({ status }: { status: DriverStatus }) {
  const { label, variant, Icon } = STATUS_META[status];
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}

export default function DriverDispatchPanel() {
  const [filter, setFilter] = useState<"all" | DriverStatus>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const c: Record<DriverStatus, number> = { available: 0, "on-delivery": 0, "off-shift": 0 };
    for (const d of DRIVERS) c[d.status] += 1;
    return c;
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DRIVERS.filter((d) => filter === "all" || d.status === filter)
      .filter(
        (d) =>
          q === "" ||
          d.name.toLowerCase().includes(q) ||
          d.zone.toLowerCase().includes(q) ||
          d.vehicle.toLowerCase().includes(q),
      )
      .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
  }, [filter, query]);

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Drivers</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market dispatch · live driver status</p>
        </header>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {STATUS_ORDER.map((s) => (
            <div key={s} className="flex items-center justify-between rounded-md border border-border bg-card p-4">
              <dt>
                <StatusBadge status={s} />
              </dt>
              <dd className="text-2xl font-semibold tabular-nums">{counts[s]}</dd>
            </div>
          ))}
        </dl>

        <Card>
          <CardHeader>
            <CardTitle>Driver roster</CardTitle>
            <CardDescription>
              {DRIVERS.length} drivers · {counts.available} ready to take an order
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-2">
                <span id="status-filter-label" className="text-sm font-medium">
                  Status
                </span>
                <ToggleGroup
                  type="single"
                  value={filter}
                  onValueChange={(v) => v && setFilter(v as "all" | DriverStatus)}
                  aria-labelledby="status-filter-label"
                >
                  <ToggleGroupItem value="all">All</ToggleGroupItem>
                  <ToggleGroupItem value="available">Available</ToggleGroupItem>
                  <ToggleGroupItem value="on-delivery">On a delivery</ToggleGroupItem>
                  <ToggleGroupItem value="off-shift">Off shift</ToggleGroupItem>
                </ToggleGroup>
              </div>
              <div className="flex flex-col gap-2 sm:w-64">
                <label htmlFor="driver-search" className="text-sm font-medium">
                  Search drivers
                </label>
                <Input
                  id="driver-search"
                  type="search"
                  placeholder="Name, zone or vehicle"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <Table>
              <TableCaption>Status updates every 30 seconds from driver apps.</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Current activity</TableHead>
                  <TableHead>Zone</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead className="text-right">Deliveries today</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                      No drivers match these filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  visible.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell>
                        <div className="font-medium">{d.name}</div>
                        <div className="text-xs text-muted-foreground">{d.id}</div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={d.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{d.detail}</TableCell>
                      <TableCell>{d.zone}</TableCell>
                      <TableCell>{d.vehicle}</TableCell>
                      <TableCell className="text-right tabular-nums">{d.deliveriesToday}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
