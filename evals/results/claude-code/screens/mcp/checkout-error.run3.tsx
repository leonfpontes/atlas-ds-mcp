import { useState, type FormEvent } from "react"
import { CircleAlert, Lock, ShieldAlert } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Toaster } from "@/components/ui/sonner"

const ORDER_ITEMS = [
  { id: "sourdough", name: "Fernhill sourdough loaf", quantity: 2, unitPrice: 7.5 },
  { id: "honey", name: "Wild honey, 500 g", quantity: 1, unitPrice: 9 },
  { id: "apples", name: "Seasonal apple box", quantity: 1, unitPrice: 24 },
]

const SHIPPING_FEE = 4.5
const TAX_RATE = 0.08

const DECLINED_PAYMENT = {
  cardBrand: "Visa",
  last4: "4242",
  reason: "Your bank declined this payment.",
  amountNotCharged: true,
  nextStep: "Try another card, or call the number on the back of your card to approve the payment.",
}

const CURRENCY = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const EXPIRY_PATTERN = /^(0[1-9]|1[0-2])\/\d{2}$/

type CardForm = {
  cardNumber: string
  expiry: string
  cvc: string
}

type CardFormErrors = Partial<Record<keyof CardForm, string>>

function validateCardForm(values: CardForm): CardFormErrors {
  const errors: CardFormErrors = {}
  const digits = values.cardNumber.replace(/\s/g, "")

  if (!/^\d{13,19}$/.test(digits)) {
    errors.cardNumber = "Enter a card number with 13 to 19 digits."
  }
  if (!EXPIRY_PATTERN.test(values.expiry.trim())) {
    errors.expiry = "Enter the expiry date as MM/YY."
  }
  if (!/^\d{3,4}$/.test(values.cvc.trim())) {
    errors.cvc = "Enter the 3 or 4 digit security code."
  }

  return errors
}

export default function CheckoutError() {
  const [values, setValues] = useState<CardForm>({ cardNumber: "", expiry: "", cvc: "" })
  const [errors, setErrors] = useState<CardFormErrors>({})

  const subtotal = ORDER_ITEMS.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const tax = subtotal * TAX_RATE
  const total = subtotal + SHIPPING_FEE + tax

  function updateField(field: keyof CardForm, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateCardForm(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    toast.success("New card added. Confirming your payment.")
  }

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-6 p-4 md:grid-cols-[1fr_1.2fr] md:p-8">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Order summary</CardTitle>
          <CardDescription>Fernhill Market · 4 items</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <ul className="grid gap-2">
            {ORDER_ITEMS.map((item) => (
              <li key={item.id} className="flex justify-between gap-4 text-sm">
                <span>
                  {item.name} <span className="text-muted-foreground">× {item.quantity}</span>
                </span>
                <span className="tabular-nums">{CURRENCY.format(item.unitPrice * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="grid gap-1 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">{CURRENCY.format(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="tabular-nums">{CURRENCY.format(SHIPPING_FEE)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="tabular-nums">{CURRENCY.format(tax)}</dd>
            </div>
            <div className="flex justify-between pt-2 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{CURRENCY.format(total)}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div className="grid content-start gap-6">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Your card was declined</AlertTitle>
          <AlertDescription>
            <p>
              {DECLINED_PAYMENT.cardBrand} ending in {DECLINED_PAYMENT.last4}: {DECLINED_PAYMENT.reason}{" "}
              {DECLINED_PAYMENT.amountNotCharged ? "You have not been charged." : ""}
            </p>
            <p>{DECLINED_PAYMENT.nextStep}</p>
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Try another card</CardTitle>
            <CardDescription>Your order is still saved. Enter a different card to pay.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <label htmlFor="card-number" className="text-sm font-medium">
                  Card number
                </label>
                <Input
                  id="card-number"
                  name="cardNumber"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 5678 9012 3456"
                  value={values.cardNumber}
                  onChange={(event) => updateField("cardNumber", event.target.value)}
                  aria-invalid={Boolean(errors.cardNumber)}
                  aria-describedby={errors.cardNumber ? "card-number-error" : undefined}
                />
                {errors.cardNumber ? (
                  <p id="card-number-error" className="flex items-center gap-1 text-sm text-destructive">
                    <CircleAlert className="size-4" aria-hidden="true" />
                    {errors.cardNumber}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label htmlFor="card-expiry" className="text-sm font-medium">
                    Expiry date
                  </label>
                  <Input
                    id="card-expiry"
                    name="expiry"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={values.expiry}
                    onChange={(event) => updateField("expiry", event.target.value)}
                    aria-invalid={Boolean(errors.expiry)}
                    aria-describedby={errors.expiry ? "card-expiry-error" : undefined}
                  />
                  {errors.expiry ? (
                    <p id="card-expiry-error" className="flex items-center gap-1 text-sm text-destructive">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {errors.expiry}
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-2">
                  <label htmlFor="card-cvc" className="text-sm font-medium">
                    Security code
                  </label>
                  <Input
                    id="card-cvc"
                    name="cvc"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    value={values.cvc}
                    onChange={(event) => updateField("cvc", event.target.value)}
                    aria-invalid={Boolean(errors.cvc)}
                    aria-describedby={errors.cvc ? "card-cvc-error" : undefined}
                  />
                  {errors.cvc ? (
                    <p id="card-cvc-error" className="flex items-center gap-1 text-sm text-destructive">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {errors.cvc}
                    </p>
                  ) : null}
                </div>
              </div>

              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldAlert className="size-4" aria-hidden="true" />
                Card details are encrypted and sent only to your payment provider.
              </p>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                <Lock aria-hidden="true" />
                Pay {CURRENCY.format(total)}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>

      <Toaster position="bottom-center" />
    </main>
  )
}
