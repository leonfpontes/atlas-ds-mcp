import { useEffect, useState } from "react";
import {
  CircleCheck,
  CloudUpload,
  Minus,
  Plus,
  RefreshCw,
  TriangleAlert,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Toaster } from "@/components/ui/sonner";

type StoredStatus = "queued" | "synced";
type DisplayStatus = "waiting" | "syncing" | "synced";

type Sale = {
  id: string;
  time: string;
  cents: number;
  items: number;
  status: StoredStatus;
};

type Product = {
  id: string;
  name: string;
  cents: number;
};

const PRODUCTS: Product[] = [
  { id: "p1", name: "Sourdough loaf", cents: 650 },
  { id: "p2", name: "Oat milk 1 L", cents: 340 },
  { id: "p3", name: "Wild honey 350 g", cents: 875 },
  { id: "p4", name: "Cheddar, aged 200 g", cents: 720 },
  { id: "p5", name: "Free-range eggs, 6", cents: 480 },
  { id: "p6", name: "Fern tea tin", cents: 560 },
];

const SEED_SALES: Sale[] = [
  { id: "S-1038", time: "09:12", cents: 1240, items: 3, status: "synced" },
  { id: "S-1039", time: "09:31", cents: 560, items: 2, status: "synced" },
  { id: "S-1040", time: "09:47", cents: 2185, items: 4, status: "queued" },
  { id: "S-1041", time: "09:52", cents: 890, items: 2, status: "queued" },
];

const SYNC_DELAY_MS = 1000;

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const formatMoney = (cents: number) => currency.format(cents / 100);

function StatusBadge({ status }: { status: DisplayStatus }) {
  if (status === "syncing") {
    return (
      <Badge variant="info">
        <RefreshCw className="animate-spin" />
        Syncing
      </Badge>
    );
  }
  if (status === "waiting") {
    return (
      <Badge variant="warning">
        <CloudUpload />
        Waiting to sync
      </Badge>
    );
  }
  return (
    <Badge variant="success">
      <CircleCheck />
      Synced
    </Badge>
  );
}

