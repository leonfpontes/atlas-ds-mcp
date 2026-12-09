import { useState, type FormEvent } from "react"
import { CircleAlert, CreditCard, Lock, ShoppingBag } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

type OrderItem = {
  id: string
  name: string
  quantity: number
  unitPrice: number
}

type CardForm = {
  name: string
  number: string
  expiry: string
  cvc: string
}

type FormErrors = Partial<Record<keyof CardForm, string>>

const ORDER_ITEMS: OrderItem[] = [
  { id: "ITEM-1", name: "Fernhill wildflower honey, 500 g", quantity: 2, unitPrice: 8.5 },
  { id: "ITEM-2", name: "Country sourdough loaf", quantity: 1, unitPrice: 6 },
  { id: "ITEM-3", name: "Barista oat milk, 1 L", quantity: 3, unitPrice: 2.35 },
]

const SHIPPING_FEE = 4.9
const TAX_RATE = 0.08

const DECLINED_CARD = {
  brand: "Visa",
  last4: "4242",
}

const DECLINE_DETAILS = {
  reason: "Your bank declined this payment.",
  code: "Issuer decline, code 51",
  nothingCharged: "No money was taken from this card.",
}

const EMPTY_FORM: CardForm = {
  name: "",
  number: "",
  expiry: "",
  cvc: "",
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function validateCard(values: CardForm): FormErrors {
  const errors: FormErrors = {}

  if (!values.name.trim()) {
    errors.name = "Enter the name as it appears on the card."
  }

  const digits = values.number.replace(/\s/g, "")
  if (!/^\d{13,19}$/.test(digits)) {
    errors.number = "Enter the 13 to 19 digits on the front of the card."
  }

  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.expiry.trim())) {
    errors.expiry = "Use MM/YY, for example 08/28."
  }

  if (!/^\d{3,4}$/.test(values.cvc.trim())) {
    errors.cvc = "Enter the 3 or 4 digit security code."
  }

  return errors
}

export default function CheckoutError() {
  const [form, setForm] = useState<CardForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  const itemCount = ORDER_ITEMS.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = ORDER_ITEMS.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  )
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100
  const total = subtotal + SHIPPING_FEE + tax

  function updateField(field: keyof CardForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const found = validateCard(form)
    setErrors(found)

    if (Object.keys(found).length > 0) {
      return
    }

    toast.info("Trying the new card…")
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <p className="text-sm text-muted-foreground">Step 2 of 3 · Payment</p>
      <h1 className="mt-1 text-2xl font-semibold text-foreground">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <section className="flex flex-col gap-6" aria-labelledby="payment-heading">
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Your card was declined</AlertTitle>
            <AlertDescription>
              <p>
                {DECLINED_CARD.brand} ending in {DECLINED_CARD.last4}: {DECLINE_DETAILS.reason}{" "}
                {DECLINE_DETAILS.nothingCharged}
              </p>
              <p>
                Reason: {DECLINE_DETAILS.code}. Try another card below, or check the
                details and your bank app, then try again.
              </p>
            </AlertDescription>
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle id="payment-heading" className="flex items-center gap-2">
                <CreditCard className="size-5" aria-hidden="true" />
                Pay with another card
              </CardTitle>
              <CardDescription>
                Your order stays as it is. Only the payment details change.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form
                onSubmit={handleSubmit}
                noValidate
                className="grid gap-5 sm:grid-cols-2"
              >
                <div className="flex flex-col gap-2 sm:col-span-2">
                  <label htmlFor="card-name" className="text-sm font-medium text-foreground">
                    Name on card
                  </label>
                  <Input
                    id="card-name"
                    name="cc-name"
                    autoComplete="cc-name"
                    value={form.name}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "card-name-error" : undefined}
                    onChange={(event) => updateField("name", event.target.value)}
                  />
                  {errors.name && (
                    <p id="card-name-error" className="text-sm text-destructive">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:col-span-2">
                  <label htmlFor="card-number" className="text-sm font-medium text-foreground">
                    Card number
                  </label>
                  <Input
                    id="card-number"
                    name="cc-number"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    value={form.number}
                    aria-invalid={!!errors.number}
                    aria-describedby={errors.number ? "card-number-error" : undefined}
                    onChange={(event) => updateField("number", event.target.value)}
                  />
                  {errors.number && (
                    <p id="card-number-error" className="text-sm text-destructive">
                      {errors.number}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="card-expiry" className="text-sm font-medium text-foreground">
                    Expiry date
                  </label>
                  <Input
                    id="card-expiry"
                    name="cc-exp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={form.expiry}
                    aria-invalid={!!errors.expiry}
                    aria-describedby={errors.expiry ? "card-expiry-error" : undefined}
                    onChange={(event) => updateField("expiry", event.target.value)}
                  />
                  {errors.expiry && (
                    <p id="card-expiry-error" className="text-sm text-destructive">
                      {errors.expiry}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="card-cvc" className="text-sm font-medium text-foreground">
                    Security code
                  </label>
                  <Input
                    id="card-cvc"
                    name="cc-csc"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    value={form.cvc}
                    aria-invalid={!!errors.cvc}
                    aria-describedby={errors.cvc ? "card-cvc-error" : "card-cvc-hint"}
                    onChange={(event) => updateField("cvc", event.target.value)}
                  />
                  {errors.cvc ? (
                    <p id="card-cvc-error" className="text-sm text-destructive">
                      {errors.cvc}
                    </p>
                  ) : (
                    <p id="card-cvc-hint" className="text-sm text-muted-foreground">
                      The 3 digits on the back, or 4 on the front for Amex.
                    </p>
                  )}
                </div>

                <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <Button type="button" variant="outline" size="lg">
                    Edit cart
                  </Button>
                  <Button type="submit" size="lg">
                    <Lock aria-hidden="true" />
                    Pay {currency.format(total)} with this card
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>

        <aside aria-labelledby="summary-heading">
          <Card>
            <CardHeader>
              <CardTitle id="summary-heading" className="flex items-center gap-2">
                <ShoppingBag className="size-5" aria-hidden="true" />
                Order summary
              </CardTitle>
              <CardDescription>
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <ul className="flex flex-col gap-3">
                {ORDER_ITEMS.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 text-sm">
                    <span className="text-foreground">
                      {item.name}
                      <span className="block text-muted-foreground">
                        Qty {item.quantity} × {currency.format(item.unitPrice)}
                      </span>
                    </span>
                    <span className="shrink-0 text-foreground">
                      {currency.format(item.quantity * item.unitPrice)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="text-foreground">{currency.format(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd className="text-foreground">{currency.format(SHIPPING_FEE)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd className="text-foreground">{currency.format(tax)}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                  <dt className="text-foreground">Total</dt>
                  <dd className="text-foreground">{currency.format(total)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </aside>
      </div>
    </main>
  )
}
