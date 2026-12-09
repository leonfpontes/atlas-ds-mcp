import { useState, type FormEvent } from "react";
import { ArrowLeft, CreditCard, Lock, ShieldAlert, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type OrderItem = {
  id: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
};

type DeclinedAttempt = {
  brand: string;
  last4: string;
  declineCode: "insufficient_funds" | "card_expired" | "generic_decline";
};

type CardFormValues = {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
};

type CardFormErrors = Partial<Record<keyof CardFormValues, string>>;

const ORDER_ITEMS: OrderItem[] = [
  { id: "sku-1", name: "Heirloom tomatoes, 1 kg", quantity: 2, unitPriceCents: 645 },
  { id: "sku-2", name: "Sourdough loaf, country style", quantity: 1, unitPriceCents: 850 },
  { id: "sku-3", name: "Free-range eggs, dozen", quantity: 1, unitPriceCents: 495 },
  { id: "sku-4", name: "Wildflower honey, 500 g", quantity: 1, unitPriceCents: 1290 },
];

const SHIPPING_CENTS = 499;
const TAX_RATE = 0.08;

const DECLINED_ATTEMPT: DeclinedAttempt = {
  brand: "Visa",
  last4: "4242",
  declineCode: "insufficient_funds",
};

const DECLINE_COPY: Record<
  DeclinedAttempt["declineCode"],
  { title: string; detail: string }
> = {
  insufficient_funds: {
    title: "Your bank declined this payment",
    detail:
      "The card does not have enough available funds for this order. Try a different card, or check your balance with your bank.",
  },
  card_expired: {
    title: "This card has expired",
    detail: "Check the expiry date on your card or use a different card.",
  },
  generic_decline: {
    title: "Your bank declined this payment",
    detail:
      "Your bank did not give a reason. Try another card, or contact your bank for details.",
  },
};

const EMPTY_FORM: CardFormValues = { name: "", number: "", expiry: "", cvc: "" };

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatCents(cents: number) {
  return currency.format(cents / 100);
}

function passesLuhn(digits: string) {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

function validateCard(values: CardFormValues): CardFormErrors {
  const errors: CardFormErrors = {};
  const digits = values.number.replace(/\s+/g, "");

  if (values.name.trim().length < 2) {
    errors.name = "Enter the name exactly as it appears on the card.";
  }
  if (!/^\d{13,19}$/.test(digits) || !passesLuhn(digits)) {
    errors.number = "Enter a valid card number.";
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.expiry)) {
    errors.expiry = "Use MM/YY format.";
  }
  if (!/^\d{3,4}$/.test(values.cvc)) {
    errors.cvc = "Enter the 3 or 4 digit security code.";
  }
  return errors;
}

export default function CheckoutPaymentDeclined() {
  const [form, setForm] = useState<CardFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<CardFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [declined, setDeclined] = useState<DeclinedAttempt | null>(DECLINED_ATTEMPT);

  const subtotalCents = ORDER_ITEMS.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  );
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + SHIPPING_CENTS + taxCents;

  const copy = declined ? DECLINE_COPY[declined.declineCode] : null;

  function updateField(field: keyof CardFormValues, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateCard(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the highlighted card details.");
      return;
    }

    setIsSubmitting(true);
    // Replace with the real payment request for your payment provider.
    window.setTimeout(() => {
      setIsSubmitting(false);
      setDeclined(null);
      setForm(EMPTY_FORM);
      toast.success("Payment authorized. Your order is confirmed.");
    }, 1200);
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground md:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="text-lg">Fernhill Market</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Lock className="size-4" aria-hidden="true" />
            Secure checkout
          </div>
        </header>

        <div className="grid gap-8 md:grid-cols-[1fr_360px]">
          <section aria-labelledby="payment-heading" className="space-y-6">
            <div>
              <h1 id="payment-heading" className="text-2xl font-semibold tracking-tight">
                Payment
              </h1>
              <p className="text-sm text-muted-foreground">
                Step 2 of 3 · Your cart is held for 15 minutes.
              </p>
            </div>

            {declined && copy && (
              <Alert variant="destructive">
                <ShieldAlert />
                <AlertTitle>{copy.title}</AlertTitle>
                <AlertDescription>
                  <p>
                    {declined.brand} ending in {declined.last4} was not charged.
                  </p>
                  <p>{copy.detail}</p>
                </AlertDescription>
              </Alert>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="size-5" aria-hidden="true" />
                  {declined ? "Try another card" : "Add a card"}
                </CardTitle>
                <CardDescription>
                  Your card details are encrypted and sent directly to our payment provider.
                </CardDescription>
              </CardHeader>

              <form onSubmit={handleSubmit} noValidate>
                <CardContent className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="card-name">Name on card</Label>
                    <Input
                      id="card-name"
                      autoComplete="cc-name"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "card-name-error" : undefined}
                    />
                    {errors.name && (
                      <p id="card-name-error" className="text-sm text-destructive">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="card-number">Card number</Label>
                    <Input
                      id="card-number"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="1234 5678 9012 3456"
                      value={form.number}
                      onChange={(e) => updateField("number", e.target.value)}
                      aria-invalid={Boolean(errors.number)}
                      aria-describedby={errors.number ? "card-number-error" : undefined}
                    />
                    {errors.number && (
                      <p id="card-number-error" className="text-sm text-destructive">
                        {errors.number}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="card-expiry">Expiry</Label>
                      <Input
                        id="card-expiry"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="MM/YY"
                        value={form.expiry}
                        onChange={(e) => updateField("expiry", e.target.value)}
                        aria-invalid={Boolean(errors.expiry)}
                        aria-describedby={errors.expiry ? "card-expiry-error" : undefined}
                      />
                      {errors.expiry && (
                        <p id="card-expiry-error" className="text-sm text-destructive">
                          {errors.expiry}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="card-cvc">Security code</Label>
                      <Input
                        id="card-cvc"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="CVC"
                        value={form.cvc}
                        onChange={(e) => updateField("cvc", e.target.value)}
                        aria-invalid={Boolean(errors.cvc)}
                        aria-describedby={errors.cvc ? "card-cvc-error" : undefined}
                      />
                      {errors.cvc && (
                        <p id="card-cvc-error" className="text-sm text-destructive">
                          {errors.cvc}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <Button type="button" variant="ghost" className="gap-2">
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back to cart
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className="min-w-40">
                    {isSubmitting ? "Processing…" : `Pay ${formatCents(totalCents)}`}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </section>

          <aside aria-labelledby="summary-heading">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle id="summary-heading" className="flex items-center gap-2">
                  <ShoppingBag className="size-5" aria-hidden="true" />
                  Order summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {ORDER_ITEMS.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4 text-sm">
                      <span className="text-muted-foreground">
                        {item.name}
                        {item.quantity > 1 && (
                          <span className="ml-1">× {item.quantity}</span>
                        )}
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {formatCents(item.unitPriceCents * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <Separator />

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="tabular-nums">{formatCents(subtotalCents)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Delivery</dt>
                    <dd className="tabular-nums">{formatCents(SHIPPING_CENTS)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Tax</dt>
                    <dd className="tabular-nums">{formatCents(taxCents)}</dd>
                  </div>
                </dl>

                <Separator />

                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatCents(totalCents)}</span>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  );
}
