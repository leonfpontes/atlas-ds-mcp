import { useState } from "react";
import { CircleCheck, Clock, Minus, Plus, RefreshCw, Trash2, Wifi, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Toaster } from "@/components/ui/sonner";

type Product = { id: string; name: string; price: number };
type CartLine = { product: Product; qty: number };
type SyncStatus = "queued" | "syncing" | "synced";
type Sale = { id: string; time: string; items: number; total: number; status: SyncStatus };

const PRODUCTS: Product[] = [
  { id: "p1", name: "Oat milk 1 L", price: 349 },
  { id: "p2", name: "Sourdough loaf", price: 625 },
  { id: "p3", name: "Free-range eggs (12)", price: 488 },
  { id: "p4", name: "Apples, 1 kg", price: 399 },
  { id: "p5", name: "Dark roast coffee 250 g", price: 1150 },
  { id: "p6", name: "Greek yogurt 500 g", price: 529 },
];

const INITIAL_SALES: Sale[] = [
  { id: "S-1041", time: "09:12", items: 3, total: 1874, status: "synced" },
  { id: "S-1042", time: "09:40", items: 2, total: 1014, status: "queued" },
  { id: "S-1043", time: "09:47", items: 5, total: 3210, status: "queued" },
];

const SYNC_DELAY_MS = 1500;

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function SyncBadge({ status }: { status: SyncStatus }) {
  if (status === "queued") {
    return (
      <Badge variant="warning">
        <Clock />
        Waiting to sync
      </Badge>
    );
  }
  if (status === "syncing") {
    return (
      <Badge variant="info">
        <RefreshCw className="animate-spin" />
        Syncing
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

export default function PosOfflineScreen() {
  const [online, setOnline] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES);
  const [nextNumber, setNextNumber] = useState(1044);

  const cartTotal = cart.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);
  const waiting = sales.filter((sale) => sale.status === "queued").length;

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((line) => line.product.id === product.id);
      if (existing) {
        return prev.map((line) =>
          line.product.id === product.id ? { ...line, qty: line.qty + 1 } : line,
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  }

  function changeQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((line) => (line.product.id === productId ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0),
    );
  }

  function goOffline() {
    setOnline(false);
    toast.warning("Offline. New sales will sync when the connection returns.");
  }

  function restoreConnection() {
    setOnline(true);
    const queuedIds = sales.filter((sale) => sale.status === "queued").map((sale) => sale.id);
    if (queuedIds.length === 0) {
      toast.success("Connected. Everything is up to date.");
      return;
    }
    setSales((prev) =>
      prev.map((sale) => (queuedIds.includes(sale.id) ? { ...sale, status: "syncing" } : sale)),
    );
    setTimeout(() => {
      setSales((prev) =>
        prev.map((sale) =>
          queuedIds.includes(sale.id) && sale.status === "syncing"
            ? { ...sale, status: "synced" }
            : sale,
        ),
      );
      toast.success(`${queuedIds.length} offline ${queuedIds.length === 1 ? "sale" : "sales"} synced.`);
    }, SYNC_DELAY_MS);
  }

  function charge() {
    if (cart.length === 0) return;
    const id = `S-${nextNumber}`;
    const time = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const sale: Sale = {
      id,
      time,
      items: cartCount,
      total: cartTotal,
      status: online ? "syncing" : "queued",
    };
    setSales((prev) => [sale, ...prev]);
    setNextNumber((n) => n + 1);
    setCart([]);

    if (online) {
      setTimeout(() => {
        setSales((prev) => prev.map((s) => (s.id === id ? { ...s, status: "synced" } : s)));
      }, SYNC_DELAY_MS);
      toast.success(`Sale ${id} charged.`);
    } else {
      toast.success(`Sale ${id} saved on this register. It will sync when you're back online.`);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster position="top-center" />

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div>
          <p className="text-sm text-muted-foreground">Fernhill Market · Register 2</p>
          <h1 className="text-2xl font-semibold">Point of sale</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="warning">Example data</Badge>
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
          {online ? (
            <Button variant="outline" onClick={goOffline}>
              <WifiOff />
              Simulate connection loss
            </Button>
          ) : (
            <Button variant="outline" onClick={restoreConnection}>
              <Wifi />
              Restore connection and sync
            </Button>
          )}
        </div>
      </header>

      <main className="grid gap-6 p-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {!online && (
            <Alert variant="warning">
              <WifiOff />
              <AlertTitle>Offline. Sales still work.</AlertTitle>
              <AlertDescription>
                Sales are saved on this register and sync when the connection returns.{" "}
                {waiting} {waiting === 1 ? "sale" : "sales"} waiting to sync.
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Products</CardTitle>
              <CardDescription>Tap a product to add it to the current sale.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {PRODUCTS.map((product) => (
                <Button
                  key={product.id}
                  variant="outline"
                  className="h-auto justify-between gap-3 py-3"
                  onClick={() => addToCart(product)}
                >
                  <span>{product.name}</span>
                  <span className="tabular-nums text-muted-foreground">{formatMoney(product.price)}</span>
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sales on this register</CardTitle>
              <CardDescription>
                A sale stays on this device until the server confirms it.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sale</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Sync</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">{sale.id}</TableCell>
                      <TableCell className="tabular-nums">{sale.time}</TableCell>
                      <TableCell className="tabular-nums">{sale.items}</TableCell>
                      <TableCell>
                        <SyncBadge status={sale.status} />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatMoney(sale.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit lg:sticky lg:top-6">
          <CardHeader>
            <CardTitle>Current sale</CardTitle>
            <CardDescription>
              {cartCount} {cartCount === 1 ? "item" : "items"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {cart.length === 0 ? (
              <p className="text-sm text-muted-foreground">No items yet. Tap a product to start a sale.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {cart.map((line) => (
                  <li key={line.product.id} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">{line.product.name}</p>
                      <p className="text-sm tabular-nums text-muted-foreground">
                        {formatMoney(line.product.price)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Remove one ${line.product.name}`}
                        onClick={() => changeQty(line.product.id, -1)}
                      >
                        <Minus />
                      </Button>
                      <span className="w-6 text-center tabular-nums">{line.qty}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Add one ${line.product.name}`}
                        onClick={() => changeQty(line.product.id, 1)}
                      >
                        <Plus />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-3">
            <div className="flex items-center justify-between text-lg font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatMoney(cartTotal)}</span>
            </div>
            <Button size="lg" disabled={cart.length === 0} onClick={charge}>
              {online ? "Charge and sync now" : "Charge and save offline"}
            </Button>
            <Button variant="ghost" disabled={cart.length === 0} onClick={() => setCart([])}>
              <Trash2 />
              Clear sale
            </Button>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
