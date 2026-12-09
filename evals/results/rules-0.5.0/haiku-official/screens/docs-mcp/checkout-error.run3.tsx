import { useState, type ComponentProps, type FormEvent } from "react"
import { ArrowLeft, CircleAlert, Lock, X } from "lucide-react"
import { toast } from "sonner"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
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

type CardField = "name" | "number" | "expiry" | "cvc" | "postal"
type CardForm = Record<CardField, string>
type FieldErrors = Partial<Record<CardField, string>>

const ORDER_ITEMS = [
  {
    id: "sourdough",
    name: "Sourdough loaf",
    detail: "Stone-baked, 800 g",
    quantity: 2,
    unitPriceCents: 650,
  },
  {
    id: "honey",
    name: "Wildflower honey",
    detail: "Local, 500 g jar",
    quantity: 1,
    unitPriceCents: 890,
  },
  {
    id: "eggs",
    name: "Free-range eggs",
    detail: "Dozen, medium",
    quantity: 1,
    unitPriceCents: 420,
  },
  {
    id: "oat-milk",
    name: "Oat milk",
    detail: "1 L, unsweetened",
    quantity: 3,
    unitPriceCents: 245,
  },
]

const DELIVERY_CENTS = 495
const TAX_RATE = 0.08

const DECLINED_CARD = {
  brand: "Visa",
  last4: "4242",
}

const DECLINE_REASON =
  "Your bank declined this payment. This often means the card has insufficient funds, or the card details do not match the bank's records."

const EMPTY_FORM: CardForm = {
  name: "",
  number: "",
  expiry: "",
  cvc: "",
  postal: "",
}

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100)
}

function validate(form: CardForm): FieldErrors {
  const errors: FieldErrors = {}
  const digits = form.number.replace(/\D/g, "")

  if (!form.name.trim()) {
    errors.name = "Enter the name as it appears on the card."
  }
  if (digits.length < 13 || digits.length > 19) {
    errors.number = "Enter a card number with 13 to 19 digits."
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry.trim())) {
    errors.expiry = "Use the format MM/YY."
  }
  if (!/^\d{3,4}$/.test(form.cvc.trim())) {
    errors.cvc = "Enter the 3 or 4 digit security code."
  }
  if (!form.postal.trim()) {
    errors.postal = "Enter the billing postal code."
  }

  return errors
}

type FormFieldProps = ComponentProps<typeof Input> & {
  id: string
  label: string
  error?: string
}

function FormField({ id, label, error, ...inputProps }: FormFieldProps) {
  const errorId = `${id}-error`

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default function CheckoutPaymentDeclined() {
  const [alertOpen, setAlertOpen] = useState(true)
  const [form, setForm] = useState<CardForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<FieldErrors>({})

  const itemCount = ORDER_ITEMS.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = ORDER_ITEMS.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  )
  const tax = Math.round(subtotal * TAX_RATE)
  const total = subtotal + DELIVERY_CENTS + tax

  function updateField(field: CardField, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }))
    if (errors[field]) {
      setErrors((previous) => {
        const next = { ...previous }
        delete next[field]
        return next
      })
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(form)
    setErrors(nextErrors)

    const firstInvalid = Object.keys(nextErrors)[0] as CardField | undefined
    if (firstInvalid) {
      document.getElementById(`card-${firstInvalid}`)?.focus()
      return
    }

    setAlertOpen(false)
    setForm(EMPTY_FORM)
    toast.success("Payment received. Your order is confirmed.")
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8 grid gap-1">
        <p className="text-sm text-muted-foreground">Step 2 of 3: Payment</p>
        <h1 className="text-2xl font-semibold text-foreground">Checkout</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <section className="grid content-start gap-6">
          {alertOpen ? (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>
                Your {DECLINED_CARD.brand} ending {DECLINED_CARD.last4} was
                declined
              </AlertTitle>
              <AlertDescription>
                <p>{DECLINE_REASON}</p>
                <p>No money was taken. Try another card below.</p>
              </AlertDescription>
              <AlertAction>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Dismiss"
                  onClick={() => setAlertOpen(false)}
                >
                  <X />
                </Button>
              </AlertAction>
            </Alert>
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
              <CardDescription>
                Enter a different card. For your security, the declined card
                details were not kept.
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit} noValidate>
              <CardContent className="grid gap-5">
                <FormField
                  id="card-name"
                  label="Name on card"
                  autoComplete="cc-name"
                  value={form.name}
                  error={errors.name}
                  onChange={(event) => updateField("name", event.target.value)}
                />

                <FormField
                  id="card-number"
                  label="Card number"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 5678 9012 3456"
                  value={form.number}
                  error={errors.number}
                  onChange={(event) =>
                    updateField("number", event.target.value)
                  }
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    id="card-expiry"
                    label="Expiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={form.expiry}
                    error={errors.expiry}
                    onChange={(event) =>
                      updateField("expiry", event.target.value)
                    }
                  />
                  <FormField
                    id="card-cvc"
                    label="Security code"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    value={form.cvc}
                    error={errors.cvc}
                    onChange={(event) => updateField("cvc", event.target.value)}
                  />
                </div>

                <FormField
                  id="card-postal"
                  label="Billing postal code"
                  autoComplete="postal-code"
                  value={form.postal}
                  error={errors.postal}
                  onChange={(event) =>
                    updateField("postal", event.target.value)
                  }
                />
              </CardContent>

              <CardFooter className="grid gap-4">
                <Button type="submit" size="lg" className="w-full">
                  Pay {formatMoney(total)}
                </Button>
                <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Lock className="size-4" aria-hidden="true" />
                  Card details are encrypted before they are sent.
                </p>
                <Button variant="link" className="justify-self-center" asChild>
                  <a href="/cart">
                    <ArrowLeft />
                    Return to cart
                  </a>
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>

        <aside aria-labelledby="order-summary-title">
          <Card>
            <CardHeader>
              <CardTitle id="order-summary-title">Order summary</CardTitle>
              <CardDescription>
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-6">
              <ul className="grid gap-4">
                {ORDER_ITEMS.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-4"
                  >
                    <div className="grid gap-0.5">
                      <span className="text-sm font-medium text-foreground">
                        {item.name}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {item.detail}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        Qty {item.quantity} ×{" "}
                        {formatMoney(item.unitPriceCents)}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {formatMoney(item.unitPriceCents * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="grid gap-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="text-foreground">{formatMoney(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Delivery</dt>
                  <dd className="text-foreground">
                    {formatMoney(DELIVERY_CENTS)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd className="text-foreground">{formatMoney(tax)}</dd>
                </div>
              </dl>

              <div className="flex justify-between border-t border-border pt-4">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-semibold text-foreground">
                  {formatMoney(total)}
                </span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </main>
  )
}
