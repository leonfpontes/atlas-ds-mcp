import { useState, type FormEvent } from "react";
import { Facebook, Instagram, Leaf } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SHOP_LINKS = [
  { label: "New arrivals", href: "/new" },
  { label: "Produce", href: "/produce" },
  { label: "Bakery", href: "/bakery" },
  { label: "Pantry", href: "/pantry" },
  { label: "Gift cards", href: "/gift-cards" },
];

const SUPPORT_LINKS = [
  { label: "Delivery times", href: "/delivery" },
  { label: "Returns", href: "/returns" },
  { label: "Contact us", href: "/contact" },
  { label: "FAQs", href: "/faq" },
];

const COMPANY_LINKS = [
  { label: "About Fernhill", href: "/about" },
  { label: "Our farms", href: "/farms" },
  { label: "Careers", href: "/careers" },
  { label: "Press", href: "/press" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com/fernhillmarket", icon: Instagram },
  { label: "Facebook", href: "https://facebook.com/fernhillmarket", icon: Facebook },
];

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Accessibility", href: "/accessibility" },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function StorefrontFooter() {
  const [email, setEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_PATTERN.test(trimmed)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubscribing(true);
    // Placeholder for the real subscription request.
    setTimeout(() => {
      setIsSubscribing(false);
      setEmail("");
      toast.success("You're subscribed. Welcome to Fernhill!");
    }, 600);
  };

  return (
    <footer className="border-t bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="flex items-center gap-2">
              <Leaf className="size-5 text-primary" aria-hidden="true" />
              <span className="text-lg font-semibold">Fernhill Market</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Seasonal produce and pantry staples from farms within a day's drive.
            </p>

            <div className="mt-6">
              <h2 className="text-sm font-medium">Get fresh news in your inbox</h2>
              <form
                onSubmit={handleSubscribe}
                noValidate
                className="mt-3 flex w-full max-w-sm flex-nowrap items-center gap-2"
              >
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <Input
                  id="footer-newsletter-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={isSubscribing}
                  className="min-w-0 flex-1"
                />
                <Button
                  type="submit"
                  disabled={isSubscribing}
                  className="shrink-0"
                >
                  {isSubscribing ? "Subscribing..." : "Subscribe"}
                </Button>
              </form>
              <p className="mt-2 text-xs text-muted-foreground">
                One email a week. Unsubscribe anytime.
              </p>
            </div>
          </div>

          <nav
            aria-label="Shop"
            className="md:col-span-2 md:col-start-6"
          >
            <h3 className="text-sm font-medium">Shop</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-foreground">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Support" className="md:col-span-2">
            <h3 className="text-sm font-medium">Support</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-foreground">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="md:col-span-2">
            <h3 className="text-sm font-medium">Company</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-foreground">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col-reverse gap-4 border-t pt-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Fernhill Market. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-6">
            <ul className="flex flex-wrap items-center gap-4">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-foreground">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            <ul className="flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <li key={social.href}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="inline-flex size-8 items-center justify-center rounded-md hover:bg-muted hover:text-foreground"
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
