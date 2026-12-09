import { useEffect, useState, type ComponentType } from "react"
import { Package, Search, Settings, ShoppingCart, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"

type Icon = ComponentType<{ className?: string }>

type Target = {
  id: string
  label: string
  detail?: string
  href: string
  icon: Icon
  keywords: string[]
}

const PAGES: Target[] = [
  { id: "page-orders", label: "Orders", href: "/admin/orders", icon: ShoppingCart, keywords: ["sales", "fulfilment", "shipping"] },
  { id: "page-products", label: "Products", href: "/admin/products", icon: Package, keywords: ["catalog", "inventory", "sku", "stock"] },
  { id: "page-customers", label: "Customers", href: "/admin/customers", icon: Users, keywords: ["accounts", "buyers", "email"] },
  { id: "page-settings", label: "Settings", href: "/admin/settings", icon: Settings, keywords: ["store", "shipping", "taxes", "team"] },
]

const RECENT_ORDERS: Target[] = [
  { id: "order-1042", label: "Order #1042", detail: "Ana Ruiz", href: "/admin/orders/1042", icon: ShoppingCart, keywords: ["ana ruiz", "paid"] },
  { id: "order-1041", label: "Order #1041", detail: "Tomas Berg", href: "/admin/orders/1041", icon: ShoppingCart, keywords: ["tomas berg", "packed"] },
  { id: "order-1040", label: "Order #1040", detail: "Priya Nair", href: "/admin/orders/1040", icon: ShoppingCart, keywords: ["priya nair", "refunded"] },
]

const PRODUCTS: Target[] = [
  { id: "product-fh-014", label: "Oak Cutting Board", detail: "FH-014", href: "/admin/products/fh-014", icon: Package, keywords: ["wood", "kitchen"] },
  { id: "product-fh-027", label: "Linen Tea Towel Set", detail: "FH-027", href: "/admin/products/fh-027", icon: Package, keywords: ["textile", "kitchen"] },
  { id: "product-fh-031", label: "Stoneware Mug", detail: "FH-031", href: "/admin/products/fh-031", icon: Package, keywords: ["ceramic", "tableware"] },
]

const CUSTOMERS: Target[] = [
  { id: "customer-ana", label: "Ana Ruiz", detail: "ana.ruiz@example.com", href: "/admin/customers/ana-ruiz", icon: Users, keywords: ["customer", "order 1042"] },
  { id: "customer-tomas", label: "Tomas Berg", detail: "tomas.berg@example.com", href: "/admin/customers/tomas-berg", icon: Users, keywords: ["customer", "order 1041"] },
  { id: "customer-priya", label: "Priya Nair", detail: "priya.nair@example.com", href: "/admin/customers/priya-nair", icon: Users, keywords: ["customer", "order 1040"] },
]

export default function AdminCommandMenu() {
  const [open, setOpen] = useState(false)
  const isMac =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  const go = (href: string) => {
    setOpen(false)
    window.location.assign(href)
  }

  const renderItem = (target: Target) => {
    const Icon = target.icon
    return (
      <CommandItem
        key={target.id}
        value={[target.label, target.detail, ...target.keywords].filter(Boolean).join(" ")}
        onSelect={() => go(target.href)}
      >
        <Icon />
        <span className="truncate">{target.label}</span>
        {target.detail && (
          <span className="ml-auto truncate text-muted-foreground">{target.detail}</span>
        )}
      </CommandItem>
    )
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        aria-keyshortcuts="Meta+K Control+K"
      >
        <Search />
        <span className="text-muted-foreground">Jump to…</span>
        <kbd className="ml-2 rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen} title="Jump to">
        <CommandInput placeholder="Search orders, products, customers or settings…" />
        <CommandList>
          <CommandEmpty>
            No matches. Try an order number, a product SKU, a customer name or a settings topic.
          </CommandEmpty>

          <CommandGroup heading="Go to">
            {PAGES.map(renderItem)}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Recent orders">
            {RECENT_ORDERS.map(renderItem)}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Products">
            {PRODUCTS.map(renderItem)}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Customers">
            {CUSTOMERS.map(renderItem)}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
