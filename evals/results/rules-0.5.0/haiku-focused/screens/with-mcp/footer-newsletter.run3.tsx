import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"

const SHOP_LINKS = [
  { label: "Fresh produce", href: "#produce" },
  { label: "Bakery", href: "#bakery" },
  { label: "Pantry", href: "#pantry" },
  { label: "Household", href: "#household" },
]

const HELP_LINKS = [
  { label: "Delivery times", href: "#delivery" },
  { label: "Returns", href: "#returns" },
  { label: "Store locations", href: "#stores" },
  { label: "Contact us", href: "#contact" },
]

const LEGAL_LINKS = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
  { label: "Accessibility", href: "#accessibility" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SiteFooter() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Enter an email address like name@example.com.")
      return
    }
    setError(null)
    toast.success("You're subscribed to the Fernhill newsletter")
    setEmail("")
  }

  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[1fr_auto]">
        <div className="grid gap-8 sm:grid-cols-3">
          <nav aria-label="Shop">
            <h2 className="text-sm font-semibold">Shop</h2>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-foreground hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Help">
            <h2 className="text-sm font-semibold">Help</h2>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
              {HELP_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-foreground hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="text-sm font-semibold">Fernhill Market</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Local growers, daily bakes and everyday essentials, delivered to your door.
            </p>
          </div>
        </div>

        <div className="max-w-md md:w-96">
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="footer-newsletter-email" className="text-sm font-semibold">
              Newsletter
            </label>
            <p id="footer-newsletter-hint" className="mt-1 text-sm text-muted-foreground">
              Weekly offers and seasonal recipes.
            </p>
            <div className="mt-3 flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <Input
                  id="footer-newsletter-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (error) setError(null)
                  }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "footer-newsletter-error" : "footer-newsletter-hint"}
                />
              </div>
              <Button type="submit">Subscribe</Button>
            </div>
            {error && (
              <p id="footer-newsletter-error" role="alert" className="mt-2 text-sm text-destructive">
                {error}
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Fernhill Market. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="hover:text-foreground hover:underline">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Toaster />
    </footer>
  )
}