export default function PosScreen() {
  const [online, setOnline] = useState(false);
  const [sales, setSales] = useState<Sale[]>(SEED_SALES);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const lines = PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => ({
    product: p,
    qty: cart[p.id],
  }));
  const cartCount = lines.reduce((n, l) => n + l.qty, 0);
  const cartTotal = lines.reduce((sum, l) => sum + l.product.cents * l.qty, 0);

  const queuedCount = sales.filter((s) => s.status === "queued").length;
  const syncedCount = sales.length - queuedCount;
  const syncedPercent =
    sales.length === 0 ? 100 : Math.round((syncedCount / sales.length) * 100);

  // When online, take the next waiting sale and sync it, one at a time.
  useEffect(() => {
    if (!online || syncingId) return;
    const next = sales.find((s) => s.status === "queued");
    if (next) setSyncingId(next.id);
  }, [online, sales, syncingId]);

  // Finish the sale in flight, then clear the slot for the next one.
  useEffect(() => {
    if (!syncingId) return;
    const timer = setTimeout(() => {
      setSales((prev) =>
        prev.map((s) =>
          s.id === syncingId ? { ...s, status: "synced" } : s,
        ),
      );
      toast.success(`Sale ${syncingId} synced`);
      setSyncingId(null);
    }, SYNC_DELAY_MS);
    return () => clearTimeout(timer);
  }, [syncingId]);

  const statusOf = (s: Sale): DisplayStatus => {
    if (s.id === syncingId) return "syncing";
    return s.status === "queued" ? "waiting" : "synced";
  };

  const toggleConnection = () => {
    if (online) {
      setOnline(false);
      toast.warning("Connection lost", {
        description: "Sales keep working and will sync later.",
      });
    } else {
      setOnline(true);
      toast.success("Back online", {
        description:
          queuedCount > 0
            ? `Syncing ${queuedCount} waiting ${queuedCount === 1 ? "sale" : "sales"}.`
            : "All sales are synced.",
      });
    }
  };

  const setQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = { ...prev };
      const qty = (prev[id] ?? 0) + delta;
      if (qty <= 0) {
        delete next[id];
      } else {
        next[id] = qty;
      }
      return next;
    });
  };

  const completeSale = () => {
    if (cartCount === 0) return;
    const id = `S-${1038 + sales.length}`;
    const time = new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const sale: Sale = {
      id,
      time,
      cents: cartTotal,
      items: cartCount,
      status: "queued",
    };
    setSales((prev) => [...prev, sale]);
    setCart({});

    if (online) {
      toast.success(`Sale ${id} complete`);
    } else {
      toast.success("Sale saved on this register", {
        description: "It will sync when the connection returns.",
      });
    }
  };

  const queuedLabel = `${queuedCount} ${queuedCount === 1 ? "sale waits" : "sales wait"} to sync`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div>
          <p className="text-sm text-muted-foreground">Fernhill Market · Register 2</p>
          <h1 className="text-xl font-semibold">Point of sale</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {online ? (
            <Badge variant="success">
              <Wifi />
              Online
            </Badge>
          ) : (
            <Badge variant="warning">
              <WifiOff />
              Offline
            </Badge>
          )}
          <Button variant="outline" onClick={toggleConnection}>
            {online ? <WifiOff /> : <Wifi />}
            {online ? "Simulate connection drop" : "Restore connection"}
          </Button>
        </div>
      </header>

      <main className="grid gap-6 p-6 lg:grid-cols-[1fr_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          {!online && (
            <Alert variant="warning">
              <WifiOff />
              <AlertTitle>Offline: sales keep working</AlertTitle>
              <AlertDescription>
                Each sale is saved on this register. {queuedLabel} and go up
                when the connection returns.
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
              <CardDescription>Select an item to add it to the sale.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {PRODUCTS.map((p) => (
                <Button
                  key={p.id}
                  variant="outline"
                  className="h-auto flex-col items-start gap-1 p-4 text-left whitespace-normal"
                  onClick={() => setQty(p.id, 1)}
                >
                  <span className="font-medium">{p.name}</span>
                  <span className="text-muted-foreground">{formatMoney(p.cents)}</span>
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sales on this register</CardTitle>
              <CardDescription>
                {syncedCount} of {sales.length} sales synced to Fernhill Market
              </CardDescription>
              <CardAction>
                <Badge variant="warning">
                  <TriangleAlert />
                  Example data
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Progress
                value={syncedPercent}
                variant="neutral"
                aria-label={`${syncedPercent}% of sales synced`}
              />
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sale</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead className="text-right">Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...sales].reverse().map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.id}</TableCell>
                      <TableCell>{s.time}</TableCell>
                      <TableCell className="text-right tabular-nums">{s.items}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatMoney(s.cents)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={statusOf(s)} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <Card className="self-start lg:sticky lg:top-6">
          <CardHeader>
            <CardTitle>Current sale</CardTitle>
            <CardDescription>
              {cartCount} {cartCount === 1 ? "item" : "items"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {lines.length === 0 ? (
              <p className="text-sm text-muted-foreground">No items yet.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {lines.map(({ product, qty }) => (
                  <li key={product.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatMoney(product.cents)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Remove one ${product.name}`}
                        onClick={() => setQty(product.id, -1)}
                      >
                        <Minus />
                      </Button>
                      <span className="w-6 text-center tabular-nums">{qty}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Add one ${product.name}`}
                        onClick={() => setQty(product.id, 1)}
                      >
                        <Plus />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-3 border-t border-border pt-4">
            <div className="flex items-center justify-between text-lg font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatMoney(cartTotal)}</span>
            </div>
            <Button size="lg" onClick={completeSale} disabled={cartCount === 0}>
              Complete sale
            </Button>
            <p className="text-sm text-muted-foreground">
              {cartCount === 0
                ? "Add an item to start a sale."
                : online
                  ? "The sale goes straight to Fernhill Market."
                  : "The sale is saved on this register and syncs later."}
            </p>
          </CardFooter>
        </Card>
      </main>

      <Toaster position="bottom-right" />
    </div>
  );
}
