import { useEffect, useMemo, useState } from "react";
import { Download, Package, RefreshCw, Search } from "lucide-react";
import { Toaster, toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type OrderStatus = "pending" | "packed" | "shipped" | "delivered" | "cancelled";

type Order = {
  id: string;
  customer: string;
  placedAt: string;
  items: number;
  total: number;
  status: OrderStatus;
};

const LOAD_DELAY_MS = 1500;
const SKELETON_ROW_COUNT = 6;

const ORDERS: Order[] = [
  {
    id: "FM-10482",
    customer: "Maya Chen",
    placedAt: "2025-03-14T09:12:00Z",
    items: 4,
    total: 62.4,
    status: "delivered",
  },
  {
    id: "FM-10481",
    customer: "Liam O'Brien",
    placedAt: "2025-03-14T08:47:00Z",
    items: 2,
    total: 18.9,
    status: "shipped",
  },
  {
    id: "FM-10480",
    customer: "Priya Raman",
    placedAt: "2025-03-14T08:05:00Z",
    items: 7,
    total: 104.25,
    status: "packed",
  },
  {
    id: "FM-10479",
    customer: "Tomás Herrera",
    placedAt: "2025-03-13T19:31:00Z",
    items: 1,
    total: 9.5,
    status: "cancelled",
  },
  {
    id: "FM-10478",
    customer: "Eleanor Hughes",
    placedAt: "2025-03-13T17:20:00Z",
    items: 5,
    total: 77.1,
    status: "delivered",
  },
  {
    id: "FM-10477",
    customer: "Kwame Mensah",
    placedAt: "2025-03-13T15:02:00Z",
    items: 3,
    total: 41.0,
    status: "pending",
  },
  {
    id: "FM-10476",
    customer: "Sofia Lindqvist",
    placedAt: "2025-03-13T11:44:00Z",
    items: 6,
    total: 88.75,
    status: "shipped",
  },
];

const STATUS_STYLES: Record<OrderStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "border-amber-300 bg-amber-50 text-amber-800",
  },
  packed: {
    label: "Packed",
    className: "border-sky-300 bg-sky-50 text-sky-800",
  },
  shipped: {
    label: "Shipped",
    className: "border-indigo-300 bg-indigo-50 text-indigo-800",
  },
  delivered: {
    label: "Delivered",
    className: "border-emerald-300 bg-emerald-50 text-emerald-800",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-rose-300 bg-rose-50 text-rose-800",
  },
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const COLUMNS = ["Order", "Customer", "Placed", "Items", "Total", "Status"];

export default function FernhillMarketOrdersScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
      toast.success(`Loaded ${ORDERS.length} orders`);
    }, LOAD_DELAY_MS);

    return () => clearTimeout(timer);
  }, [reloadKey]);

  const visibleOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return ORDERS;

    return ORDERS.filter(
      (order) =>
        order.id.toLowerCase().includes(normalizedQuery) ||
        order.customer.toLowerCase().includes(normalizedQuery),
    );
  }, [query]);

  const handleExport = () => {
    toast.success("Export started. You will be notified when it is ready.");
  };

  return (
    <div className="min-h-screen bg-stone-50 px-6 py-8 text-stone-900">
      <Toaster position="bottom-right" />

      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <Package className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Fernhill Market</h1>
              <p className="text-sm text-stone-500">Orders</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
              disabled={isLoading}
            >
              <RefreshCw
                className={isLoading ? "size-4 animate-spin" : "size-4"}
                aria-hidden="true"
              />
              Refresh
            </Button>
            <Button onClick={handleExport} disabled={isLoading}>
              <Download className="size-4" aria-hidden="true" />
              Export
            </Button>
          </div>
        </header>

        <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 p-4">
            <div className="relative w-full max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by order ID or customer"
                className="pl-9"
                disabled={isLoading}
                aria-label="Search orders"
              />
            </div>
            <p className="text-sm text-stone-500" aria-live="polite">
              {isLoading
                ? "Loading orders..."
                : `${visibleOrders.length} of ${ORDERS.length} orders`}
            </p>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="bg-stone-50 hover:bg-stone-50">
                {COLUMNS.map((column) => (
                  <TableHead
                    key={column}
                    className={
                      column === "Items" || column === "Total"
                        ? "text-right"
                        : undefined
                    }
                  >
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading &&
                Array.from({ length: SKELETON_ROW_COUNT }, (_, rowIndex) => (
                  <TableRow key={`skeleton-${rowIndex}`} aria-hidden="true">
                    <TableCell>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-36" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="ml-auto h-4 w-8" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="ml-auto h-4 w-16" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </TableCell>
                  </TableRow>
                ))}

              {!isLoading && visibleOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={COLUMNS.length} className="py-10 text-center text-stone-500">
                    No orders match "{query.trim()}".
                  </TableCell>
                </TableRow>
              )}

              {!isLoading &&
                visibleOrders.map((order) => {
                  const status = STATUS_STYLES[order.status];
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium tabular-nums">{order.id}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="text-stone-600">
                        {dateFormatter.format(new Date(order.placedAt))}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{order.items}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {currencyFormatter.format(order.total)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={status.className}>
                          {status.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </section>
      </div>
    </div>
  );
}
