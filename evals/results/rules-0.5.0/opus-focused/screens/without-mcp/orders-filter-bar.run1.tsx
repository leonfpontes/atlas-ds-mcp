import { useMemo, useState } from "react";
import { CalendarIcon, PackageSearch, Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

type Order = {
  id: string;
  customer: string;
  items: number;
  total: number;
  status: OrderStatus;
  date: string; // yyyy-mm-dd
};

const ORDERS: Order[] = [
  { id: "FM-10482", customer: "Priya Natarajan", items: 6, total: 48.9, status: "pending", date: "2025-06-14" },
  { id: "FM-10481", customer: "Tom Whitaker", items: 2, total: 12.5, status: "processing", date: "2025-06-14" },
  { id: "FM-10480", customer: "Amara Okafor", items: 11, total: 96.35, status: "processing", date: "2025-06-13" },
  { id: "FM-10479", customer: "Lucas Moreau", items: 4, total: 31.2, status: "shipped", date: "2025-06-13" },
  { id: "FM-10478", customer: "Hannah Lindqvist", items: 8, total: 67.8, status: "shipped", date: "2025-06-12" },
  { id: "FM-10477", customer: "Diego Ramírez", items: 3, total: 22.15, status: "delivered", date: "2025-06-12" },
  { id: "FM-10476", customer: "Mei Tanaka", items: 5, total: 41.0, status: "delivered", date: "2025-06-11" },
  { id: "FM-10475", customer: "Oliver Grant", items: 1, total: 6.75, status: "cancelled", date: "2025-06-11" },
  { id: "FM-10474", customer: "Fatima Haddad", items: 9, total: 78.4, status: "delivered", date: "2025-06-10" },
  { id: "FM-10473", customer: "Sam Kowalski", items: 7, total: 55.6, status: "delivered", date: "2025-06-10" },
  { id: "FM-10472", customer: "Grace O'Neill", items: 2, total: 15.3, status: "cancelled", date: "2025-06-09" },
  { id: "FM-10471", customer: "Noah Bennett", items: 12, total: 104.95, status: "delivered", date: "2025-06-09" },
];

const STATUS_OPTIONS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  pending: { label: "Pending", variant: "outline" },
  processing: { label: "Processing", variant: "secondary" },
  shipped: { label: "Shipped", variant: "default" },
  delivered: { label: "Delivered", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "destructive" },
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function toDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function fromDateKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const LATEST_ORDER_DATE = fromDateKey(ORDERS[0].date);

export default function OrderListWithFilters() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const hasFilters = query.trim() !== "" || status !== "all" || date !== undefined;

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    const dateKey = date ? toDateKey(date) : null;
    return ORDERS.filter((order) => {
      if (q && !order.id.toLowerCase().includes(q) && !order.customer.toLowerCase().includes(q)) {
        return false;
      }
      if (status !== "all" && order.status !== status) return false;
      if (dateKey && order.date !== dateKey) return false;
      return true;
    });
  }, [query, status, date]);

  function clearFilters() {
    setQuery("");
    setStatus("all");
    setDate(undefined);
  }

  return (
    <main className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Fernhill Market customer orders</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div role="search" aria-label="Filter orders" className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Label htmlFor="order-search" className="sr-only">
                Search orders
              </Label>
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="order-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Order ID or customer"
                className="pl-8"
                autoComplete="off"
              />
            </div>

            <Label htmlFor="order-status" className="sr-only">
              Status
            </Label>
            <Select value={status} onValueChange={(v) => setStatus(v as OrderStatus | "all")}>
              <SelectTrigger id="order-status" className="w-[150px]">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-[160px] justify-start font-normal"
                  aria-label={date ? `Order date: ${dateFormatter.format(date)}` : "Order date: any date"}
                >
                  <CalendarIcon className="text-muted-foreground" aria-hidden="true" />
                  <span className={date ? "" : "text-muted-foreground"}>
                    {date ? dateFormatter.format(date) : "Any date"}
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  defaultMonth={date ?? LATEST_ORDER_DATE}
                  onSelect={(d) => {
                    setDate(d);
                    setCalendarOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>

            {hasFilters && (
              <Button variant="ghost" onClick={clearFilters}>
                <X aria-hidden="true" />
                Clear
              </Button>
            )}
          </div>

          <p className="text-sm text-muted-foreground" aria-live="polite">
            Showing {filteredOrders.length} of {ORDERS.length} orders
          </p>

          {filteredOrders.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => {
                    const badge = STATUS_BADGE[order.status];
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {dateFormatter.format(fromDateKey(order.date))}
                        </TableCell>
                        <TableCell>
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{order.items}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {currencyFormatter.format(order.total)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-md border border-dashed px-6 py-12 text-center">
              <PackageSearch className="size-8 text-muted-foreground" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-medium">No orders match these filters</p>
                <p className="text-sm text-muted-foreground">
                  Try a different search, status or date.
                </p>
              </div>
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
