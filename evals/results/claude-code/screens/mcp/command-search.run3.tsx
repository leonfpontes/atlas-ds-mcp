import { Fragment, useEffect, useState } from "react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Package, Settings, ShoppingCart, Users, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

type SearchItem = {
  id: string
  label: string
  detail: string
  href: string
}

type SearchGroup = {
  heading: string
  icon: LucideIcon
  items: SearchItem[]
}

const ORDERS: SearchItem[] = [
  { id: "order-1042", label: "#1042", detail: "Ana Ruiz · 3 items · Shipped", href: "/admin/orders/1042" },
  { id: "order-1041", label: "#1041", detail: "Tomas Berg · 1 item · Paid", href: "/admin/orders/1041" },
  { id: "order-1039", label: "#1039", detail: "Priya Nair · 5 items · Refund requested", href: "/admin/orders/1039" },
]

const PRODUCTS: SearchItem[] = [
  { id: "product-fern-tea", label: "Fern Tea Tin", detail: "Dry goods · 48 in stock", href: "/admin/products/fern-tea-tin" },
  { id: "product-oak-board", label: "Oak Serving Board", detail: "Kitchen · 12 in stock", href: "/admin/products/oak-serving-board" },
  { id: "product-wool-throw", label: "Wool Throw, Moss", detail: "Home · 0 in stock", href: "/admin/products/wool-throw-moss" },
]

const CUSTOMERS: SearchItem[] = [
  { id: "customer-ana", label: "Ana Ruiz", detail: "ana.ruiz@example.com · 7 orders", href: "/admin/customers/ana-ruiz" },
  { id: "customer-tomas", label: "Tomas Berg", detail: "tomas.berg@example.com · 2 orders", href: "/admin/customers/tomas-berg" },
  { id: "customer-priya", label: "Priya Nair", detail: "priya.nair@example.com · 11 orders", href: "/admin/customers/priya-nair" },
]

const SETTINGS: SearchItem[] = [
  { id: "settings-store", label: "Store profile", detail: "Name, address, currency", href: "/admin/settings/store" },
  { id: "settings-shipping", label: "Shipping", detail: "Zones, rates, carriers", href: "/admin/settings/shipping" },
  { id: "settings-payments", label: "Payments", detail: "Providers, payouts, taxes", href: "/admin/settings/payments" },
  { id: "settings-team", label: "Team", detail: "Staff accounts and roles", href: "/admin/settings/team" },
]

const GROUPS: SearchGroup[] = [
  { heading: "Orders", icon: ShoppingCart, items: ORDERS },
  { heading: "Products", icon: Package, items: PRODUCTS },
  { heading: "Customers", icon: Users, items: CUSTOMERS },
  { heading: "Settings", icon: Settings, items: SETTINGS },
]

export default function CommandSearch() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  function jumpTo(item: SearchItem) {
    setOpen(false)
    // Client-side navigation: update the URL and notify the app's router,
    // which listens for popstate, without a full page reload.
    window.history.pushState({}, "", item.href)
    window.dispatchEvent(new PopStateEvent("popstate"))
    toast.success(`Opened ${item.label}`)
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Command menu">
      <CommandInput placeholder="Search orders, products, customers, settings…" />
      <CommandList>
        <CommandEmpty>
          No results. Try an order number, a product name, a customer's name or a settings page.
        </CommandEmpty>
        {GROUPS.map((group, index) => {
          const Icon = group.icon
          return (
            <Fragment key={group.heading}>
              {index > 0 && <CommandSeparator />}
              <CommandGroup heading={group.heading}>
                {group.items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={`${group.heading} ${item.label} ${item.detail}`}
                    onSelect={() => jumpTo(item)}
                  >
                    <Icon />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate">{item.label}</span>
                      <span className="truncate text-xs text-muted-foreground">{item.detail}</span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </Fragment>
          )
        })}
      </CommandList>
    </CommandDialog>
  )
}
