import { useEffect, useState, type ReactNode } from "react"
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
import { Button } from "@/components/ui/button"
import { Package, Receipt, Search, Settings, Users } from "lucide-react"
import { toast } from "sonner"

type Destination = {
  id: string
  label: string
  href: string
  keywords: string
}

const SECTIONS: Destination[] = [
  { id: "orders", label: "Orders", href: "/admin/orders", keywords: "sales purchases fulfilment" },
  { id: "products", label: "Products", href: "/admin/products", keywords: "catalog inventory items stock" },
  { id: "customers", label: "Customers", href: "/admin/customers", keywords: "buyers people accounts" },
  { id: "settings", label: "Settings", href: "/admin/settings", keywords: "store preferences shipping taxes" },
]

const SETTINGS_PAGES: Destination[] = [
  { id: "settings-store", label: "Store details", href: "/admin/settings/store", keywords: "name address currency" },
  { id: "settings-shipping", label: "Shipping zones", href: "/admin/settings/shipping", keywords: "delivery rates carriers" },
  { id: "settings-taxes", label: "Tax rules", href: "/admin/settings/taxes", keywords: "vat sales tax rates" },
  { id: "settings-team", label: "Team and permissions", href: "/admin/settings/team", keywords: "staff roles users invite" },
]

const RECENT_ORDERS: Destination[] = [
  { id: "order-1042", label: "#1042 · Ana Ruiz", href: "/admin/orders/1042", keywords: "paid shipped 84.50" },
  { id: "order-1041", label: "#1041 · Tomas Berg", href: "/admin/orders/1041", keywords: "pending 32.00" },
  { id: "order-1040", label: "#1040 · Priya Nair", href: "/admin/orders/1040", keywords: "refunded 129.00" },
]

const PRODUCTS: Destination[] = [
  { id: "product-ceramic-mug", label: "Ceramic mug, speckled", href: "/admin/products/ceramic-mug", keywords: "homeware sku mg-014" },
  { id: "product-linen-tote", label: "Linen tote bag", href: "/admin/products/linen-tote", keywords: "bags sku tb-220" },
  { id: "product-oak-board", label: "Oak serving board", href: "/admin/products/oak-board", keywords: "kitchen sku ob-031" },
]

const CUSTOMERS: Destination[] = [
  { id: "customer-ana", label: "Ana Ruiz", href: "/admin/customers/ana-ruiz", keywords: "ana.ruiz@example.com lisbon" },
  { id: "customer-tomas", label: "Tomas Berg", href: "/admin/customers/tomas-berg", keywords: "tomas.berg@example.com oslo" },
  { id: "customer-priya", label: "Priya Nair", href: "/admin/customers/priya-nair", keywords: "priya.nair@example.com leeds" },
]

export default function CommandSearch() {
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

  function go(destination: Destination) {
    setOpen(false)
    toast.success(`Opening ${destination.label}`)
    window.location.assign(destination.href)
  }

  function renderItem(destination: Destination, icon: ReactNode) {
    return (
      <CommandItem
        key={destination.id}
        value={`${destination.label} ${destination.keywords}`}
        onSelect={() => go(destination)}
      >
        {icon}
        <span>{destination.label}</span>
      </CommandItem>
    )
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} aria-label="Open command menu">
        <Search />
        <span>Search admin</span>
        <CommandShortcut>⌘K</CommandShortcut>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen} title="Command menu">
        <CommandInput placeholder="Jump to orders, products, customers or settings…" />
        <CommandList>
          <CommandEmpty>No matches. Try an order number, a product name or a customer email.</CommandEmpty>

          <CommandGroup heading="Go to">
            {SECTIONS.map((section) =>
              renderItem(
                section,
                section.id === "orders" ? (
                  <Receipt />
                ) : section.id === "products" ? (
                  <Package />
                ) : section.id === "customers" ? (
                  <Users />
                ) : (
                  <Settings />
                ),
              ),
            )}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Recent orders">
            {RECENT_ORDERS.map((order) => renderItem(order, <Receipt />))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Products">
            {PRODUCTS.map((product) => renderItem(product, <Package />))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Customers">
            {CUSTOMERS.map((customer) => renderItem(customer, <Users />))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Settings pages">
            {SETTINGS_PAGES.map((page) => renderItem(page, <Settings />))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
