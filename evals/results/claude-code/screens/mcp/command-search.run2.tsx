import { Fragment, useEffect, useState } from "react"
import type { LucideIcon } from "lucide-react"
import { Copy, Package, Search, Settings, ShoppingCart, Users } from "lucide-react"
import { toast } from "sonner"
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

type CommandTarget = {
  id: string
  label: string
  hint: string
  href: string
  icon: LucideIcon
}

type CommandSection = {
  heading: string
  items: CommandTarget[]
}

const PAGES: CommandTarget[] = [
  { id: "page-orders", label: "Orders", hint: "Go to orders", href: "/admin/orders", icon: ShoppingCart },
  { id: "page-products", label: "Products", hint: "Go to products", href: "/admin/products", icon: Package },
  { id: "page-customers", label: "Customers", hint: "Go to customers", href: "/admin/customers", icon: Users },
  { id: "page-settings", label: "Settings", hint: "Go to settings", href: "/admin/settings", icon: Settings },
]

const ORDERS: CommandTarget[] = [
  { id: "order-1042", label: "#1042 · Ana Ruiz", hint: "Paid · $84.00", href: "/admin/orders/1042", icon: ShoppingCart },
  { id: "order-1043", label: "#1043 · Marco Vidal", hint: "Unfulfilled · $212.50", href: "/admin/orders/1043", icon: ShoppingCart },
  { id: "order-1044", label: "#1044 · Priya Nair", hint: "Refunded · $39.00", href: "/admin/orders/1044", icon: ShoppingCart },
]

const PRODUCTS: CommandTarget[] = [
  { id: "product-throw", label: "Fernhill Wool Throw", hint: "Textiles · 14 in stock", href: "/admin/products/fernhill-wool-throw", icon: Package },
  { id: "product-mug", label: "Stoneware Mug", hint: "Kitchen · 52 in stock", href: "/admin/products/stoneware-mug", icon: Package },
  { id: "product-board", label: "Oak Serving Board", hint: "Kitchen · 0 in stock", href: "/admin/products/oak-serving-board", icon: Package },
]

const CUSTOMERS: CommandTarget[] = [
  { id: "customer-ana", label: "Ana Ruiz", hint: "6 orders · ana@example.com", href: "/admin/customers/ana-ruiz", icon: Users },
  { id: "customer-marco", label: "Marco Vidal", hint: "2 orders · marco@example.com", href: "/admin/customers/marco-vidal", icon: Users },
]

const SETTINGS: CommandTarget[] = [
  { id: "settings-store", label: "Store profile", hint: "Name, address, currency", href: "/admin/settings/store", icon: Settings },
  { id: "settings-shipping", label: "Shipping rates", hint: "Zones and carriers", href: "/admin/settings/shipping", icon: Settings },
  { id: "settings-team", label: "Team members", hint: "Roles and access", href: "/admin/settings/team", icon: Users },
]

const SECTIONS: CommandSection[] = [
  { heading: "Pages", items: PAGES },
  { heading: "Orders", items: ORDERS },
  { heading: "Products", items: PRODUCTS },
  { heading: "Customers", items: CUSTOMERS },
  { heading: "Settings", items: SETTINGS },
]

export default function CommandSearch() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((previous) => !previous)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  function jumpTo(href: string) {
    setOpen(false)
    window.location.assign(href)
  }

  function copyAdminLink() {
    setOpen(false)
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => toast.success("Link copied"))
      .catch(() => toast.error("Could not copy the link"))
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-2 p-4">
      <Button
        variant="outline"
        className="w-full justify-start text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <Search className="size-4" aria-hidden="true" />
        Search or jump to…
        <CommandShortcut>⌘K</CommandShortcut>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search orders, products, customers, settings…" />
        <CommandList>
          <CommandEmpty>No matches. Try an order number, a product or a customer name.</CommandEmpty>

          {SECTIONS.map((section, index) => (
            <Fragment key={section.heading}>
              {index > 0 && <CommandSeparator />}
              <CommandGroup heading={section.heading}>
                {section.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <CommandItem
                      key={item.id}
                      value={`${item.label} ${item.hint}`}
                      onSelect={() => jumpTo(item.href)}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                      <span className="ml-auto truncate text-xs text-muted-foreground">{item.hint}</span>
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </Fragment>
          ))}

          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem value="copy admin link" onSelect={copyAdminLink}>
              <Copy className="size-4" aria-hidden="true" />
              <span>Copy link to this page</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  )
}
