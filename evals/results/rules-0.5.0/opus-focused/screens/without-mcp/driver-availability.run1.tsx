import { useMemo, useState } from "react";
import {
  Bike,
  Car,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  Search,
  Truck,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type DriverStatus = "available" | "on_delivery" | "off_shift";
type Vehicle = "van" | "car" | "bike";

type Delivery = {
  orderId: string;
  customer: string;
  address: string;
  eta: string;
};

type Driver = {
  id: string;
  name: string;
  phone: string;
  vehicle: Vehicle;
  zone: string;
  status: DriverStatus;
  delivery?: Delivery;
  shift: string;
  deliveriesToday: number;
};

type PendingOrder = {
  orderId: string;
  customer: string;
  address: string;
  zone: string;
};

const INITIAL_DRIVERS: Driver[] = [
  { id: "d1", name: "Maya Okafor", phone: "(555) 201-3344", vehicle: "van", zone: "North", status: "available", shift: "8:00 AM – 4:00 PM", deliveriesToday: 6 },
  { id: "d2", name: "Luis Romero", phone: "(555) 201-8812", vehicle: "car", zone: "Central", status: "on_delivery", shift: "9:00 AM – 5:00 PM", deliveriesToday: 4, delivery: { orderId: "FM-10482", customer: "J. Patel", address: "14 Birch Lane", eta: "12 min" } },
  { id: "d3", name: "Priya Shah", phone: "(555) 201-4410", vehicle: "bike", zone: "Central", status: "on_delivery", shift: "10:00 AM – 6:00 PM", deliveriesToday: 7, delivery: { orderId: "FM-10479", customer: "A. Nguyen", address: "220 Market St, Apt 3B", eta: "4 min" } },
  { id: "d4", name: "Tom Becker", phone: "(555) 201-7720", vehicle: "van", zone: "South", status: "off_shift", shift: "Starts 4:00 PM", deliveriesToday: 0 },
  { id: "d5", name: "Grace Lin", phone: "(555) 201-0093", vehicle: "car", zone: "East", status: "available", shift: "7:00 AM – 3:00 PM", deliveriesToday: 9 },
  { id: "d6", name: "Samuel Adeyemi", phone: "(555) 201-6635", vehicle: "van", zone: "West", status: "on_delivery", shift: "8:00 AM – 4:00 PM", deliveriesToday: 5, delivery: { orderId: "FM-10475", customer: "Hillcrest Café", address: "9 Orchard Rd", eta: "21 min" } },
  { id: "d7", name: "Ella Novak", phone: "(555) 201-3157", vehicle: "bike", zone: "North", status: "off_shift", shift: "Ended 12:00 PM", deliveriesToday: 8 },
  { id: "d8", name: "Kenji Watanabe", phone: "(555) 201-9046", vehicle: "car", zone: "South", status: "available", shift: "11:00 AM – 7:00 PM", deliveriesToday: 2 },
];

const PENDING_ORDERS: PendingOrder[] = [
  { orderId: "FM-10491", customer: "R. Alvarez", address: "301 Fern Ave", zone: "North" },
  { orderId: "FM-10492", customer: "Oak St Daycare", address: "77 Oak St", zone: "Central" },
  { orderId: "FM-10494", customer: "D. Kim", address: "5 Lakeview Ct", zone: "East" },
  { orderId: "FM-10495", customer: "M. Fischer", address: "48 Willow Way", zone: "South" },
];

const STATUS_META: Record<
  DriverStatus,
  { label: string; dot: string; ring: string; badge: string }
> = {
  available: {
    label: "Available",
    dot: "bg-emerald-500",
    ring: "ring-emerald-500",
    badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  on_delivery: {
    label: "On delivery",
    dot: "bg-amber-500",
    ring: "ring-amber-500",
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  off_shift: {
    label: "Off shift",
    dot: "bg-muted-foreground/50",
    ring: "ring-border",
    badge: "border-border bg-muted text-muted-foreground",
  },
};

const VEHICLE_ICON: Record<Vehicle, typeof Truck> = { van: Truck, car: Car, bike: Bike };

const FILTERS: { value: DriverStatus | "all"; label: string }[] = [
  { value: "all", label: "All drivers" },
  { value: "available", label: "Available" },
  { value: "on_delivery", label: "On delivery" },
  { value: "off_shift", label: "Off shift" },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function DriverDispatchPanel() {
  const [drivers, setDrivers] = useState<Driver[]>(INITIAL_DRIVERS);
  const [pending, setPending] = useState<PendingOrder[]>(PENDING_ORDERS);
  const [filter, setFilter] = useState<DriverStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [assignTo, setAssignTo] = useState<Driver | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string>("");

  const counts = useMemo(
    () => ({
      all: drivers.length,
      available: drivers.filter((d) => d.status === "available").length,
      on_delivery: drivers.filter((d) => d.status === "on_delivery").length,
      off_shift: drivers.filter((d) => d.status === "off_shift").length,
    }),
    [drivers]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const order: DriverStatus[] = ["available", "on_delivery", "off_shift"];
    return drivers
      .filter((d) => filter === "all" || d.status === filter)
      .filter(
        (d) =>
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.zone.toLowerCase().includes(q) ||
          d.delivery?.orderId.toLowerCase().includes(q)
      )
      .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
  }, [drivers, filter, query]);

  function openAssign(driver: Driver) {
    setAssignTo(driver);
    const sameZone = pending.find((o) => o.zone === driver.zone);
    setSelectedOrder(sameZone?.orderId ?? pending[0]?.orderId ?? "");
  }

  function confirmAssign() {
    if (!assignTo) return;
    const order = pending.find((o) => o.orderId === selectedOrder);
    if (!order) return;
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === assignTo.id
          ? {
              ...d,
              status: "on_delivery",
              delivery: {
                orderId: order.orderId,
                customer: order.customer,
                address: order.address,
                eta: "25 min",
              },
            }
          : d
      )
    );
    setPending((prev) => prev.filter((o) => o.orderId !== order.orderId));
    toast.success(`${order.orderId} assigned to ${assignTo.name}`);
    setAssignTo(null);
  }

  function markDelivered(driver: Driver) {
    const orderId = driver.delivery?.orderId;
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === driver.id
          ? { ...d, status: "available", delivery: undefined, deliveriesToday: d.deliveriesToday + 1 }
          : d
      )
    );
    toast.success(`${orderId} delivered`, {
      description: `${driver.name} is now available.`,
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Driver dispatch</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market · live driver status
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Package className="size-4" aria-hidden />
          <span>
            {pending.length} {pending.length === 1 ? "order" : "orders"} waiting for a driver
          </span>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4" role="group" aria-label="Filter drivers by status">
        {FILTERS.map((f) => {
          const active = filter === f.value;
          const meta = f.value === "all" ? null : STATUS_META[f.value];
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={active}
              className={`flex flex-col items-start gap-2 rounded-xl border bg-card p-4 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active ? "border-primary ring-1 ring-primary" : ""
              }`}
            >
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                {meta ? (
                  <span className={`size-2.5 rounded-full ${meta.dot}`} aria-hidden />
                ) : (
                  <Users className="size-4" aria-hidden />
                )}
                {f.label}
              </span>
              <span className="text-3xl font-semibold tabular-nums">{counts[f.value]}</span>
            </button>
          );
        })}
      </div>

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle>Drivers</CardTitle>
            <CardDescription>
              Showing {visible.length} of {drivers.length}
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, zone or order"
              className="pl-9"
              aria-label="Search drivers"
            />
          </div>
        </CardHeader>
        <CardContent>
          {visible.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <Users className="size-8 text-muted-foreground" aria-hidden />
              <p className="font-medium">No drivers match</p>
              <p className="text-sm text-muted-foreground">Try a different search or status filter.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {visible.map((driver) => {
                const meta = STATUS_META[driver.status];
                const VehicleIcon = VEHICLE_ICON[driver.vehicle];
                const offShift = driver.status === "off_shift";
                return (
                  <li
                    key={driver.id}
                    className={`flex flex-col gap-4 rounded-xl border p-4 ${offShift ? "bg-muted/40" : "bg-card"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <Avatar className={`size-11 ring-2 ring-offset-2 ring-offset-background ${meta.ring}`}>
                          <AvatarFallback className={offShift ? "text-muted-foreground" : ""}>
                            {initials(driver.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-background ${meta.dot}`}
                          aria-hidden
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className={`truncate font-medium ${offShift ? "text-muted-foreground" : ""}`}>
                            {driver.name}
                          </p>
                          <Badge variant="outline" className={meta.badge}>
                            {meta.label}
                          </Badge>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1 capitalize">
                            <VehicleIcon className="size-3.5" aria-hidden />
                            {driver.vehicle}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="size-3.5" aria-hidden />
                            {driver.zone}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="size-3.5" aria-hidden />
                            {driver.shift}
                          </span>
                        </div>
                      </div>
                    </div>

                    {driver.status === "on_delivery" && driver.delivery && (
                      <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2 text-sm">
                        <div className="min-w-0">
                          <p className="font-medium">
                            {driver.delivery.orderId} · {driver.delivery.customer}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">{driver.delivery.address}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-xs text-muted-foreground">ETA</p>
                          <p className="font-medium tabular-nums">{driver.delivery.eta}</p>
                        </div>
                      </div>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">
                        {driver.deliveriesToday} {driver.deliveriesToday === 1 ? "delivery" : "deliveries"} today
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toast(`Calling ${driver.name}`, { description: driver.phone })}
                          disabled={offShift}
                          aria-label={`Call ${driver.name}`}
                        >
                          <Phone className="size-4" aria-hidden />
                        </Button>
                        {driver.status === "available" && (
                          <Button size="sm" onClick={() => openAssign(driver)} disabled={pending.length === 0}>
                            <Package className="size-4" aria-hidden />
                            Assign order
                          </Button>
                        )}
                        {driver.status === "on_delivery" && (
                          <Button size="sm" variant="outline" onClick={() => markDelivered(driver)}>
                            <CheckCircle2 className="size-4" aria-hidden />
                            Mark delivered
                          </Button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={assignTo !== null} onOpenChange={(open) => !open && setAssignTo(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign order</DialogTitle>
            <DialogDescription>
              Choose an order for {assignTo?.name} ({assignTo?.zone} zone).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="order-select">Order</Label>
            <Select value={selectedOrder} onValueChange={setSelectedOrder}>
              <SelectTrigger id="order-select" className="w-full">
                <SelectValue placeholder="Select an order" />
              </SelectTrigger>
              <SelectContent>
                {pending.map((o) => (
                  <SelectItem key={o.orderId} value={o.orderId}>
                    {o.orderId} · {o.customer} · {o.zone}
                    {assignTo && o.zone === assignTo.zone ? " (same zone)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignTo(null)}>
              Cancel
            </Button>
            <Button onClick={confirmAssign} disabled={!selectedOrder}>
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
