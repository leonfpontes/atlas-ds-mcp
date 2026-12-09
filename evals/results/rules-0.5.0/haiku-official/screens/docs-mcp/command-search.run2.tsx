import { useEffect, useState } from "react"
import {
  ClipboardList,
  Package,
  Search,
  Settings,
  Users,
  CreditCard,
  Truck,
  UserCog,
  Store,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"

type CommandEntry = {
  id: string
  label: string
  description?: string
  href: string
  icon: LucideIcon
  keywords?: string[]
}

const ORDERS: CommandEntry[] = [
  {
    id: "order-1042",
    label: "Order #1042",
    description: "Ana Ruiz · 3 items · €86.40 · Packing",
    href: "/admin/orders/1042",
    icon: ClipboardList,
    keywords: ["ana ruiz", "packing", "paid"],
  },
  {
    id: "order-1041",
    label: "Order #1041",
    description: "Tomás Efrén · 1 item · €12.90 · Shipped",
    href: "/admin/orders/1041",
    icon: ClipboardList,
    keywords: ["tomas", "shipped"],
  },
  {
    id: "order-1039",
    label: "Order #1039",
    description: "Lena Okafor · 5 items · €142.00 · Refund requested",
    href: "/admin/orders/1039",
    icon: ClipboardList,
    keywords: ["lena", "refund"],
  },
]

const PRODUCTS: CommandEntry[] = [
  {
    id: "product-oat-milk",
    label: "Oat milk, 1 L",
    description: "SKU OM-1L · 48 in stock",
    href: "/admin/products/oat-milk-1l",
    icon: Package,
    keywords: ["dairy", "drinks"],
  },
  {
    id: "product-sourdough",
    label: "Sourdough loaf",
    description: "SKU BR-SRD · 12 in stock",
    href: "/admin/products/sourdough-loaf",
    icon: Package,
    keywords: ["bakery", "bread"],
  },
  {
    id: "product-chocolate",
    label: "Dark chocolate 70%",
    description: "SKU CH-70 · Out of stock",
    href: "/admin/products/dark-chocolate-70",
    icon: Package,
    keywords: ["sweets", "snacks"],
  },
]

const CUSTOMERS: CommandEntry[] = [
  {
    id: "customer-ana",
    label: "Ana Ruiz",
    description: "ana.ruiz@example.com · 14 orders",
    href: "/admin/customers/ana-ruiz",
    icon: Users,
    keywords: ["email", "vip"],
  },
  {
    id: "customer-tomas",
    label: "Tomás Efrén",
    description: "tomas.efren@example.com · 3 orders",
    href: "/admin/customers/tomas-efren",
    icon: Users,
    keywords: ["email"],
  },
  {
    id: "customer-lena",
    label: "Lena Okafor",
    description: "lena.okafor@example.com · 7 orders",
    href: "/admin/customers/lena-okafor",
    icon: Users,
    keywords: ["email"],
  },
]

const SETTINGS: CommandEntry[] = [
  {
    id: "settings-store",
    label: "Store profile",
    description: "Name, address, opening hours",
    href: "/admin/settings/store",
    icon: Store,
    keywords: ["name", "address", "hours"],
  },
  {
    id: "settings-shipping",
    label: "Shipping rules",
    description: "Zones, rates and delivery windows",
    href: "/admin/settings/shipping",
    icon: Truck,
    keywords: ["delivery", "zones", "rates"],
  },
  {
    id: "settings-payments",
    label: "Payments",
    description: "Payment providers and payouts",
    href: "/admin/settings/payments",
    icon: CreditCard,
    keywords: ["stripe", "payouts", "billing"],
  },
  {
    id: "settings-team",
    label: "Team and roles",
    description: "Staff accounts and permissions",
    href: "/admin/settings/team",
    icon: UserCog,
    keywords: ["staff", "permissions", "users"],
  },
]

const GROUPS: { heading: string; entries: CommandEntry[] }[] = [
  { heading: "Orders", entries: ORDERS },
  { heading: "Products", entries: PRODUCTS },
  { heading: "Customers", entries: CUSTOMERS },
  { heading: "Settings", entries: SETTINGS },
]

const isMac =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform)

export default function AdminCommandMenu() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((previous) => !previous)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const go = (href: string) => {
    setOpen(false)
    window.location.assign(href)
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label="Open command menu"
        className="w-full justify-between gap-2 sm:w-72"
      >
        <span className="flex items-center gap-2">
          <Search className="size-4" aria-hidden="true" />
          <span className="text-muted-foreground">Search or jump to…</span>
        </span>
        <CommandShortcut>{isMac ? "⌘K" : "Ctrl K"}</CommandShortcut>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command menu"
        showCloseButton={false}
      >
        <CommandInput placeholder="Search orders, products, customers, settings…" />
        <CommandList>
          <CommandEmpty>
            No matches. Try an order number, a product name, a customer email or a settings page.
          </CommandEmpty>

          {GROUPS.map((group, index) => (
            <div key={group.heading}>
              {index > 0 && <CommandSeparator />}
              <CommandGroup heading={group.heading}>
                {group.entries.map((entry) => {
                  const Icon = entry.icon
                  return (
                    <CommandItem
                      key={entry.id}
                      value={[entry.label, entry.description, ...(entry.keywords ?? [])]
                        .filter(Boolean)
                        .join(" ")}
                      onSelect={() => go(entry.href)}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate">{entry.label}</span>
                        {entry.description && (
                          <span className="truncate text-xs text-muted-foreground">
                            {entry.description}
                          </span>
                        )}
                      </span>
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </div>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  )
}
