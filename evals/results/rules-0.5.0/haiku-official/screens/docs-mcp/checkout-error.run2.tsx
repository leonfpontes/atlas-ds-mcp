import { useState, type FormEvent } from "react"
import { CircleAlert, Lock, ShoppingBag } from "lucide-react"

import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

type OrderItem = {
  id: string
  name: string
  detail: string
  quantity: number
  unitCents: number
}

const ORDER_ITEMS: OrderItem[] = [
  { id: "sourdough", name: "Sourdough loaf", detail: "Rye and seed, 800 g", quantity: 2, unitCents: 650 },
  { id: "honey", name: "Wild honey", detail: "Clover, 350 g", quantity: 1, unitCents: 980 },
  { id: "oat-milk", name: "Oat milk", detail: "Unsweetened, 1 L", quantity: 3, unitCents: 240 },
  { id: "cheddar", name: "Aged cheddar", detail: "Vintage, 250 g", quantity: 1, unitCents: 690 },
]

const SHIPPING_CENTS = 490
const TAX_CENTS = 280
const CARDHOLDER_NAME = "Alex Rivera"

type CardForm = {
  name: string
  number: string
  expiry: string
  cvc: string
}

type CardFormErrors = Partial<Record<keyof CardForm, string>>

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function formatCents(cents: number) {
  return currency.format(cents / 100)
}

function validateCard(form: CardForm): CardFormErrors {
  const errors: CardFormErrors = {}
  const digits = form.number.replace(/\s/g, "")

  if (!form.name.trim()) {
    errors.name = "Enter the name as it appears on the card."
  }
  if (!/^\d{13,19}$/.test(digits)) {
    errors.number = "Enter the 13 to 19 digits on the front of the card."
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry)) {
    errors.expiry = "Enter the expiry date as MM/YY."
  }
  if (!/^\d{3,4}$/.test(form.cvc)) {
    errors.cvc = "Enter the 3 or 4 digit security code."
  }

  return errors
}

export default function CheckoutPaymentDeclined() {
  const [form, setForm] = useState<CardForm>({
    name: CARDHOLDER_NAME,
    number: "",
    expiry: "",
    cvc: "",
  })
  const [errors, setErrors] = useState<CardFormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const itemCount = ORDER_ITEMS.reduce((sum, item) => sum + item.quantity, 0)
  const subtotalCents = ORDER_ITEMS.reduce(
    (sum, item) => sum + item.unitCents * item.quantity,
    0,
  )
  const totalCents = subtotalCents + SHIPPING_CENTS + TAX_CENTS

  function updateField(field: keyof CardForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateCard(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setSubmitting(true)
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <p className="text-sm text-muted-foreground">Checkout, step 2 of 3</p>
      <h1 className="mt-1 text-2xl font-semibold text-foreground">Payment</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="payment-heading" className="flex flex-col gap-6">
          <h2 id="payment-heading" className="sr-only">
            Payment details
          </h2>

          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Your bank declined this card</AlertTitle>
            <AlertDescription>
              <p>
                The payment of {formatCents(totalCents)} did not go through, and you have not been
                charged. Try another card below.
              </p>
              <p className="mt-2">
                Check that the card number, expiry date and security code match your card. If it
                keeps failing, contact your bank or use a different card.
              </p>
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit} noValidate>
            <Card>
              <CardHeader>
                <CardTitle>Try another card</CardTitle>
                <CardDescription>
                  Enter the details of a different card. The card you tried is not saved.
                </CardDescription>
              </CardHeader>

              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <label htmlFor="card-name" className="text-sm font-medium text-foreground">
                    Name on card
                  </label>
                  <Input
                    id="card-name"
                    name="name"
                    autoComplete="cc-name"
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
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
                  <label htmlFor="card-number" className="text-sm font-medium text-foreground">
                    Card number
                  </label>
                  <Input
                    id="card-number"
                    name="number"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 1234 1234 1234"
                    value={form.number}
                    onChange={(event) => updateField("number", event.target.value)}
                    aria-invalid={Boolean(errors.number)}
                    aria-describedby={errors.number ? "card-number-error" : undefined}
                  />
                  {errors.number && (
                    <p id="card-number-error" className="text-sm text-destructive">
                      {errors.number}
                    </p>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <label htmlFor="card-expiry" className="text-sm font-medium text-foreground">
                      Expiry date
                    </label>
                    <Input
                      id="card-expiry"
                      name="expiry"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                      value={form.expiry}
                      onChange={(event) => updateField("expiry", event.target.value)}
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
                    <label htmlFor="card-cvc" className="text-sm font-medium text-foreground">
                      Security code
                    </label>
                    <Input
                      id="card-cvc"
                      name="cvc"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="123"
                      maxLength={4}
                      value={form.cvc}
                      onChange={(event) => updateField("cvc", event.target.value)}
                      aria-invalid={Boolean(errors.cvc)}
                      aria-describedby={errors.cvc ? "card-cvc-error" : "card-cvc-hint"}
                    />
                    {errors.cvc ? (
                      <p id="card-cvc-error" className="text-sm text-destructive">
                        {errors.cvc}
                      </p>
                    ) : (
                      <p id="card-cvc-hint" className="text-sm text-muted-foreground">
                        The 3 or 4 digits on the back, or the front for American Express.
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <Button variant="outline" asChild>
                  <a href="/cart">Back to cart</a>
                </Button>
                <Button type="submit" size="lg" disabled={submitting}>
                  <Lock />
                  {submitting ? "Processing payment…" : `Pay ${formatCents(totalCents)} with this card`}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </section>

        <aside aria-labelledby="summary-heading">
          <Card>
            <CardHeader>
              <CardTitle id="summary-heading" className="flex items-center gap-2">
                <ShoppingBag className="size-4" aria-hidden="true" />
                Order summary
              </CardTitle>
              <CardDescription>
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-6">
              <ul className="grid gap-4">
                {ORDER_ITEMS.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.detail} × {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm tabular-nums text-foreground">
                      {formatCents(item.unitCents * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="grid gap-3 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="tabular-nums text-foreground">{formatCents(subtotalCents)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd className="tabular-nums text-foreground">{formatCents(SHIPPING_CENTS)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd className="tabular-nums text-foreground">{formatCents(TAX_CENTS)}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                  <dt className="text-foreground">Total</dt>
                  <dd className="tabular-nums text-foreground">{formatCents(totalCents)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </aside>
      </div>
    </main>
  )
}
