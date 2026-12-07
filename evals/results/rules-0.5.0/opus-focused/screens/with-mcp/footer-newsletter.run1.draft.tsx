import { useState, type FormEvent } from "react"
import { Leaf } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Toaster } from "@/components/ui/sonner"

const FOOTER_LINKS = [
  {
    heading: "Shop",
    links: [
      { label: "Fresh produce", href: "#produce" },
      { label: "Bakery", href: "#bakery" },
      { label: "Pantry", href: "#pantry" },
      { label: "Gift boxes", href: "#gifts" },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Delivery areas", href: "#delivery" },
      { label: "Returns", href: "#returns" },
      { label: "Contact us", href: "#contact" },
    ],
  },
  {
    heading: "About",
    links: [
      { label: "Our growers", href: "#growers" },
      { label: "Careers", href: "#careers" },
      { label: "Press", href: "#press" },
    ],
  },
]

const LEGAL_LINKS = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StorefrontFooter() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = email.trim()
    if (!EMAIL_PATTERN.test(value)) {
      setError("Enter an email address like name@example.com.")
      return
    }
    setError(null)
    setEmail("")
    toast.success(`Subscribed ${value} to the Fernhill newsletter`)
  }

  return (
    <footer className="border-t border-border bg-muted text-foreground">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="flex flex-col gap-4">
            <a href="#home" className="flex items-center gap-2 text-lg font-semibold">
              <Leaf className="size-5 text-primary" aria-hidden="true" />
              Fernhill Market
            </a>
            <p className="text-sm text-muted-foreground">
              Seasonal produce and local pantry goods, delivered from our farms to your door.
            </p>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
              <label htmlFor="newsletter-email" className="text-sm font-medium">
                Get the weekly harvest newsletter
              </label>
              <div className="flex items-center gap-2">
                <Input
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError(null)
                  }}
                  aria-invalid={error ? true : false}
                  aria-describedby={error ? "newsletter-email-error" : undefined}
                  className="min-w-0 flex-1 bg-background"
                />
                <Button type="submit" className="shrink-0">
                  Subscribe
                </Button>
              </div>
              {error && (
                <p id="newsletter-email-error" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </form>
          </div>

          {FOOTER_LINKS.map((group) => (
            <nav key={group.heading} aria-label={group.heading} className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold">{group.heading}</h2>
              <ul className="flex flex-col gap-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground hover:underline"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2025 Fernhill Market. All rights reserved.</p>
          <ul className="flex gap-4">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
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
