import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowRight, Clock, Leaf, Loader2, Mail, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const LINK_GROUPS = [
  {
    title: "Shop",
    links: [
      { label: "Fresh produce", href: "#" },
      { label: "Bakery", href: "#" },
      { label: "Dairy & eggs", href: "#" },
      { label: "Pantry staples", href: "#" },
      { label: "Weekly specials", href: "#" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Delivery & pickup", href: "#" },
      { label: "Returns & refunds", href: "#" },
      { label: "Order tracking", href: "#" },
      { label: "FAQ", href: "#" },
      { label: "Contact us", href: "#" },
    ],
  },
  {
    title: "Fernhill",
    links: [
      { label: "Our story", href: "#" },
      { label: "Local growers", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Gift cards", href: "#" },
    ],
  },
];

const STORE_INFO = {
  address: "214 Fernhill Road, Portland, OR 97211",
  phone: "(503) 555-0142",
  hours: "Open daily, 7am – 9pm",
};

const LEGAL_LINKS = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Accessibility", href: "#" },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function NewsletterSignup() {
  const inputId = useId();
  const errorId = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();

    if (!value) {
      setError("Enter your email address.");
      return;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setError("Enter a valid email, like name@example.com.");
      return;
    }

    setError(null);
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setSubmitting(false);
    setEmail("");
    toast.success("You're subscribed", {
      description: `Weekly deals will arrive at ${value}.`,
    });
  };

  return (
    <div className="w-full max-w-md">
      <h2 className="text-sm font-semibold text-foreground">Get the weekly market letter</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Seasonal picks, recipes and member deals. No spam, unsubscribe anytime.
      </p>
      <form onSubmit={handleSubmit} noValidate className="mt-3">
        <Label htmlFor={inputId} className="sr-only">
          Email address
        </Label>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Mail
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={inputId}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              disabled={submitting}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className="pl-9"
            />
          </div>
          <Button type="submit" disabled={submitting} className="shrink-0">
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Subscribing</span>
              </>
            ) : (
              <>
                <span>Subscribe</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
        <p
          id={errorId}
          role="alert"
          className="mt-2 min-h-5 text-sm text-destructive"
        >
          {error}
        </p>
      </form>
    </div>
  );
}

export default function StorefrontFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-muted/40 text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
          <div className="space-y-6">
            <a href="#" className="inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Leaf className="size-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold tracking-tight">Fernhill Market</span>
            </a>
            <NewsletterSignup />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {LINK_GROUPS.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="text-sm font-semibold">{group.title}</h2>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div>
              <h2 className="text-sm font-semibold">Visit us</h2>
              <address className="mt-3 space-y-2 text-sm not-italic text-muted-foreground">
                <p className="flex gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{STORE_INFO.address}</span>
                </p>
                <p className="flex gap-2">
                  <Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:${STORE_INFO.phone.replace(/[^\d]/g, "")}`}
                    className="rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {STORE_INFO.phone}
                  </a>
                </p>
                <p className="flex gap-2">
                  <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{STORE_INFO.hours}</span>
                </p>
              </address>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Fernhill Market. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
