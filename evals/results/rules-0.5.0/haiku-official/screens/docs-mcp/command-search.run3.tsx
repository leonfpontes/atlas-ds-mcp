import { useEffect, useState } from "react"
import {
  CornerDownLeft,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"

type Target = {
  id: string
  label: string
  href: string
  hint?: string
}

const ORDERS: Target[] = [
  { id: "ord-1042", label: "#1042 · Ana Ruiz", href: "/orders/1042", hint: "Paid · 3 items" },
  { id: "ord-1041", label: "#1041 · Tomas Berg", href: "/orders/1041", hint: "Shipped · 1 item" },
  { id: "ord-1040", label: "#1040 · Lena Kowalski", href: "/orders/1040", hint: "Refund pending" },
  { id: "ord-1039", label: "#1039 · Misaki Tanaka", href: "/orders/1039", hint: "Packing" },
]

const PRODUCTS: Target[] = [
  { id: "prd-ceramic-mug", label: "Ceramic mug, sage", href: "/products/ceramic-mug-sage", hint: "24 in stock" },
  { id: "prd-linen-tote", label: "Linen tote bag", href: "/products/linen-tote", hint: "6 in stock" },
  { id: "prd-oak-board", label: "Oak serving board", href: "/products/oak-serving-board", hint: "Out of stock" },
]

const CUSTOMERS: Target[] = [
  { id: "cus-ana", label: "Ana Ruiz", href: "/customers/ana-ruiz", hint: "ana.ruiz@example.com" },
  { id: "cus-tomas", label: "Tomas Berg", href: "/customers/tomas-berg", hint: "tomas.berg@example.com" },
  { id: "cus-lena", label: "Lena Kowalski", href: "/customers/lena-kowalski", hint: "lena.k@example.com" },
]

const SETTINGS: Target[] = [
  { id: "set-store", label: "Store profile", href: "/settings/store" },
  { id: "set-shipping", label: "Shipping and delivery", href: "/settings/shipping" },
  { id: "set-taxes", label: "Taxes and currency", href: "/settings/taxes" },
  { id: "set-team", label: "Team and permissions", href: "/settings/team" },
]

const GROUPS: { heading: string; icon: typeof ShoppingCart; items: Target[]; keyword: string }[] = [
  { heading: "Orders", icon: ShoppingCart, items: ORDERS, keyword: "order" },
  { heading: "Products", icon: Package, items: PRODUCTS, keyword: "product" },
  { heading: "Customers", icon: Users, items: CUSTOMERS, keyword: "customer" },
  { heading: "Settings", icon: Settings, items: SETTINGS, keyword: "setting" },
]

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform)
}

export default function AdminScreen() {
  const [open, setOpen] = useState(false)
  const [isMac, setIsMac] = useState(false)

  // Global Cmd+K / Ctrl+K toggle, active on every admin page.
  useEffect(() => {
    setIsMac(isApplePlatform())

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const go = (href: string) => {
    setOpen(false)
    window.location.assign(href)
  }

  const shortcutLabel = isMac ? "⌘K" : "Ctrl K"

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between gap-4 border-b bg-background px-6 py-4">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Fernhill Market</span>
          <span className="text-sm text-muted-foreground">Admin</span>
        </div>

        <Button
          variant="outline"
          onClick={() => setOpen(true)}
          aria-label="Open command menu"
          className="w-full max-w-xs justify-between gap-2 text-muted-foreground"
        >
          <span className="flex items-center gap-2">
            <Search aria-hidden="true" />
            Search or jump to…
          </span>
          <CommandShortcut>{shortcutLabel}</CommandShortcut>
        </Button>
      </header>

      <main className="px-6 py-8">
        <p className="text-sm text-muted-foreground">
          Press {shortcutLabel} anywhere in the admin to jump to orders, products, customers or settings.
        </p>
      </main>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command menu"
      >
        <CommandInput placeholder="Jump to orders, products, customers…" />
        <CommandList>
          <CommandEmpty>
            No matches. Try an order number, a product name, a customer or a settings section.
          </CommandEmpty>

          {GROUPS.map((group, index) => {
            const Icon = group.icon
            return (
              <div key={group.heading}>
                {index > 0 && <CommandSeparator />}
                <CommandGroup heading={group.heading}>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item.id}
                      value={`${group.keyword} ${item.label} ${item.hint ?? ""}`}
                      onSelect={() => go(item.href)}
                    >
                      <Icon aria-hidden="true" className="text-muted-foreground" />
                      <span className="flex flex-col">
                        <span>{item.label}</span>
                        {item.hint && (
                          <span className="text-xs text-muted-foreground">{item.hint}</span>
                        )}
                      </span>
                      <CommandShortcut>
                        <CornerDownLeft aria-hidden="true" />
                      </CommandShortcut>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </div>
            )
          })}
        </CommandList>
      </CommandDialog>
    </div>
  )
}
