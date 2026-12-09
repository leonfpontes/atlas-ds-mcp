import { useState, type FormEvent } from "react"
import { Leaf, Mail, Instagram, Facebook, Youtube, ArrowRight } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

const SHOP_LINKS = [
  { label: "Fresh Produce", href: "#" },
  { label: "Bakery", href: "#" },
  { label: "Dairy & Eggs", href: "#" },
  { label: "Pantry Staples", href: "#" },
  { label: "Seasonal Specials", href: "#" },
]

const HELP_LINKS = [
  { label: "Delivery Areas", href: "#" },
  { label: "Store Hours", href: "#" },
  { label: "Returns & Refunds", href: "#" },
  { label: "Contact Us", href: "#" },
  { label: "FAQs", href: "#" },
]

const COMPANY_LINKS = [
  { label: "About Fernhill", href: "#" },
  { label: "Sustainability", href: "#" },
  { label: "Careers", href: "#" },
  { label: "Press", href: "#" },
]

const SOCIAL_LINKS = [
  { label: "Instagram", href: "#", icon: Instagram },
  { label: "Facebook", href: "#", icon: Facebook },
  { label: "YouTube", href: "#", icon: Youtube },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StorefrontFooter() {
  const [email, setEmail] = useState("")
  const [isSubscribing, setIsSubscribing] = useState(false)

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = email.trim()

    if (!EMAIL_PATTERN.test(trimmed)) {
      toast.error("Please enter a valid email address.")
      return
    }

    setIsSubscribing(true)
    // Placeholder for the real subscribe request.
    setTimeout(() => {
      setIsSubscribing(false)
      setEmail("")
      toast.success("You're subscribed. Watch your inbox for weekly picks.")
    }, 600)
  }

  return (
    <footer className="border-t bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xs space-y-4">
            <div className="flex items-center gap-2">
              <Leaf className="size-6 text-primary" aria-hidden="true" />
              <span className="text-lg font-semibold">Fernhill Market</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Local growers, fresh bakes and everyday essentials, delivered to your door.
            </p>
            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3"
          >
            <FooterColumn title="Shop" links={SHOP_LINKS} />
            <FooterColumn title="Help" links={HELP_LINKS} />
            <FooterColumn title="Company" links={COMPANY_LINKS} />
          </nav>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="text-sm font-medium">Get weekly picks in your inbox</h2>
            <p className="text-sm text-muted-foreground">
              Seasonal recipes and new arrivals. Unsubscribe anytime.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            noValidate
            className="flex w-full items-center gap-2 sm:w-auto"
          >
            <label htmlFor="footer-newsletter-email" className="sr-only">
              Email address
            </label>
            <div className="relative w-full sm:w-72">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="footer-newsletter-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubscribing}
                className="pl-9"
              />
            </div>
            <Button type="submit" disabled={isSubscribing} className="shrink-0">
              {isSubscribing ? "Subscribing..." : "Subscribe"}
              {!isSubscribing && <ArrowRight className="size-4" aria-hidden="true" />}
            </Button>
          </form>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Fernhill Market. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground">Privacy Policy</a>
            <a href="#" className="hover:text-foreground">Terms of Service</a>
            <a href="#" className="hover:text-foreground">Cookie Settings</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

type FooterLink = { label: string; href: string }

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="space-y-2">
        {links.map((link) => (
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
  )
}
