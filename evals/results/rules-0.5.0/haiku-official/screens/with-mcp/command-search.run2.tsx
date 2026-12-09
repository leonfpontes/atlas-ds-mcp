import { useEffect, useState, type ComponentType } from "react"
import {
  CreditCard,
  Package,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Truck,
  Users,
  UserCog,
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

type Destination = {
  id: string
  label: string
  href: string
  icon: ComponentType<{ className?: string }>
  keywords?: string
}

const ORDERS: Destination[] = [
  { id: "order-1042", label: "#1042 · Ana Ruiz", href: "/admin/orders/1042", icon: ShoppingBag, keywords: "order paid shipped" },
  { id: "order-1041", label: "#1041 · Tomas Berg", href: "/admin/orders/1041", icon: ShoppingBag, keywords: "order pending" },
  { id: "order-1040", label: "#1040 · Lena Okafor", href: "/admin/orders/1040", icon: ShoppingBag, keywords: "order refunded" },
]

const PRODUCTS: Destination[] = [
  { id: "product-ceramic-mug", label: "Ceramic mug, sage", href: "/admin/products/ceramic-mug-sage", icon: Package, keywords: "product mug ceramic" },
  { id: "product-linen-tote", label: "Linen tote bag", href: "/admin/products/linen-tote", icon: Package, keywords: "product bag tote" },
  { id: "product-beeswax-candle", label: "Beeswax candle, large", href: "/admin/products/beeswax-candle-large", icon: Package, keywords: "product candle" },
]

const CUSTOMERS: Destination[] = [
  { id: "customer-ana-ruiz", label: "Ana Ruiz", href: "/admin/customers/ana-ruiz", icon: Users, keywords: "customer ana ruiz" },
  { id: "customer-tomas-berg", label: "Tomas Berg", href: "/admin/customers/tomas-berg", icon: Users, keywords: "customer tomas berg" },
  { id: "customer-lena-okafor", label: "Lena Okafor", href: "/admin/customers/lena-okafor", icon: Users, keywords: "customer lena okafor" },
]

const SETTINGS: Destination[] = [
  { id: "settings-store", label: "Store profile", href: "/admin/settings/store", icon: Store, keywords: "settings store name address" },
  { id: "settings-payments", label: "Payments", href: "/admin/settings/payments", icon: CreditCard, keywords: "settings payments stripe" },
  { id: "settings-shipping", label: "Shipping", href: "/admin/settings/shipping", icon: Truck, keywords: "settings shipping delivery" },
  { id: "settings-team", label: "Team and roles", href: "/admin/settings/team", icon: UserCog, keywords: "settings team roles staff" },
  { id: "settings-general", label: "General", href: "/admin/settings", icon: Settings, keywords: "settings general" },
]

function DestinationItem({
  destination,
  onGo,
}: {
  destination: Destination
  onGo: (href: string) => void
}) {
  const Icon = destination.icon
  return (
    <CommandItem
      value={`${destination.label} ${destination.keywords ?? ""}`}
      onSelect={() => onGo(destination.href)}
    >
      <Icon className="size-4" aria-hidden="true" />
      <span>{destination.label}</span>
    </CommandItem>
  )
}

export default function AdminCommandMenuScreen() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  function go(href: string) {
    setOpen(false)
    window.location.assign(href)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
        <div>
          <p className="text-sm text-muted-foreground">Fernhill Market admin</p>
          <h1 className="text-xl font-semibold">Dashboard</h1>
        </div>
        <Button
          variant="outline"
          onClick={() => setOpen(true)}
          aria-label="Open command menu"
        >
          <Search className="size-4" aria-hidden="true" />
          <span>Search or jump to</span>
          <CommandShortcut>⌘K</CommandShortcut>
        </Button>
      </header>

      <main className="px-6 py-8">
        <p className="text-muted-foreground">
          Press ⌘K (Ctrl K on Windows and Linux) to jump to orders, products, customers or settings.
        </p>
      </main>

      <CommandDialog open={open} onOpenChange={setOpen} title="Command menu">
        <CommandInput placeholder="Search orders, products, customers, settings…" />
        <CommandList>
          <CommandEmpty>
            No matches. Try an order number, a product name, a customer name or a settings section.
          </CommandEmpty>

          <CommandGroup heading="Orders">
            {ORDERS.map((destination) => (
              <DestinationItem key={destination.id} destination={destination} onGo={go} />
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Products">
            {PRODUCTS.map((destination) => (
              <DestinationItem key={destination.id} destination={destination} onGo={go} />
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Customers">
            {CUSTOMERS.map((destination) => (
              <DestinationItem key={destination.id} destination={destination} onGo={go} />
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Settings">
            {SETTINGS.map((destination) => (
              <DestinationItem key={destination.id} destination={destination} onGo={go} />
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  )
}
