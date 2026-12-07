import { useId, useState, type FormEvent } from "react"
import { CheckCircle2, CreditCard, Lock, ShieldAlert, ShoppingBag } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

const ORDER_ITEMS = [
  { id: "sourdough", name: "Stoneground sourdough loaf", quantity: 2, unitPrice: 6.5 },
  { id: "honey", name: "Wildflower honey, 340 g", quantity: 1, unitPrice: 8.9 },
  { id: "eggs", name: "Free-range eggs, dozen", quantity: 1, unitPrice: 4.75 },
  { id: "oat-milk", name: "Oat milk, 1 L", quantity: 3, unitPrice: 1.95 },
] as const

const SHIPPING_FEE = 3.5
const TAX_RATE = 0.08

const DECLINE = {
  code: "card_declined",
  reason: "Your bank declined this payment.",
  cardBrand: "Visa",
  cardLast4: "4242",
  suggestions: [
    "Check that the card number, expiry date and CVC were entered correctly.",
    "Contact your bank to confirm that online purchases are allowed on this card.",
    "Try a different card or another payment method.",
  ],
} as const

type PaymentStatus = "declined" | "processing" | "approved"

type CardForm = {
  name: string
  number: string
  expiry: string
  cvc: string
}

const EMPTY_FORM: CardForm = { name: "", number: "", expiry: "", cvc: "" }

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)
}

function validate(form: CardForm): Partial<Record<keyof CardForm, string>> {
  const errors: Partial<Record<keyof CardForm, string>> = {}
  if (!form.name.trim()) errors.name = "Enter the name shown on the card."
  if (form.number.replace(/\s/g, "").length < 13) errors.number = "Enter a valid card number."
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry.trim())) errors.expiry = "Use MM/YY format."
  if (!/^\d{3,4}$/.test(form.cvc.trim())) errors.cvc = "Enter a 3 or 4 digit security code."
  return errors
}

export default function CheckoutPaymentDeclined() {
  const [status, setStatus] = useState<PaymentStatus>("declined")
  const [form, setForm] = useState<CardForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof CardForm, string>>>({})

  const formId = useId()
  const nameId = `${formId}-name`
  const numberId = `${formId}-number`
  const expiryId = `${formId}-expiry`
  const cvcId = `${formId}-cvc`

  const subtotal = ORDER_ITEMS.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const tax = subtotal * TAX_RATE
  const total = subtotal + SHIPPING_FEE + tax

  function updateField(field: keyof CardForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setStatus("processing")
    window.setTimeout(() => {
      setStatus("approved")
      toast.success("Payment authorised", {
        description: `${formatMoney(total)} charged. A receipt is on its way.`,
      })
    }, 1500)
  }

  if (status === "approved") {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-4 py-10">
        <Card className="w-full text-center">
          <CardContent className="flex flex-col items-center gap-4 pt-8">
            <CheckCircle2 className="size-12 text-primary" aria-hidden="true" />
            <div className="space-y-1">
              <h1 className="text-xl font-semibold text-foreground">Order confirmed</h1>
              <p className="text-sm text-muted-foreground">
                Thanks for shopping at Fernhill Market. We will send your receipt by email.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <header className="mb-8 space-y-1">
        <p className="text-sm font-medium text-muted-foreground">Fernhill Market</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Checkout</h1>
        <p className="text-sm text-muted-foreground">Step 3 of 3: Payment</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <section aria-labelledby="payment-heading" className="space-y-6">
          {status === "declined" && (
            <Alert variant="destructive" role="alert">
              <ShieldAlert aria-hidden="true" />
              <AlertTitle>Payment declined</AlertTitle>
              <AlertDescription>
                <p>{DECLINE.reason} Your order has not been charged.</p>
                <p className="mt-1">
                  Card ending in {DECLINE.cardLast4} ({DECLINE.cardBrand}) · Code: {DECLINE.code}
                </p>
                <ul className="mt-3 list-disc space-y-1 pl-5">
                  {DECLINE.suggestions.map((suggestion) => (
                    <li key={suggestion}>{suggestion}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle id="payment-heading" className="flex items-center gap-2">
                <CreditCard className="size-5" aria-hidden="true" />
                Try another card
              </CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Lock className="size-3.5" aria-hidden="true" />
                Your card details are encrypted and sent directly to our payment provider.
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit} noValidate>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor={nameId}>Name on card</Label>
                  <Input
                    id={nameId}
                    name="name"
                    autoComplete="cc-name"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? `${nameId}-error` : undefined}
                    disabled={status === "processing"}
                  />
                  {errors.name && (
                    <p id={`${nameId}-error`} className="text-sm text-destructive">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor={numberId}>Card number</Label>
                  <Input
                    id={numberId}
                    name="number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    value={form.number}
                    onChange={(e) => updateField("number", e.target.value)}
                    aria-invalid={Boolean(errors.number)}
                    aria-describedby={errors.number ? `${numberId}-error` : undefined}
                    disabled={status === "processing"}
                  />
                  {errors.number && (
                    <p id={`${numberId}-error`} className="text-sm text-destructive">
                      {errors.number}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor={expiryId}>Expiry (MM/YY)</Label>
                  <Input
                    id={expiryId}
                    name="expiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={form.expiry}
                    onChange={(e) => updateField("expiry", e.target.value)}
                    aria-invalid={Boolean(errors.expiry)}
                    aria-describedby={errors.expiry ? `${expiryId}-error` : undefined}
                    disabled={status === "processing"}
                  />
                  {errors.expiry && (
                    <p id={`${expiryId}-error`} className="text-sm text-destructive">
                      {errors.expiry}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor={cvcId}>Security code</Label>
                  <Input
                    id={cvcId}
                    name="cvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="CVC"
                    value={form.cvc}
                    onChange={(e) => updateField("cvc", e.target.value)}
                    aria-invalid={Boolean(errors.cvc)}
                    aria-describedby={errors.cvc ? `${cvcId}-error` : undefined}
                    disabled={status === "processing"}
                  />
                  {errors.cvc && (
                    <p id={`${cvcId}-error`} className="text-sm text-destructive">
                      {errors.cvc}
                    </p>
                  )}
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                <Button type="button" variant="ghost" asChild>
                  <a href="#cart">Back to cart</a>
                </Button>
                <Button type="submit" size="lg" disabled={status === "processing"}>
                  {status === "processing" ? "Processing…" : `Pay ${formatMoney(total)}`}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>

        <aside aria-labelledby="summary-heading" className="lg:sticky lg:top-8 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle id="summary-heading" className="flex items-center gap-2">
                <ShoppingBag className="size-5" aria-hidden="true" />
                Order summary
              </CardTitle>
              <CardDescription>
                <Badge variant="secondary">{ORDER_ITEMS.length} items</Badge>
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {ORDER_ITEMS.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 text-sm">
                    <span className="text-foreground">
                      {item.name}
                      <span className="text-muted-foreground"> × {item.quantity}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-foreground">
                      {formatMoney(item.quantity * item.unitPrice)}
                    </span>
                  </li>
                ))}
              </ul>

              <Separator />

              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="tabular-nums text-foreground">{formatMoney(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd className="tabular-nums text-foreground">{formatMoney(SHIPPING_FEE)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tax (8%)</dt>
                  <dd className="tabular-nums text-foreground">{formatMoney(tax)}</dd>
                </div>
              </dl>

              <Separator />

              <div className="flex justify-between text-base font-semibold">
                <span className="text-foreground">Total</span>
                <span className="tabular-nums text-foreground">{formatMoney(total)}</span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </main>
  )
}
