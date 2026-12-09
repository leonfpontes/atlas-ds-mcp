import { useEffect, useState } from "react"
import { Toaster, toast } from "sonner"
import {
  Users,
  Package,
  Settings,
  ShoppingCart,
  Search,
  CreditCard,
  Truck,
  Bell,
  Shield,
  Store,
  Tag,
  UserRound,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"

type Order = {
  id: string
  customer: string
  total: string
  status: "Paid" | "Pending" | "Refunded" | "Shipped"
}

type Product = {
  id: string
  name: string
  sku: string
  stock: number
}

type Customer = {
  id: string
  name: string
  email: string
  orders: number
}

type SettingsSection = {
  id: string
  label: string
  description: string
  icon: typeof Settings
}

const ORDERS: Order[] = [
  { id: "FM-1048", customer: "Maya Lindqvist", total: "$184.00", status: "Paid" },
  { id: "FM-1047", customer: "Owen Carter", total: "$62.50", status: "Shipped" },
  { id: "FM-1046", customer: "Priya Raman", total: "$239.90", status: "Pending" },
  { id: "FM-1045", customer: "Tomas Vidal", total: "$41.00", status: "Refunded" },
  { id: "FM-1044", customer: "Hannah Brooks", total: "$97.25", status: "Paid" },
  { id: "FM-1043", customer: "Kenji Mori", total: "$315.00", status: "Shipped" },
]

const PRODUCTS: Product[] = [
  { id: "P-201", name: "Ceramic Pour-Over Set", sku: "FM-CER-201", stock: 34 },
  { id: "P-202", name: "Linen Table Runner", sku: "FM-LIN-202", stock: 12 },
  { id: "P-203", name: "Beeswax Candle Trio", sku: "FM-CND-203", stock: 0 },
  { id: "P-204", name: "Walnut Serving Board", sku: "FM-WAL-204", stock: 19 },
  { id: "P-205", name: "Stoneware Mug, Oat", sku: "FM-STN-205", stock: 58 },
]

const CUSTOMERS: Customer[] = [
  { id: "C-881", name: "Maya Lindqvist", email: "maya@lindqvist.se", orders: 14 },
  { id: "C-882", name: "Owen Carter", email: "owen.carter@mail.com", orders: 3 },
  { id: "C-883", name: "Priya Raman", email: "priya.raman@studio.io", orders: 27 },
  { id: "C-884", name: "Hannah Brooks", email: "hannah@brooks.co", orders: 8 },
]

const SETTINGS: SettingsSection[] = [
  { id: "store", label: "Store profile", description: "Name, address, contact", icon: Store },
  { id: "payments", label: "Payments", description: "Gateways and payouts", icon: CreditCard },
  { id: "shipping", label: "Shipping", description: "Zones and carrier rates", icon: Truck },
  { id: "taxes", label: "Taxes & pricing", description: "Tax rules and currency", icon: Tag },
  { id: "notifications", label: "Notifications", description: "Email and alert rules", icon: Bell },
  { id: "security", label: "Security & staff", description: "Roles, 2FA, API keys", icon: Shield },
]

const statusClasses: Record<Order["status"], string> = {
  Paid: "bg-emerald-100 text-emerald-800",
  Pending: "bg-amber-100 text-amber-800",
  Refunded: "bg-rose-100 text-rose-800",
  Shipped: "bg-sky-100 text-sky-800",
}

export default function AdminCommandMenuScreen() {
  const [open, setOpen] = useState(false)
  const [lastVisited, setLastVisited] = useState<string | null>(null)

  const isMac =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)

  // Global Cmd+K / Ctrl+K toggle
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((prev) => !prev)
      }
    }

    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  // Replace with your router's navigate() in the real app.
  const go = (label: string, href: string) => {
    setOpen(false)
    setLastVisited(href)
    toast(`Opening ${label}`, { description: href })
  }

  return (
    <div className="min-h-screen bg-stone-50 p-8 text-stone-900">
      <header className="mx-auto flex max-w-5xl items-center justify-between">
        <div>
          <p className="text-sm font-medium text-stone-500">Fernhill Market</p>
          <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
        </div>

        <Button
          variant="outline"
          onClick={() => setOpen(true)}
          className="w-64 justify-between text-stone-500"
        >
          <span className="flex items-center gap-2">
            <Search className="size-4" aria-hidden="true" />
            Search admin…
          </span>
          <kbd className="rounded border border-stone-200 bg-white px-1.5 py-0.5 font-mono text-xs text-stone-500">
            {isMac ? "⌘K" : "Ctrl K"}
          </kbd>
        </Button>
      </header>

      <main className="mx-auto mt-10 max-w-5xl">
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="text-sm text-stone-500">
            Press{" "}
            <kbd className="rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 font-mono text-xs">
              {isMac ? "⌘K" : "Ctrl K"}
            </kbd>{" "}
            anywhere in the admin to jump to orders, products, customers or settings.
          </p>
          {lastVisited && (
            <p className="mt-3 text-xs text-stone-400">
              Last opened: <span className="font-mono">{lastVisited}</span>
            </p>
          )}
        </div>
      </main>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command menu"
        description="Jump to orders, products, customers and settings"
      >
        <CommandInput placeholder="Search orders, products, customers, settings…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandGroup heading="Orders">
            {ORDERS.map((order) => (
              <CommandItem
                key={order.id}
                value={`order ${order.id} ${order.customer} ${order.status}`}
                onSelect={() => go(`order ${order.id}`, `/orders/${order.id}`)}
              >
                <ShoppingCart className="size-4 text-stone-500" aria-hidden="true" />
                <span className="flex-1 truncate">
                  {order.id} · {order.customer}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusClasses[order.status]}`}
                >
                  {order.status}
                </span>
                <CommandShortcut>{order.total}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Products">
            {PRODUCTS.map((product) => (
              <CommandItem
                key={product.id}
                value={`product ${product.name} ${product.sku}`}
                onSelect={() => go(product.name, `/products/${product.id}`)}
              >
                <Package className="size-4 text-stone-500" aria-hidden="true" />
                <span className="flex-1 truncate">{product.name}</span>
                <CommandShortcut>{product.sku}</CommandShortcut>
                <span
                  className={`text-xs ${product.stock === 0 ? "text-rose-600" : "text-stone-500"}`}
                >
                  {product.stock === 0 ? "Out of stock" : `${product.stock} in stock`}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Customers">
            {CUSTOMERS.map((customer) => (
              <CommandItem
                key={customer.id}
                value={`customer ${customer.name} ${customer.email}`}
                onSelect={() => go(customer.name, `/customers/${customer.id}`)}
              >
                <Users className="size-4 text-stone-500" aria-hidden="true" />
                <span className="flex-1 truncate">{customer.name}</span>
                <span className="truncate text-xs text-stone-500">{customer.email}</span>
                <CommandShortcut>{customer.orders} orders</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Settings">
            {SETTINGS.map((section) => {
              const Icon = section.icon
              return (
                <CommandItem
                  key={section.id}
                  value={`settings ${section.label} ${section.description}`}
                  onSelect={() => go(section.label, `/settings/${section.id}`)}
                >
                  <Icon className="size-4 text-stone-500" aria-hidden="true" />
                  <span className="flex-1 truncate">{section.label}</span>
                  <span className="truncate text-xs text-stone-500">{section.description}</span>
                </CommandItem>
              )
            })}
            <CommandItem
              value="settings account profile me"
              onSelect={() => go("Account", "/settings/account")}
            >
              <UserRound className="size-4 text-stone-500" aria-hidden="true" />
              <span className="flex-1 truncate">My account</span>
              <Settings className="size-4 text-stone-400" aria-hidden="true" />
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <Toaster richColors position="bottom-right" />
    </div>
  )
}
