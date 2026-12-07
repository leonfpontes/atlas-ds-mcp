import { useEffect, useState } from "react"
import { toast, Toaster } from "sonner"
import {
  Bell,
  CreditCard,
  LayoutDashboard,
  type LucideIcon,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  Users,
  Warehouse,
  Building2,
  RotateCcw,
  Clock,
  Boxes,
  Store,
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

type CommandGroupName = "Orders" | "Products" | "Customers" | "Settings"

type CommandEntry = {
  id: string
  label: string
  href: string
  group: CommandGroupName
  icon: LucideIcon
  description: string
  keywords?: string[]
}

const COMMAND_ENTRIES: CommandEntry[] = [
  {
    id: "orders-all",
    label: "All orders",
    href: "/admin/orders",
    group: "Orders",
    icon: ShoppingBag,
    description: "Browse every order placed in the store",
    keywords: ["sales", "transactions", "purchases"],
  },
  {
    id: "orders-pending",
    label: "Pending fulfilment",
    href: "/admin/orders?status=pending",
    group: "Orders",
    icon: Clock,
    description: "Orders paid but not yet shipped",
    keywords: ["unfulfilled", "queue", "to ship"],
  },
  {
    id: "orders-refunds",
    label: "Refunds & returns",
    href: "/admin/orders/returns",
    group: "Orders",
    icon: RotateCcw,
    description: "Review refund requests and returned items",
    keywords: ["return", "refund", "rma"],
  },
  {
    id: "products-all",
    label: "All products",
    href: "/admin/products",
    group: "Products",
    icon: Package,
    description: "Manage the product catalogue",
    keywords: ["catalog", "items", "skus"],
  },
  {
    id: "products-inventory",
    label: "Inventory",
    href: "/admin/products/inventory",
    group: "Products",
    icon: Warehouse,
    description: "Stock levels across locations",
    keywords: ["stock", "warehouse", "quantity"],
  },
  {
    id: "products-collections",
    label: "Collections",
    href: "/admin/products/collections",
    group: "Products",
    icon: Boxes,
    description: "Group products into collections",
    keywords: ["categories", "tags", "groups"],
  },
  {
    id: "customers-all",
    label: "All customers",
    href: "/admin/customers",
    group: "Customers",
    icon: Users,
    description: "Search and view shopper accounts",
    keywords: ["shoppers", "users", "buyers"],
  },
  {
    id: "customers-wholesale",
    label: "Wholesale accounts",
    href: "/admin/customers/wholesale",
    group: "Customers",
    icon: Building2,
    description: "Business accounts and price lists",
    keywords: ["b2b", "trade", "business"],
  },
  {
    id: "settings-general",
    label: "General settings",
    href: "/admin/settings",
    group: "Settings",
    icon: Store,
    description: "Store name, currency and contact details",
    keywords: ["store", "profile", "currency"],
  },
  {
    id: "settings-payments",
    label: "Payments",
    href: "/admin/settings/payments",
    group: "Settings",
    icon: CreditCard,
    description: "Payment providers and payouts",
    keywords: ["stripe", "billing", "payouts"],
  },
  {
    id: "settings-shipping",
    label: "Shipping & delivery",
    href: "/admin/settings/shipping",
    group: "Settings",
    icon: Truck,
    description: "Carriers, zones and rates",
    keywords: ["carrier", "delivery", "rates"],
  },
  {
    id: "settings-taxes",
    label: "Taxes & discounts",
    href: "/admin/settings/taxes",
    group: "Settings",
    icon: Tag,
    description: "Tax rules and discount codes",
    keywords: ["vat", "coupon", "promo"],
  },
  {
    id: "settings-team",
    label: "Team & permissions",
    href: "/admin/settings/team",
    group: "Settings",
    icon: ShieldCheck,
    description: "Staff access and roles",
    keywords: ["users", "roles", "access"],
  },
  {
    id: "settings-notifications",
    label: "Notifications",
    href: "/admin/settings/notifications",
    group: "Settings",
    icon: Bell,
    description: "Email and alert preferences",
    keywords: ["email", "alerts", "emails"],
  },
]

const GROUP_ORDER: CommandGroupName[] = ["Orders", "Products", "Customers", "Settings"]

const QUICK_LINKS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Customers", href: "/admin/customers", icon: Users },
]

const isMac =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform)

export default function AdminCommandMenuScreen() {
  const [open, setOpen] = useState(false)
  const [currentPath, setCurrentPath] = useState("/admin")

  // Global Cmd+K / Ctrl+K toggle
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const goTo = (entry: { label: string; href: string }) => {
    setOpen(false)
    setCurrentPath(entry.href)
    toast.success(`Opened ${entry.label}`, { description: entry.href })
    // In the app, replace this with your router's navigate(entry.href).
  }

  const currentEntry = COMMAND_ENTRIES.find((entry) => entry.href === currentPath)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Store className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-none">Fernhill Market</p>
            <p className="mt-1 text-xs text-muted-foreground">Admin</p>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={() => setOpen(true)}
          className="w-64 justify-between text-muted-foreground"
          aria-label="Open command menu"
        >
          <span className="flex items-center gap-2">
            <Search className="size-4" />
            Search or jump to…
          </span>
          <kbd className="pointer-events-none rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium">
            {isMac ? "⌘K" : "Ctrl K"}
          </kbd>
        </Button>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 p-6">
        <section className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {currentEntry?.label ?? "Dashboard"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {currentEntry?.description ?? "Overview of store activity and quick access to every area."}
          </p>
          <p className="pt-2 font-mono text-xs text-muted-foreground">{currentPath}</p>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon
            const isActive = currentPath === link.href
            return (
              <button
                key={link.href}
                type="button"
                onClick={() => goTo(link)}
                className={`flex items-center gap-3 rounded-lg border p-4 text-left transition-colors hover:bg-accent ${
                  isActive ? "border-primary bg-accent" : "bg-card"
                }`}
              >
                <Icon className="size-5 text-muted-foreground" />
                <span className="text-sm font-medium">{link.label}</span>
              </button>
            )
          })}
        </section>
      </main>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command menu"
        description="Jump to orders, products, customers and settings"
      >
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          {GROUP_ORDER.map((groupName, index) => {
            const entries = COMMAND_ENTRIES.filter((entry) => entry.group === groupName)
            if (entries.length === 0) return null
            return (
              <div key={groupName}>
                {index > 0 && <CommandSeparator />}
                <CommandGroup heading={groupName}>
                  {entries.map((entry) => {
                    const Icon = entry.icon
                    return (
                      <CommandItem
                        key={entry.id}
                        value={`${entry.label} ${entry.description} ${entry.keywords?.join(" ") ?? ""}`}
                        onSelect={() => goTo(entry)}
                      >
                        <Icon className="size-4 text-muted-foreground" />
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate">{entry.label}</span>
                          <span className="truncate text-xs text-muted-foreground">
                            {entry.description}
                          </span>
                        </div>
                        <CommandShortcut className="ml-auto flex items-center gap-1">
                          <CornerDownLeft className="size-3" />
                        </CommandShortcut>
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              </div>
            )
          })}
        </CommandList>
      </CommandDialog>

      <Toaster richColors position="bottom-right" />
    </div>
  )
}
