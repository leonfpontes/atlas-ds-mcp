import { useEffect, useState } from "react"
import { Package, ReceiptText, Search, Settings, Users, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Toaster } from "@/components/ui/sonner"

type Section = "orders" | "products" | "customers" | "settings"

type SectionInfo = {
  id: Section
  label: string
  description: string
  icon: LucideIcon
}

const SECTIONS: SectionInfo[] = [
  { id: "orders", label: "Orders", description: "Track, fulfil and refund customer orders.", icon: ReceiptText },
  { id: "products", label: "Products", description: "Manage the catalogue, stock and prices.", icon: Package },
  { id: "customers", label: "Customers", description: "See accounts, addresses and order history.", icon: Users },
  { id: "settings", label: "Settings", description: "Store details, shipping, taxes and staff access.", icon: Settings },
]

const RECENT_ORDERS = [
  { id: "1042", customer: "Ana Ruiz" },
  { id: "1041", customer: "Tom Becker" },
  { id: "1039", customer: "Leila Haddad" },
]

const RECENT_PRODUCTS = [
  { id: "P-204", name: "Sourdough loaf" },
  { id: "P-117", name: "Wild honey, 500 g" },
  { id: "P-082", name: "Cold brew coffee beans" },
]

const RECENT_CUSTOMERS = [
  { id: "C-311", name: "Ana Ruiz" },
  { id: "C-287", name: "Tom Becker" },
  { id: "C-240", name: "Priya Nair" },
]

const isMac =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)

export default function AdminCommandMenuScreen() {
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState<Section>("orders")

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  function go(target: Section, detail?: string) {
    setSection(target)
    setOpen(false)
    const label = SECTIONS.find((s) => s.id === target)?.label ?? target
    toast.success(detail ? `Opened ${detail}` : `Opened ${label}`)
  }

  const current = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0]
  const CurrentIcon = current.icon

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between gap-4 border-b bg-background px-6 py-4">
        <div>
          <p className="text-sm font-medium">Fernhill Market</p>
          <p className="text-sm text-muted-foreground">Admin</p>
        </div>
        <Button variant="outline" onClick={() => setOpen(true)} aria-label="Open command menu">
          <Search />
          <span className="text-muted-foreground">Search or jump to…</span>
          <kbd className="ml-2 rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
            {isMac ? "⌘K" : "Ctrl K"}
          </kbd>
        </Button>
      </header>

      <main className="mx-auto max-w-3xl p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CurrentIcon className="size-5" aria-hidden="true" />
              {current.label}
            </CardTitle>
            <CardDescription>{current.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Press {isMac ? "⌘K" : "Ctrl K"} at any time to jump to orders, products, customers or settings.
            </p>
          </CardContent>
        </Card>
      </main>

      <CommandDialog open={open} onOpenChange={setOpen} title="Jump to">
        <CommandInput placeholder="Search orders, products, customers…" />
        <CommandList>
          <CommandEmpty>
            No matches. Try an order number, a product name or a customer name.
          </CommandEmpty>

          <CommandGroup heading="Go to">
            {SECTIONS.map((item) => {
              const Icon = item.icon
              return (
                <CommandItem
                  key={item.id}
                  value={`go to ${item.label} ${item.description}`}
                  onSelect={() => go(item.id)}
                >
                  <Icon aria-hidden="true" />
                  <span>{item.label}</span>
                </CommandItem>
              )
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Recent orders">
            {RECENT_ORDERS.map((order) => (
              <CommandItem
                key={order.id}
                value={`order ${order.id} ${order.customer}`}
                onSelect={() => go("orders", `order #${order.id}`)}
              >
                <ReceiptText aria-hidden="true" />
                <span>#{order.id} · {order.customer}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Recent products">
            {RECENT_PRODUCTS.map((product) => (
              <CommandItem
                key={product.id}
                value={`product ${product.id} ${product.name}`}
                onSelect={() => go("products", product.name)}
              >
                <Package aria-hidden="true" />
                <span>{product.name}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Recent customers">
            {RECENT_CUSTOMERS.map((customer) => (
              <CommandItem
                key={customer.id}
                value={`customer ${customer.id} ${customer.name}`}
                onSelect={() => go("customers", customer.name)}
              >
                <Users aria-hidden="true" />
                <span>{customer.name}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <Toaster />
    </div>
  )
}
