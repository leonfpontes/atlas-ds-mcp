import { Fragment, useEffect, useState } from "react"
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
import { ClipboardList, Package, Settings, Users, Search } from "lucide-react"
import { toast } from "sonner"

type SearchKind = "order" | "product" | "customer" | "setting"

type SearchItem = {
  id: string
  kind: SearchKind
  title: string
  subtitle: string
  href: string
  keywords: string
}

const ORDERS: SearchItem[] = [
  {
    id: "order-1042",
    kind: "order",
    title: "Order #1042",
    subtitle: "Ana Ruiz · Paid · 3 items",
    href: "/admin/orders/1042",
    keywords: "order 1042 ana ruiz paid",
  },
  {
    id: "order-1041",
    kind: "order",
    title: "Order #1041",
    subtitle: "Tomas Berg · Shipped · 1 item",
    href: "/admin/orders/1041",
    keywords: "order 1041 tomas berg shipped",
  },
  {
    id: "order-1040",
    kind: "order",
    title: "Order #1040",
    subtitle: "Priya Nair · Refund pending · 2 items",
    href: "/admin/orders/1040",
    keywords: "order 1040 priya nair refund pending",
  },
]

const PRODUCTS: SearchItem[] = [
  {
    id: "product-ceramic-mug",
    kind: "product",
    title: "Ceramic Mug, Fern Green",
    subtitle: "SKU FM-MUG-014 · 42 in stock",
    href: "/admin/products/fm-mug-014",
    keywords: "product mug ceramic fern green sku fm-mug-014",
  },
  {
    id: "product-linen-tote",
    kind: "product",
    title: "Linen Tote Bag",
    subtitle: "SKU FM-TOTE-003 · 0 in stock",
    href: "/admin/products/fm-tote-003",
    keywords: "product tote bag linen sku fm-tote-003",
  },
  {
    id: "product-honey-jar",
    kind: "product",
    title: "Wildflower Honey, 350 g",
    subtitle: "SKU FM-HNY-350 · 118 in stock",
    href: "/admin/products/fm-hny-350",
    keywords: "product honey wildflower jar sku fm-hny-350",
  },
]

const CUSTOMERS: SearchItem[] = [
  {
    id: "customer-ana-ruiz",
    kind: "customer",
    title: "Ana Ruiz",
    subtitle: "ana.ruiz@example.com · 7 orders",
    href: "/admin/customers/ana-ruiz",
    keywords: "customer ana ruiz email",
  },
  {
    id: "customer-tomas-berg",
    kind: "customer",
    title: "Tomas Berg",
    subtitle: "tomas.berg@example.com · 2 orders",
    href: "/admin/customers/tomas-berg",
    keywords: "customer tomas berg email",
  },
  {
    id: "customer-priya-nair",
    kind: "customer",
    title: "Priya Nair",
    subtitle: "priya.nair@example.com · 4 orders",
    href: "/admin/customers/priya-nair",
    keywords: "customer priya nair email",
  },
]

const SETTINGS: SearchItem[] = [
  {
    id: "setting-store-profile",
    kind: "setting",
    title: "Store profile",
    subtitle: "Name, address, contact details",
    href: "/admin/settings/profile",
    keywords: "settings store profile name address contact",
  },
  {
    id: "setting-shipping",
    kind: "setting",
    title: "Shipping rates",
    subtitle: "Zones, carriers, delivery windows",
    href: "/admin/settings/shipping",
    keywords: "settings shipping rates zones carriers delivery",
  },
  {
    id: "setting-taxes",
    kind: "setting",
    title: "Taxes",
    subtitle: "Tax rates and tax-exempt customers",
    href: "/admin/settings/taxes",
    keywords: "settings taxes tax vat exempt",
  },
  {
    id: "setting-team",
    kind: "setting",
    title: "Team and permissions",
    subtitle: "Staff accounts and roles",
    href: "/admin/settings/team",
    keywords: "settings team staff permissions roles users",
  },
]

const GROUPS: { kind: SearchKind; heading: string; items: SearchItem[] }[] = [
  { kind: "order", heading: "Orders", items: ORDERS },
  { kind: "product", heading: "Products", items: PRODUCTS },
  { kind: "customer", heading: "Customers", items: CUSTOMERS },
  { kind: "setting", heading: "Settings", items: SETTINGS },
]

const KIND_ICON: Record<SearchKind, typeof Package> = {
  order: ClipboardList,
  product: Package,
  customer: Users,
  setting: Settings,
}

const KIND_LABEL: Record<SearchKind, string> = {
  order: "Order",
  product: "Product",
  customer: "Customer",
  setting: "Setting",
}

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

  function handleSelect(item: SearchItem) {
    setOpen(false)
    toast.success(`Opening ${item.title}`)
    window.location.assign(item.href)
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Go to">
      <CommandInput placeholder="Search orders, products, customers, settings…" />
      <CommandList>
        <CommandEmpty>
          <div className="flex flex-col items-center gap-1 py-6 text-center">
            <Search className="size-5 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm text-foreground">No results found.</p>
            <p className="text-sm text-muted-foreground">
              Try an order number, a product SKU, a customer name or a settings page.
            </p>
          </div>
        </CommandEmpty>

        {GROUPS.map((group, index) => (
          <Fragment key={group.kind}>
            {index > 0 && <CommandSeparator />}
            <CommandGroup heading={group.heading}>
              {group.items.map((item) => {
                const Icon = KIND_ICON[item.kind]
                return (
                  <CommandItem
                    key={item.id}
                    value={`${item.title} ${item.subtitle} ${item.keywords}`}
                    onSelect={() => handleSelect(item)}
                  >
                    <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm text-foreground">{item.title}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {item.subtitle}
                      </span>
                    </div>
                    <CommandShortcut>{KIND_LABEL[item.kind]}</CommandShortcut>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </Fragment>
        ))}
      </CommandList>
    </CommandDialog>
  )
}
