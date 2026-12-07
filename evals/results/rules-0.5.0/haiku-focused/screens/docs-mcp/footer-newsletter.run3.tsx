import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const SHOP_LINKS = [
  { label: "New arrivals", href: "#" },
  { label: "Fresh produce", href: "#" },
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
  { label: "Careers", href: "#" },
  { label: "Sustainability", href: "#" },
  { label: "Press", href: "#" },
]

const LEGAL_LINKS = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Cookies", href: "#" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StorefrontFooter() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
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
      toast.success("You're subscribed", {
        description: `Weekly market news will reach ${value}.`,
      })
    }, 400)
  }

  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <FooterColumn title="Shop" links={SHOP_LINKS} />
            <FooterColumn title="Help" links={HELP_LINKS} />
            <FooterColumn title="Company" links={COMPANY_LINKS} />
            <div>
              <p className="text-sm font-medium">Fernhill Market</p>
              <p className="mt-3 text-sm text-muted-foreground">
                Local growers and neighbourhood producers, delivered weekly.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubscribe}
            noValidate
            aria-describedby={error ? "footer-newsletter-error" : "footer-newsletter-hint"}
            className="w-full md:w-auto"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="footer-newsletter-email"
                className="text-sm font-medium"
              >
                Email address
              </label>
              <div className="flex flex-nowrap items-start gap-2">
                <div className="w-full md:w-72">
                  <Input
                    id="footer-newsletter-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (error) setError(null)
                    }}
                    aria-invalid={error ? true : undefined}
                    className="h-10"
                  />
                </div>
                <Button type="submit" disabled={submitting} className="h-10 shrink-0">
                  {submitting ? "Subscribing…" : "Subscribe"}
                </Button>
              </div>
              {error ? (
                <p id="footer-newsletter-error" className="text-sm text-destructive">
                  {error}
                </p>
              ) : (
                <p id="footer-newsletter-hint" className="text-sm text-muted-foreground">
                  One market letter a week. Unsubscribe anytime.
                </p>
              )}
            </div>
          </form>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Fernhill Market. All rights reserved.</p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 rounded-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  links,
}: {
  title: string
  links: { label: string; href: string }[]
}) {
  return (
    <div>
      <p className="text-sm font-medium">{title}</p>
      <ul className="mt-3 flex flex-col gap-2">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              className="text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 rounded-sm"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
