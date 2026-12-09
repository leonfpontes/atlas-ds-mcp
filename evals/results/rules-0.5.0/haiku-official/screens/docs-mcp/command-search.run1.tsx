import { useEffect, useState } from "react"
import {
  ClipboardList,
  Package,
  Search,
  Settings,
  Store,
  Users,
  CreditCard,
  Truck,
  UserCog,
  type LucideIcon,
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
  keywords?: string[]
  icon?: LucideIcon
}

type Section = {
  heading: string
  icon: LucideIcon
  items: Destination[]
}

const SECTIONS: Section[] = [
  {
    heading: "Orders",
    icon: ClipboardList,
    items: [
      {
        id: "order-1042",
        label: "Order #1042 · Ana Ruiz",
        href: "/admin/orders/1042",
        keywords: ["order", "1042", "ana ruiz", "paid", "shipped"],
      },
      {
        id: "order-1041",
        label: "Order #1041 · Tomás Vidal",
        href: "/admin/orders/1041",
        keywords: ["order", "1041", "tomas vidal", "refund"],
      },
      {
        id: "order-1040",
        label: "Order #1040 · Lena Brandt",
        href: "/admin/orders/1040",
        keywords: ["order", "1040", "lena brandt", "pending"],
      },
      {
        id: "orders-all",
        label: "All orders",
        href: "/admin/orders",
        keywords: ["orders", "list", "fulfilment"],
      },
    ],
  },
  {
    heading: "Products",
    icon: Package,
    items: [
      {
        id: "product-oat-granola",
        label: "Oat & honey granola",
        href: "/admin/products/oat-honey-granola",
        keywords: ["product", "granola", "cereal", "sku-2201"],
      },
      {
        id: "product-cold-brew",
        label: "Cold brew concentrate",
        href: "/admin/products/cold-brew-concentrate",
        keywords: ["product", "coffee", "sku-1588"],
      },
      {
        id: "product-sourdough",
        label: "Sourdough loaf, country",
        href: "/admin/products/sourdough-country",
        keywords: ["product", "bread", "bakery", "sku-3307"],
      },
      {
        id: "products-all",
        label: "All products",
        href: "/admin/products",
        keywords: ["products", "catalog", "inventory", "stock"],
      },
    ],
  },
  {
    heading: "Customers",
    icon: Users,
    items: [
      {
        id: "customer-ana",
        label: "Ana Ruiz",
        href: "/admin/customers/ana-ruiz",
        keywords: ["customer", "ana", "ruiz", "ana.ruiz@example.com"],
      },
      {
        id: "customer-tomas",
        label: "Tomás Vidal",
        href: "/admin/customers/tomas-vidal",
        keywords: ["customer", "tomas", "vidal", "tomas.vidal@example.com"],
      },
      {
        id: "customers-all",
        label: "All customers",
        href: "/admin/customers",
        keywords: ["customers", "accounts", "people"],
      },
    ],
  },
  {
    heading: "Settings",
    icon: Settings,
    items: [
      {
        id: "settings-store",
        label: "Store profile",
        href: "/admin/settings/store",
        icon: Store,
        keywords: ["settings", "store", "name", "address", "hours"],
      },
      {
        id: "settings-payments",
        label: "Payments",
        href: "/admin/settings/payments",
        icon: CreditCard,
        keywords: ["settings", "payments", "stripe", "payouts", "tax"],
      },
      {
        id: "settings-shipping",
        label: "Shipping",
        href: "/admin/settings/shipping",
        icon: Truck,
        keywords: ["settings", "shipping", "delivery", "zones", "carrier"],
      },
      {
        id: "settings-team",
        label: "Team and permissions",
        href: "/admin/settings/team",
        icon: UserCog,
        keywords: ["settings", "team", "staff", "roles", "permissions"],
      },
    ],
  },
]

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform)
}

export default function AdminCommandMenu() {
  const [open, setOpen] = useState(false)
  const [isApple] = useState(isApplePlatform)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  function go(href: string) {
    setOpen(false)
    window.location.assign(href)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <Store className="size-5 text-primary" aria-hidden="true" />
          <span className="font-semibold">Fernhill Market admin</span>
        </div>

        <Button
          variant="outline"
          onClick={() => setOpen(true)}
          aria-label="Open command menu"
          className="min-w-64 justify-between text-muted-foreground"
        >
          <span className="flex items-center gap-2">
            <Search className="size-4" aria-hidden="true" />
            Search or jump to…
          </span>
          <CommandShortcut>{isApple ? "⌘K" : "Ctrl K"}</CommandShortcut>
        </Button>
      </header>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command menu"
      >
        <CommandInput placeholder="Search orders, products, customers, settings…" />
        <CommandList>
          <CommandEmpty>
            No matches. Try an order number, a product name, a customer’s email or a settings page such as “shipping”.
          </CommandEmpty>

          {SECTIONS.map((section, index) => {
            const SectionIcon = section.icon
            return (
              <div key={section.heading}>
                {index > 0 && <CommandSeparator />}
                <CommandGroup
                  heading={
                    <span className="flex items-center gap-2">
                      <SectionIcon className="size-3.5" aria-hidden="true" />
                      {section.heading}
                    </span>
                  }
                >
                  {section.items.map((item) => {
                    const ItemIcon = item.icon ?? SectionIcon
                    return (
                      <CommandItem
                        key={item.id}
                        value={`${item.label} ${item.keywords?.join(" ") ?? ""}`}
                        onSelect={() => go(item.href)}
                      >
                        <ItemIcon className="text-muted-foreground" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                        <CommandShortcut className="text-muted-foreground">
                          {item.href}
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
    </div>
  )
}
