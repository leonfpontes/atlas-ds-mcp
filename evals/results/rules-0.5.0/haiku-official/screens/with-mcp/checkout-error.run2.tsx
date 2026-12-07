import { useState, type FormEvent } from "react"
import { ArrowLeft, CircleAlert, CreditCard, Lock, ShoppingBag } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

type OrderItem = {
  id: string
  name: string
  detail: string
  quantity: number
  unitPriceCents: number
}

type FormErrors = Partial<Record<"name" | "number" | "expiry" | "cvc", string>>

const ORDER_ITEMS: OrderItem[] = [
  { id: "item-1", name: "Sourdough loaf", detail: "Stone-baked, 800 g", quantity: 2, unitPriceCents: 450 },
  { id: "item-2", name: "Free-range eggs", detail: "Dozen, medium", quantity: 1, unitPriceCents: 575 },
  { id: "item-3", name: "Fernhill apple juice", detail: "1 L, cloudy", quantity: 3, unitPriceCents: 320 },
  { id: "item-4", name: "Aged cheddar", detail: "250 g wedge", quantity: 1, unitPriceCents: 890 },
]

const SHIPPING_CENTS = 495
const TAX_CENTS = 312

const DECLINED_CARD = {
  last4: "4417",
  reason: "Your bank declined this card. It may be expired, or the details may not match the bank's records.",
}

const CURRENCY = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function formatMoney(cents: number) {
  return CURRENCY.format(cents / 100)
}

function validate(values: { name: string; number: string; expiry: string; cvc: string }): FormErrors {
  const errors: FormErrors = {}
  if (values.name.trim() === "") {
    errors.name = "Enter the name as it appears on the card."
  }
  const digits = values.number.replace(/\s/g, "")
  if (!/^\d{13,19}$/.test(digits)) {
    errors.number = "Enter a card number with 13 to 19 digits."
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.expiry.trim())) {
    errors.expiry = "Enter the expiry date as MM/YY."
  }
  if (!/^\d{3,4}$/.test(values.cvc.trim())) {
    errors.cvc = "Enter the 3 or 4 digit security code."
  }
  return errors
}

export default function CheckoutDeclinedPage() {
  const [name, setName] = useState("")
  const [number, setNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [errors, setErrors] = useState<FormErrors>({})
  const [isPaying, setIsPaying] = useState(false)

  const subtotalCents = ORDER_ITEMS.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0
  )
  const totalCents = subtotalCents + SHIPPING_CENTS + TAX_CENTS

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate({ name, number, expiry, cvc })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }
    setIsPaying(true)
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-6 flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
          <p className="text-sm text-muted-foreground">Step 2 of 2: Payment</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex flex-col gap-6">
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Your card was declined</AlertTitle>
              <AlertDescription>
                <p>
                  {DECLINED_CARD.reason} Card ending in {DECLINED_CARD.last4} was not charged.
                </p>
                <p>Check the details below or use a different card.</p>
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle>Pay with another card</CardTitle>
                <CardDescription>Your order is held for 15 minutes while you pay.</CardDescription>
              </CardHeader>
              <form onSubmit={handleSubmit} noValidate>
                <CardContent className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="card-name" className="text-sm font-medium">
                      Name on card
                    </label>
                    <Input
                      id="card-name"
                      name="cc-name"
                      autoComplete="cc-name"
                      placeholder="As shown on the card"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "card-name-error" : undefined}
                    />
                    {errors.name && (
                      <p id="card-name-error" className="text-sm text-destructive">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="card-number" className="text-sm font-medium">
                      Card number
                    </label>
                    <Input
                      id="card-number"
                      name="cc-number"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="1234 5678 9012 3456"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      aria-invalid={errors.number ? true : undefined}
                      aria-describedby={errors.number ? "card-number-error" : undefined}
                    />
                    {errors.number && (
                      <p id="card-number-error" className="text-sm text-destructive">
                        {errors.number}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="card-expiry" className="text-sm font-medium">
                        Expiry date
                      </label>
                      <Input
                        id="card-expiry"
                        name="cc-exp"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="MM/YY"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        aria-invalid={errors.expiry ? true : undefined}
                        aria-describedby={errors.expiry ? "card-expiry-error" : undefined}
                      />
                      {errors.expiry && (
                        <p id="card-expiry-error" className="text-sm text-destructive">
                          {errors.expiry}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="card-cvc" className="text-sm font-medium">
                        Security code
                      </label>
                      <Input
                        id="card-cvc"
                        name="cc-csc"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="CVC"
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value)}
                        aria-invalid={errors.cvc ? true : undefined}
                        aria-describedby={errors.cvc ? "card-cvc-error" : undefined}
                      />
                      {errors.cvc && (
                        <p id="card-cvc-error" className="text-sm text-destructive">
                          {errors.cvc}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Lock aria-hidden="true" className="size-4" />
                    Card details are encrypted and sent to your bank only.
                  </p>
                </CardContent>
                <CardFooter className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <Button type="button" variant="ghost">
                    <ArrowLeft />
                    Back to cart
                  </Button>
                  <Button type="submit" size="lg" disabled={isPaying}>
                    <CreditCard />
                    {isPaying ? "Processing payment…" : `Pay ${formatMoney(totalCents)}`}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>

          <aside aria-labelledby="order-summary-title">
            <Card>
              <CardHeader>
                <CardTitle id="order-summary-title" className="flex items-center gap-2">
                  <ShoppingBag className="size-5" aria-hidden="true" />
                  Order summary
                </CardTitle>
                <CardDescription>
                  {ORDER_ITEMS.reduce((sum, item) => sum + item.quantity, 0)} items from Fernhill Market
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <ul className="flex flex-col gap-3">
                  {ORDER_ITEMS.map((item) => (
                    <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {item.name}
                          {item.quantity > 1 && (
                            <span className="text-muted-foreground"> × {item.quantity}</span>
                          )}
                        </span>
                        <span className="text-muted-foreground">{item.detail}</span>
                      </div>
                      <span className="tabular-nums">
                        {formatMoney(item.unitPriceCents * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="tabular-nums">{formatMoney(subtotalCents)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span className="tabular-nums">{formatMoney(SHIPPING_CENTS)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="tabular-nums">{formatMoney(TAX_CENTS)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-4">
                  <span className="font-semibold">Total</span>
                  <span className="text-lg font-semibold tabular-nums">{formatMoney(totalCents)}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Payment</span>
                  <Badge variant="destructive">
                    <CircleAlert aria-hidden="true" />
                    Declined
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  )
}
