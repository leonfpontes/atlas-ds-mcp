import { useState, type FormEvent } from "react"
import { Mail } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const SHOP_LINKS = [
  { label: "Produce", href: "#produce" },
  { label: "Bakery", href: "#bakery" },
  { label: "Pantry", href: "#pantry" },
  { label: "Delivery", href: "#delivery" },
]

const HELP_LINKS = [
  { label: "Contact us", href: "#contact" },
  { label: "Shipping times", href: "#shipping" },
  { label: "Returns", href: "#returns" },
  { label: "Store hours", href: "#hours" },
]

const COMPANY_LINKS = [
  { label: "About Fernhill", href: "#about" },
  { label: "Local growers", href: "#growers" },
  { label: "Careers", href: "#careers" },
  { label: "Privacy policy", href: "#privacy" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StorefrontFooter() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = email.trim()

    if (!EMAIL_PATTERN.test(value)) {
      setError("Enter an email address like name@example.com.")
      return
    }

    setError(null)
    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      setEmail("")
      toast.success("You're subscribed to the Fernhill newsletter.")
    }, 600)
  }

  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-lg font-semibold">Fernhill Market</span>
            <p className="text-sm text-muted-foreground">
              Fresh produce and pantry goods from growers within 100 km.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex w-full flex-col gap-2 lg:max-w-md"
          >
            <label
              htmlFor="footer-newsletter-email"
              className="text-sm font-medium text-foreground"
            >
              Get the weekly market news
            </label>
            <div className="flex items-start gap-2">
              <div className="relative min-w-0 flex-1">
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
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (error) setError(null)
                  }}
                  aria-invalid={error !== null}
                  aria-describedby={
                    error ? "footer-newsletter-error" : "footer-newsletter-hint"
                  }
                  className="pl-9"
                />
              </div>
              <Button type="submit" disabled={submitting} className="shrink-0">
                {submitting ? "Subscribing..." : "Subscribe"}
              </Button>
            </div>
            {error ? (
              <p id="footer-newsletter-error" className="text-sm text-destructive">
                {error}
              </p>
            ) : (
              <p id="footer-newsletter-hint" className="text-sm text-muted-foreground">
                One email a week. Unsubscribe at any time.
              </p>
            )}
          </form>
        </div>

        <div className="grid grid-cols-1 gap-8 border-t border-border pt-8 sm:grid-cols-3">
          <nav aria-label="Shop">
            <h2 className="mb-3 text-sm font-semibold">Shop</h2>
            <ul className="flex flex-col gap-2 text-sm">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground hover:underline"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Help">
            <h2 className="mb-3 text-sm font-semibold">Help</h2>
            <ul className="flex flex-col gap-2 text-sm">
              {HELP_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground hover:underline"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company">
            <h2 className="mb-3 text-sm font-semibold">Company</h2>
            <ul className="flex flex-col gap-2 text-sm">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground hover:underline"
                  >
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
