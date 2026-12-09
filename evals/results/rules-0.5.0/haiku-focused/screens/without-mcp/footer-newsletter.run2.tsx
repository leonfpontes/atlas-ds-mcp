import { useState, type FormEvent } from "react";
import { Leaf, Mail, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SHOP_LINKS = [
  { label: "Fresh Produce", href: "#produce" },
  { label: "Bakery", href: "#bakery" },
  { label: "Dairy & Eggs", href: "#dairy" },
  { label: "Pantry Staples", href: "#pantry" },
  { label: "Gift Cards", href: "#gift-cards" },
];

const HELP_LINKS = [
  { label: "Contact Us", href: "#contact" },
  { label: "Delivery Areas", href: "#delivery" },
  { label: "Returns & Refunds", href: "#returns" },
  { label: "FAQs", href: "#faq" },
  { label: "Track an Order", href: "#track" },
];

const COMPANY_LINKS = [
  { label: "About Fernhill", href: "#about" },
  { label: "Local Farmers", href: "#farmers" },
  { label: "Careers", href: "#careers" },
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms of Service", href: "#terms" },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Footer() {
  const [email, setEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);
  const currentYear = new Date().getFullYear();

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_PATTERN.test(trimmed)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubscribing(true);
    // Simulated request; replace with the real subscription call.
    window.setTimeout(() => {
      setIsSubscribing(false);
      setEmail("");
      toast.success("You're subscribed. Watch your inbox for weekly picks.");
    }, 600);
  };

  return (
    <footer className="border-t bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <a href="#" className="flex items-center gap-2 font-semibold">
              <Leaf className="size-5 text-primary" aria-hidden="true" />
              <span className="text-lg">Fernhill Market</span>
            </a>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Seasonal produce and everyday groceries from farms within 100 miles of our doors.
            </p>
          </div>

          <nav
            aria-label="Shop"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-3"
          >
            <FooterLinkGroup title="Shop" links={SHOP_LINKS} />
            <FooterLinkGroup title="Help" links={HELP_LINKS} />
            <FooterLinkGroup title="Company" links={COMPANY_LINKS} />
          </nav>

          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold">Get weekly picks</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Seasonal recipes and new arrivals, once a week.
            </p>
            <form
              onSubmit={handleSubscribe}
              noValidate
              className="mt-3 flex items-center gap-2"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <div className="relative min-w-0 flex-1">
                <Mail
                  className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="footer-newsletter-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={isSubscribing}
                  className="h-9 pl-8"
                />
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={isSubscribing}
                className="h-9 shrink-0"
              >
                {isSubscribing ? "Subscribing…" : "Subscribe"}
                {!isSubscribing && <ArrowRight className="size-4" aria-hidden="true" />}
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} Fernhill Market. All rights reserved.</p>
          <p>Grown locally. Delivered with care.</p>
        </div>
      </div>
    </footer>
  );
}

type FooterLink = { label: string; href: string };

function FooterLinkGroup({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-3 space-y-2">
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
  );
}
