import { useEffect, useState } from "react"
import type { LucideIcon } from "lucide-react"
import {
  Bell,
  ClipboardList,
  CreditCard,
  Package,
  Percent,
  Search,
  Store,
  Truck,
  UserRound,
  Users,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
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

type Section = "orders" | "products" | "customers" | "settings"

interface SearchEntry {
  id: string
  section: Section
  label: string
  detail?: string
  status?: string
  icon: LucideIcon
}

const SECTIONS: { section: Section; heading: string }[] = [
  { section: "orders", heading: "Orders" },
  { section: "products", heading: "Products" },
  { section: "customers", heading: "Customers" },
  { section: "settings", heading: "Settings" },
]

const ORDERS: SearchEntry[] = [
  {
    id: "order-1042",
    section: "orders",
    label: "#1042 · Ana Ruiz",
    detail: "3 items · $86.40",
    status: "Paid",
    icon: ClipboardList,
  },
  {
    id: "order-1041",
    section: "orders",
    label: "#1041 · Tomas Berg",
    detail: "1 item · $24.00",
    status: "Shipped",
    icon: ClipboardList,
  },
  {
    id: "order-1040",
    section: "orders",
    label: "#1040 · Priya Nair",
    detail: "5 items · $142.15",
    status: "Pending",
    icon: ClipboardList,
  },
  {
    id: "order-1039",
    section: "orders",
    label: "#1039 · Lena Fischer",
    detail: "2 items · $58.90",
    status: "Refunded",
    icon: ClipboardList,
  },
]

const PRODUCTS: SearchEntry[] = [
  {
    id: "product-ceramic-mug",
    section: "products",
    label: "Ceramic pour-over mug",
    detail: "SKU FH-210 · 48 in stock",
    icon: Package,
  },
  {
    id: "product-linen-tote",
    section: "products",
    label: "Linen market tote",
    detail: "SKU FH-144 · 12 in stock",
    icon: Package,
  },
  {
    id: "product-wild-honey",
    section: "products",
    label: "Wild meadow honey 350 g",
    detail: "SKU FH-082 · 0 in stock",
    icon: Package,
  },
  {
    id: "product-oak-board",
    section: "products",
    label: "Oak serving board",
    detail: "SKU FH-317 · 7 in stock",
    icon: Package,
  },
]

const CUSTOMERS: SearchEntry[] = [
  {
    id: "customer-ana-ruiz",
    section: "customers",
    label: "Ana Ruiz",
    detail: "ana.ruiz@example.com · 6 orders",
    icon: UserRound,
  },
  {
    id: "customer-tomas-berg",
    section: "customers",
    label: "Tomas Berg",
    detail: "tomas.berg@example.com · 2 orders",
    icon: UserRound,
  },
  {
    id: "customer-priya-nair",
    section: "customers",
    label: "Priya Nair",
    detail: "priya.nair@example.com · 11 orders",
    icon: UserRound,
  },
  {
    id: "customer-lena-fischer",
    section: "customers",
    label: "Lena Fischer",
    detail: "lena.fischer@example.com · 1 order",
    icon: UserRound,
  },
]

const SETTINGS: SearchEntry[] = [
  { id: "settings-general", section: "settings", label: "General", detail: "Store name, address, hours", icon: Store },
  { id: "settings-payments", section: "settings", label: "Payments", detail: "Payment providers and payouts", icon: CreditCard },
  { id: "settings-shipping", section: "settings", label: "Shipping", detail: "Zones and delivery rates", icon: Truck },
  { id: "settings-taxes", section: "settings", label: "Taxes", detail: "Tax rates and rules", icon: Percent },
  { id: "settings-team", section: "settings", label: "Team and roles", detail: "Staff access and permissions", icon: Users },
  { id: "settings-notifications", section: "settings", label: "Notifications", detail: "Email alerts for orders and stock", icon: Bell },
]

const ENTRIES: SearchEntry[] = [...ORDERS, ...PRODUCTS, ...CUSTOMERS, ...SETTINGS]

const IS_MAC =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent)
const SHORTCUT_LABEL = IS_MAC ? "⌘K" : "Ctrl K"

export default function CommandSearch() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  function handleSelect(entry: SearchEntry) {
    setOpen(false)
    toast(`Opening ${entry.label}`)
  }

  return (
    <div className="flex items-center justify-between gap-4 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-foreground">Admin</h1>
        <p className="text-sm text-muted-foreground">
          Jump to any order, product, customer or setting.
        </p>
      </div>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Search />
        Open command menu
        <CommandShortcut>{SHORTCUT_LABEL}</CommandShortcut>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen} title="Command menu">
        <CommandInput placeholder="Search orders, products, customers, settings…" />
        <CommandList>
          <CommandEmpty>
            No matches. Try an order number, a product SKU, a customer email or a settings name.
          </CommandEmpty>
          {SECTIONS.map(({ section, heading }, index) => {
            const entries = ENTRIES.filter((entry) => entry.section === section)
            return [
              index > 0 && <CommandSeparator key={`${section}-separator`} />,
              <CommandGroup key={section} heading={heading}>
                {entries.map((entry) => {
                  const Icon = entry.icon
                  return (
                    <CommandItem
                      key={entry.id}
                      value={`${entry.label} ${entry.detail ?? ""} ${entry.id}`}
                      onSelect={() => handleSelect(entry)}
                    >
                      <Icon />
                      <span className="flex-1 truncate">{entry.label}</span>
                      {entry.detail && (
                        <span className="truncate text-muted-foreground">{entry.detail}</span>
                      )}
                      {entry.status && <Badge variant="outline">{entry.status}</Badge>}
                    </CommandItem>
                  )
                })}
              </CommandGroup>,
            ]
          })}
        </CommandList>
      </CommandDialog>
    </div>
  )
}
