import { useId, useState, type FormEvent } from "react"
import { ArrowLeft, CircleAlert, CreditCard, Lock } from "lucide-react"
import { toast } from "sonner"
import {
  Alert,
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

const CURRENCY = "USD"

const ORDER_ITEMS = [
  {
    id: "rye",
    name: "Fernhill rye loaf",
    detail: "Sourdough, 750 g",
    quantity: 2,
    unitPriceCents: 850,
  },
  {
    id: "honey",
    name: "Wild thyme honey",
    detail: "250 g jar",
    quantity: 1,
    unitPriceCents: 1200,
  },
  {
    id: "oat",
    name: "Oat milk, barista",
    detail: "1 L carton",
    quantity: 3,
    unitPriceCents: 240,
  },
] as const

const DELIVERY_CENTS = 490
const TAX_CENTS = 0

const DECLINE = {
  cardLast4: "4242",
  bankReason: "Insufficient funds",
  declineCode: "insufficient_funds",
}

type CardFields = {
  name: string
  number: string
  expiry: string
  cvc: string
}

const EMPTY_FIELDS: CardFields = {
  name: "",
  number: "",
  expiry: "",
  cvc: "",
}

type CardErrors = Partial<Record<keyof CardFields, string>>

function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: CURRENCY,
  }).format(cents / 100)
}

function validateFields(fields: CardFields): CardErrors {
  const errors: CardErrors = {}
  const digits = fields.number.replace(/\s/g, "")

  if (fields.name.trim() === "") {
    errors.name = "Enter the name as it appears on the card."
  }
  if (!/^\d{13,19}$/.test(digits)) {
    errors.number = "Enter a card number with 13 to 19 digits."
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(fields.expiry.trim())) {
    errors.expiry = "Enter the expiry date as MM/YY."
  }
  if (!/^\d{3,4}$/.test(fields.cvc.trim())) {
    errors.cvc = "Enter the 3 or 4 digit security code."
  }

  return errors
}

const SUBTOTAL_CENTS = ORDER_ITEMS.reduce(
  (sum, item) => sum + item.unitPriceCents * item.quantity,
  0,
)
const TOTAL_CENTS = SUBTOTAL_CENTS + DELIVERY_CENTS + TAX_CENTS

export default function CheckoutError() {
  const ids = {
    name: useId(),
    number: useId(),
    expiry: useId(),
    cvc: useId(),
  }

  const [fields, setFields] = useState<CardFields>(EMPTY_FIELDS)
  const [errors, setErrors] = useState<CardErrors>({})

  function updateField(key: keyof CardFields, value: string) {
    setFields((current) => ({ ...current, [key]: value }))
    if (errors[key]) {
      setErrors((current) => ({ ...current, [key]: undefined }))
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateFields(fields)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    toast("Trying the payment again with this card.")
  }

  const hasErrors = Object.values(errors).some(Boolean)

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-4 text-foreground md:p-8">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-medium text-muted-foreground">
          Fernhill Market
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
      </header>

      <Alert variant="destructive" role="alert">
        <CircleAlert />
        <AlertTitle>Your card was declined</AlertTitle>
        <AlertDescription>
          <p>
            Your bank declined the payment on the card ending in{" "}
            {DECLINE.cardLast4}. Reason: {DECLINE.bankReason} (code{" "}
            <span className="font-mono">{DECLINE.declineCode}</span>). No money
            was taken from your account.
          </p>
          <p>
            Check the card details below, or use a different card to pay{" "}
            {formatMoney(TOTAL_CENTS)}.
          </p>
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Order summary</CardTitle>
            <CardDescription>
              {ORDER_ITEMS.length} items in your basket
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ul className="flex flex-col divide-y divide-border">
              {ORDER_ITEMS.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex flex-col">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {item.detail} × {item.quantity}
                    </span>
                  </div>
                  <span className="tabular-nums">
                    {formatMoney(item.unitPriceCents * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatMoney(SUBTOTAL_CENTS)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="tabular-nums">{formatMoney(DELIVERY_CENTS)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tax</dt>
                <dd className="tabular-nums">{formatMoney(TAX_CENTS)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatMoney(TOTAL_CENTS)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pay with another card</CardTitle>
            <CardDescription>
              Your basket is saved. Enter a card that your bank has approved.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="flex flex-col gap-4">
              {hasErrors && (
                <p role="status" className="text-sm font-medium text-destructive">
                  Fix the highlighted fields, then try again.
                </p>
              )}

              <div className="flex flex-col gap-2">
                <label htmlFor={ids.name} className="text-sm font-medium">
                  Name on card
                </label>
                <Input
                  id={ids.name}
                  name="name"
                  autoComplete="cc-name"
                  value={fields.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? `${ids.name}-error` : undefined}
                />
                {errors.name && (
                  <p id={`${ids.name}-error`} className="text-sm text-destructive">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor={ids.number} className="text-sm font-medium">
                  Card number
                </label>
                <Input
                  id={ids.number}
                  name="number"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 5678 9012 3456"
                  value={fields.number}
                  onChange={(event) => updateField("number", event.target.value)}
                  aria-invalid={Boolean(errors.number)}
                  aria-describedby={
                    errors.number ? `${ids.number}-error` : undefined
                  }
                />
                {errors.number && (
                  <p id={`${ids.number}-error`} className="text-sm text-destructive">
                    {errors.number}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor={ids.expiry} className="text-sm font-medium">
                    Expiry date
                  </label>
                  <Input
                    id={ids.expiry}
                    name="expiry"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={fields.expiry}
                    onChange={(event) =>
                      updateField("expiry", event.target.value)
                    }
                    aria-invalid={Boolean(errors.expiry)}
                    aria-describedby={
                      errors.expiry ? `${ids.expiry}-error` : undefined
                    }
                  />
                  {errors.expiry && (
                    <p id={`${ids.expiry}-error`} className="text-sm text-destructive">
                      {errors.expiry}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor={ids.cvc} className="text-sm font-medium">
                    Security code
                  </label>
                  <Input
                    id={ids.cvc}
                    name="cvc"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    value={fields.cvc}
                    onChange={(event) => updateField("cvc", event.target.value)}
                    aria-invalid={Boolean(errors.cvc)}
                    aria-describedby={
                      errors.cvc ? `${ids.cvc}-error` : undefined
                    }
                  />
                  {errors.cvc && (
                    <p id={`${ids.cvc}-error`} className="text-sm text-destructive">
                      {errors.cvc}
                    </p>
                  )}
                </div>
              </div>

              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Lock className="size-4" aria-hidden="true" />
                Your payment is processed securely. Nothing has been charged.
              </p>
            </CardContent>

            <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-between">
              <Button variant="ghost" asChild>
                <a href="/cart">
                  <ArrowLeft aria-hidden="true" />
                  Back to basket
                </a>
              </Button>
              <Button type="submit" size="lg">
                <CreditCard aria-hidden="true" />
                Pay {formatMoney(TOTAL_CENTS)}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  )
}
