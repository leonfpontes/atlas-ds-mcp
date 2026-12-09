import { useId, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type FooterLink = {
  label: string
  href: string
}

type FooterColumn = {
  title: string
  links: FooterLink[]
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Shop",
    links: [
      { label: "Fresh produce", href: "#" },
      { label: "Bakery", href: "#" },
      { label: "Dairy and eggs", href: "#" },
      { label: "Pantry staples", href: "#" },
      { label: "Gift cards", href: "#" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Delivery times", href: "#" },
      { label: "Returns", href: "#" },
      { label: "Contact us", href: "#" },
      { label: "Accessibility", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Fernhill", href: "#" },
      { label: "Local farmers", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Press", href: "#" },
    ],
  },
]

const LEGAL_LINKS: FooterLink[] = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Cookies", href: "#" },
]

const STORE_NAME = "Fernhill Market"
const CURRENT_YEAR = 2025
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Page() {
  const emailId = useId()
  const errorId = useId()

  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = email.trim()

    if (!EMAIL_PATTERN.test(trimmed)) {
      setError("Enter an email address, such as name@example.com.")
      return
    }

    setError(null)
    setEmail("")
    toast.success("You're subscribed to the Fernhill newsletter")
  }

  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-start">
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3"
          >
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h2 className="text-sm font-medium text-foreground">
                  {column.title}
                </h2>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="w-full md:w-80">
            <form onSubmit={handleSubmit} noValidate>
              <label
                htmlFor={emailId}
                className="text-sm font-medium text-foreground"
              >
                Newsletter: weekly market news
              </label>
              <div className="mt-2 flex items-center gap-2">
                <Input
                  id={emailId}
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (error) setError(null)
                  }}
                  aria-invalid={error !== null}
                  aria-describedby={error ? errorId : undefined}
                  className="min-w-0 flex-1"
                />
                <Button type="submit" className="shrink-0">
                  Subscribe
                </Button>
              </div>
              {error && (
                <p id={errorId} className="mt-2 text-sm text-destructive">
                  {error}
                </p>
              )}
              <p className="mt-2 text-sm text-muted-foreground">
                One email a week. Unsubscribe at any time.
              </p>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {CURRENT_YEAR} {STORE_NAME}. All rights reserved.
          </p>
          <ul className="flex items-center gap-6">
            {LEGAL_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
