import { useState, type FormEvent } from "react"
import { Leaf, Mail } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const SHOP_LINKS = [
  { label: "Fresh produce", href: "#" },
  { label: "Bakery", href: "#" },
  { label: "Pantry staples", href: "#" },
  { label: "Gift cards", href: "#" },
]

const HELP_LINKS = [
  { label: "Delivery times", href: "#" },
  { label: "Returns", href: "#" },
  { label: "Contact us", href: "#" },
  { label: "Store locations", href: "#" },
]

const COMPANY_LINKS = [
  { label: "About Fernhill", href: "#" },
  { label: "Sustainability", href: "#" },
  { label: "Careers", href: "#" },
  { label: "Privacy policy", href: "#" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function FernhillMarketFooter() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = email.trim()
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError("Enter an email address such as name@example.com.")
      return
    }
    setError(null)
    setEmail("")
    toast.success("You're subscribed to the Fernhill Market newsletter.")
  }

  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-[1fr_auto] lg:items-start">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold">Shop</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-foreground hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <h2 className="text-sm font-semibold">Help</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {HELP_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-foreground hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <h2 className="text-sm font-semibold">Company</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-foreground hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center gap-2 self-start text-sm font-semibold">
            <Leaf className="size-5 text-primary" aria-hidden="true" />
            <span>Fernhill Market</span>
          </div>
        </div>

        <div className="w-full max-w-md space-y-2 lg:w-96">
          <form onSubmit={handleSubmit} noValidate className="space-y-2">
            <label htmlFor="newsletter-email" className="block text-sm font-semibold">
              Newsletter
            </label>
            <p id="newsletter-hint" className="text-sm text-muted-foreground">
              Weekly seasonal produce notes and offers. Unsubscribe any time.
            </p>
            <div className="flex items-start gap-2">
              <div className="relative flex-1">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (error) setError(null)
                  }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "newsletter-error" : "newsletter-hint"}
                  className="pl-9"
                />
              </div>
              <Button type="submit">Subscribe</Button>
            </div>
            {error ? (
              <p id="newsletter-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </form>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Fernhill Market. All rights reserved.</p>
          <p>Prices include VAT. Hours and availability vary by store.</p>
        </div>
      </div>
    </footer>
  )
}
