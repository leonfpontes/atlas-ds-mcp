import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type OrderStatus = "pending" | "packed" | "shipped" | "delivered" | "cancelled";
type StatusFilter = OrderStatus | "all";

type Order = {
  id: string;
  customer: string;
  items: number;
  total: number;
  status: OrderStatus;
  date: string; // YYYY-MM-DD
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  packed: "bg-sky-100 text-sky-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-800",
};

const STATUS_FILTER_OPTIONS: StatusFilter[] = [
  "all",
  "pending",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

const ORDERS: Order[] = [
  { id: "FM-1042", customer: "Ava Thompson", items: 4, total: 58.4, status: "pending", date: "2025-06-02" },
  { id: "FM-1041", customer: "Liam Carter", items: 2, total: 21.9, status: "packed", date: "2025-06-02" },
  { id: "FM-1040", customer: "Sofia Martinez", items: 7, total: 112.75, status: "shipped", date: "2025-06-01" },
  { id: "FM-1039", customer: "Noah Kim", items: 1, total: 9.5, status: "delivered", date: "2025-06-01" },
  { id: "FM-1038", customer: "Emma Johnson", items: 3, total: 44.2, status: "cancelled", date: "2025-05-31" },
  { id: "FM-1037", customer: "Oliver Brown", items: 5, total: 73.6, status: "delivered", date: "2025-05-30" },
  { id: "FM-1036", customer: "Mia Davis", items: 2, total: 27.0, status: "shipped", date: "2025-05-30" },
  { id: "FM-1035", customer: "Lucas Wilson", items: 6, total: 96.3, status: "pending", date: "2025-05-29" },
];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function OrdersScreen() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [date, setDate] = useState("");

  const hasFilters = query.trim() !== "" || status !== "all" || date !== "";

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ORDERS.filter((order) => {
      const matchesQuery =
        q === "" ||
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q);
      const matchesStatus = status === "all" || order.status === status;
      const matchesDate = date === "" || order.date === date;
      return matchesQuery && matchesStatus && matchesDate;
    });
  }, [query, status, date]);

  const clearFilters = () => {
    setQuery("");
    setStatus("all");
    setDate("");
  };

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Fernhill Market · {filteredOrders.length} of {ORDERS.length} orders
        </p>
      </header>

      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search orders"
            placeholder="Search by order or customer"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8"
          />
        </div>

        <Select
          value={status}
          onValueChange={(value) => setStatus(value as StatusFilter)}
        >
          <SelectTrigger aria-label="Filter by status" className="w-40 shrink-0">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTER_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option === "all" ? "All statuses" : STATUS_LABELS[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="date"
          aria-label="Filter by date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-40 shrink-0"
        />

        {hasFilters && (
          <Button
            variant="ghost"
            size="icon"
            onClick={clearFilters}
            aria-label="Clear filters"
            className="shrink-0"
          >
            <X className="size-4" />
          </Button>
        )}
      </div>

      <ul className="divide-y divide-border rounded-md border border-border bg-background">
        {filteredOrders.length === 0 ? (
          <li className="px-4 py-10 text-center text-sm text-muted-foreground">
            No orders match these filters.
          </li>
        ) : (
          filteredOrders.map((order) => (
            <li
              key={order.id}
              className="flex items-center justify-between gap-4 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {order.id} · {order.customer}
                </p>
                <p className="text-xs text-muted-foreground">
                  {order.date} · {order.items} {order.items === 1 ? "item" : "items"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[order.status]}`}
                >
                  {STATUS_LABELS[order.status]}
                </span>
                <span className="w-20 text-right text-sm font-medium text-foreground">
                  {currency.format(order.total)}
                </span>
              </div>
            </li>
          ))
        )}
      </ul>
    </main>
  );
}
