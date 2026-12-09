import { useEffect, useState } from "react"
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
import { Button } from "@/components/ui/button"
import { ClipboardList, Package, Search, Settings, Users } from "lucide-react"

const ORDERS = [
  { id: "1042", customer: "Ana Ruiz", total: "$84.00", status: "Paid" },
  { id: "1041", customer: "Tom Okafor", total: "$23.50", status: "Shipped" },
  { id: "1039", customer: "Mei Lin", total: "$141.00", status: "Refunded" },
  { id: "1038", customer: "Sam Ferreira", total: "$56.25", status: "Pending" },
]

const PRODUCTS = [
  { id: "p-101", name: "Oak Cutting Board", stock: "24 in stock" },
  { id: "p-114", name: "Linen Tea Towel Set", stock: "3 in stock" },
  { id: "p-127", name: "Stoneware Mug, Ash", stock: "0 in stock" },
]

const CUSTOMERS = [
  { id: "c-301", name: "Ana Ruiz", email: "ana@example.com" },
  { id: "c-288", name: "Tom Okafor", email: "tom@example.com" },
  { id: "c-265", name: "Mei Lin", email: "mei@example.com" },
]

const SETTINGS_PAGES = [
  { id: "store-profile", name: "Store profile", detail: "Name, address, contact" },
  { id: "shipping", name: "Shipping rates", detail: "Zones and carriers" },
  { id: "taxes", name: "Taxes", detail: "Rates and tax regions" },
  { id: "team", name: "Team and permissions", detail: "Staff accounts and roles" },
]

type Destination = { key: string; label: string; href: string }

export default function CommandSearch() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  function go(destination: Destination) {
    setOpen(false)
    window.location.assign(destination.href)
  }

  return (
    <div className="flex items-center justify-between gap-4 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-foreground">Fernhill Market admin</h1>
        <p className="text-sm text-muted-foreground">Jump to any order, product, customer or setting.</p>
      </div>

      <Button variant="outline" onClick={() => setOpen(true)} aria-keyshortcuts="Meta+K">
        <Search />
        Search admin
        <CommandShortcut>⌘K</CommandShortcut>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen} title="Command menu" showCloseButton={false}>
        <CommandInput placeholder="Search orders, products, customers, settings…" />
        <CommandList>
          <CommandEmpty>No matches. Try an order number, a product name, a customer email or a settings page.</CommandEmpty>

          <CommandGroup heading="Orders">
            {ORDERS.map((order) => {
              const destination: Destination = {
                key: `order-${order.id}`,
                label: `Order #${order.id}`,
                href: `/admin/orders/${order.id}`,
              }
              return (
                <CommandItem
                  key={destination.key}
                  value={`order ${order.id} ${order.customer} ${order.status}`}
                  onSelect={() => go(destination)}
                >
                  <ClipboardList />
                  <span>{destination.label}</span>
                  <span className="ml-auto text-muted-foreground">
                    {order.customer} · {order.total} · {order.status}
                  </span>
                </CommandItem>
              )
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Products">
            {PRODUCTS.map((product) => {
              const destination: Destination = {
                key: `product-${product.id}`,
                label: product.name,
                href: `/admin/products/${product.id}`,
              }
              return (
                <CommandItem
                  key={destination.key}
                  value={`product ${product.name} ${product.id}`}
                  onSelect={() => go(destination)}
                >
                  <Package />
                  <span>{destination.label}</span>
                  <span className="ml-auto text-muted-foreground">{product.stock}</span>
                </CommandItem>
              )
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Customers">
            {CUSTOMERS.map((customer) => {
              const destination: Destination = {
                key: `customer-${customer.id}`,
                label: customer.name,
                href: `/admin/customers/${customer.id}`,
              }
              return (
                <CommandItem
                  key={destination.key}
                  value={`customer ${customer.name} ${customer.email}`}
                  onSelect={() => go(destination)}
                >
                  <Users />
                  <span>{destination.label}</span>
                  <span className="ml-auto text-muted-foreground">{customer.email}</span>
                </CommandItem>
              )
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Settings">
            {SETTINGS_PAGES.map((page) => {
              const destination: Destination = {
                key: `settings-${page.id}`,
                label: page.name,
                href: `/admin/settings/${page.id}`,
              }
              return (
                <CommandItem
                  key={destination.key}
                  value={`settings ${page.name} ${page.detail}`}
                  onSelect={() => go(destination)}
                >
                  <Settings />
                  <span>{destination.label}</span>
                  <span className="ml-auto text-muted-foreground">{page.detail}</span>
                </CommandItem>
              )
            })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  )
}
