import { useEffect, useMemo, useState } from "react"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { Toaster } from "sonner"
import { toast } from "sonner"
import {
  CornerDownLeft,
  Package,
  Receipt,
  Search,
  Settings,
  Users,
} from "lucide-react"

type Section = "orders" | "products" | "customers" | "settings"

type Destination = {
  id: string
  section: Section
  label: string
  detail: string
  keywords: string
}

const ORDERS = [
  { id: "1048", customer: "Maya Lindqvist", total: "$128.40", status: "Shipped" },
  { id: "1047", customer: "Owen Park", total: "$56.00", status: "Processing" },
  { id: "1046", customer: "Priya Raman", total: "$212.75", status: "Refunded" },
]

const PRODUCTS = [
  { id: "p-101", name: "Fernhill Ceramic Planter", sku: "FH-PLT-01" },
  { id: "p-102", name: "Oak Serving Board", sku: "FH-BRD-14" },
  { id: "p-103", name: "Linen Table Runner", sku: "FH-LIN-07" },
]

const CUSTOMERS = [
  { id: "c-01", name: "Maya Lindqvist", email: "maya@example.com" },
  { id: "c-02", name: "Owen Park", email: "owen@example.com" },
  { id: "c-03", name: "Priya Raman", email: "priya@example.com" },
]

const SETTINGS = [
  { id: "s-store", label: "Store profile", keywords: "name address logo" },
  { id: "s-tax", label: "Tax & currency", keywords: "vat gst rates currency" },
  { id: "s-shipping", label: "Shipping zones", keywords: "delivery carriers rates" },
  { id: "s-team", label: "Team & permissions", keywords: "staff roles access" },
]

const SECTION_META: Record<Section, { title: string; icon: typeof Receipt }> = {
  orders: { title: "Orders", icon: Receipt },
  products: { title: "Products", icon: Package },
  customers: { title: "Customers", icon: Users },
  settings: { title: "Settings", icon: Settings },
}

export default function FernhillAdminScreen() {
  const [open, setOpen] = useState(false)
  const [destination, setDestination] = useState<Destination>({
    id: "home",
    section: "orders",
    label: "Orders",
    detail: "All orders",
    keywords: "",
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const destinations = useMemo<Record<Section, Destination[]>>(() => {
    const orderItems: Destination[] = ORDERS.map((o) => ({
      id: `order-${o.id}`,
      section: "orders",
      label: `Order #${o.id}`,
      detail: `${o.customer} · ${o.total} · ${o.status}`,
      keywords: `${o.customer} ${o.status} ${o.total}`,
    }))
    const productItems: Destination[] = PRODUCTS.map((p) => ({
      id: `product-${p.id}`,
      section: "products",
      label: p.name,
      detail: p.sku,
      keywords: p.sku,
    }))
    const customerItems: Destination[] = CUSTOMERS.map((c) => ({
      id: `customer-${c.id}`,
      section: "customers",
      label: c.name,
      detail: c.email,
      keywords: c.email,
    }))
    const settingItems: Destination[] = SETTINGS.map((s) => ({
      id: s.id,
      section: "settings",
      label: s.label,
      detail: "Settings",
      keywords: s.keywords,
    }))
    return {
      orders: orderItems,
      products: productItems,
      customers: customerItems,
      settings: settingItems,
    }
  }, [])

  const go = (target: Destination) => {
    setOpen(false)
    setDestination(target)
    toast.success(`Opened ${target.label}`)
  }

  const renderGroup = (section: Section) => {
    const meta = SECTION_META[section]
    const Icon = meta.icon
    return (
      <CommandGroup heading={meta.title} key={section}>
        {destinations[section].map((item) => (
          <CommandItem
            key={item.id}
            value={`${item.label} ${item.detail} ${item.keywords}`}
            onSelect={() => go(item)}
          >
            <Icon className="size-4 text-muted-foreground" />
            <div className="flex min-w-0 flex-col">
              <span className="truncate">{item.label}</span>
              <span className="truncate text-xs text-muted-foreground">
                {item.detail}
              </span>
            </div>
            <CommandShortcut>
              <CornerDownLeft className="size-3" />
            </CommandShortcut>
          </CommandItem>
        ))}
      </CommandGroup>
    )
  }

  const activeMeta = SECTION_META[destination.section]
  const ActiveIcon = activeMeta.icon

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster richColors position="bottom-right" />

      <header className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold">Fernhill Market</h1>
          <p className="text-sm text-muted-foreground">Admin</p>
        </div>
        <Button
          variant="outline"
          className="w-64 justify-between text-muted-foreground"
          onClick={() => setOpen(true)}
        >
          <span className="flex items-center gap-2">
            <Search className="size-4" />
            Search or jump to...
          </span>
          <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
            ⌘K
          </kbd>
        </Button>
      </header>

      <main className="p-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ActiveIcon className="size-4" />
          <span>{activeMeta.title}</span>
          <span>/</span>
          <span className="text-foreground">{destination.label}</span>
        </div>
        <h2 className="mt-2 text-2xl font-semibold">{destination.label}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{destination.detail}</p>
      </main>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command menu"
        description="Jump to orders, products, customers and settings"
      >
        <Command>
          <CommandInput placeholder="Type a command or search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {renderGroup("orders")}
            <CommandSeparator />
            {renderGroup("products")}
            <CommandSeparator />
            {renderGroup("customers")}
            <CommandSeparator />
            {renderGroup("settings")}
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}
