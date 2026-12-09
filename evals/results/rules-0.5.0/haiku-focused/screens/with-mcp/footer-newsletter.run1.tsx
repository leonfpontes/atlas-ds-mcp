import { useState, type FormEvent } from "react"
import { Mail } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const SHOP_LINKS = [
  { label: "Store hours", href: "#hours" },
  { label: "Find a store", href: "#stores" },
  { label: "Delivery", href: "#delivery" },
  { label: "Returns", href: "#returns" },
]

const HELP_LINKS = [
  { label: "Contact us", href: "#contact" },
  { label: "Gift cards", href: "#gift-cards" },
  { label: "Accessibility", href: "#accessibility" },
  { label: "Privacy policy", href: "#privacy" },
]

export default function StorefrontFooter() {
  const [email, setEmail] = useState("")

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      toast.error("Enter an email address to subscribe.")
      return
    }
    toast.success("You're subscribed to the Fernhill Market newsletter.")
    setEmail("")
  }

  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-3">
            <p className="text-base font-semibold">Fernhill Market</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Local produce, pantry staples and fresh bread from farms within 80 km of our stores.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            noValidate
            className="flex w-full flex-col gap-2 md:w-auto md:min-w-96"
          >
            <label htmlFor="footer-newsletter-email" className="text-sm font-medium">
              Get weekly deals by email
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="footer-newsletter-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="pl-9"
                />
              </div>
              <Button type="submit" className="shrink-0">
                Subscribe
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              One email a week. Unsubscribe any time.
            </p>
          </form>
        </div>

        <div className="grid gap-8 border-t border-border pt-8 sm:grid-cols-2">
          <nav aria-label="Shop" className="flex flex-col gap-3">
            <p className="text-sm font-semibold">Shop</p>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-foreground hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Help" className="flex flex-col gap-3">
            <p className="text-sm font-semibold">Help</p>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {HELP_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-foreground hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="border-t border-border pt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Fernhill Market. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
