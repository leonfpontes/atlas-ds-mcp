import { useState, type FormEvent } from "react"
import { CircleAlert, CreditCard, Lock, ShoppingBag, X } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const ORDER = {
  number: "FM-20417",
  items: [
    { id: "1", name: "Sourdough loaf, 800 g", quantity: 2, price: 7.5 },
    { id: "2", name: "Wild blackberry jam", quantity: 1, price: 5.2 },
    { id: "3", name: "Oat milk, 1 L", quantity: 3, price: 1.85 },
  ],
  deliveryFee: 3.9,
  currency: "USD",
}

const DECLINE = {
  code: "card_declined",
  reason: "Your bank declined this payment.",
  nextStep: "Check the card details, or try a different card. Your order is still held for 15 minutes.",
}

const DECLINE_REASONS: Record<string, string> = {
  card_declined: "Your bank declined this payment.",
  insufficient_funds: "The card does not have enough funds for this order.",
  expired_card: "This card has expired.",
}

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: ORDER.currency }).format(amount)

export default function CheckoutError() {
  const [showAlert, setShowAlert] = useState(true)
  const [cardholder, setCardholder] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const subtotal = ORDER.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const total = subtotal + ORDER.deliveryFee

  const validate = () => {
    const next: Record<string, string> = {}
    if (!cardholder.trim()) next.cardholder = "Enter the name as it appears on the card."
    if (cardNumber.replace(/\s/g, "").length < 13) next.cardNumber = "Enter a valid card number."
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) next.expiry = "Use the format MM/YY."
    if (!/^\d{3,4}$/.test(cvc)) next.cvc = "Enter the 3 or 4 digit security code."
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setShowAlert(false)
    toast("Trying the new card…")
    window.setTimeout(() => {
      setSubmitting(false)
      toast("Payment submitted")
    }, 800)
  }

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-6 p-4 md:grid-cols-[1fr_20rem] md:p-8">
      <section className="flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Payment</h1>
          <p className="text-sm text-muted-foreground">Order {ORDER.number}</p>
        </header>

        {showAlert && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Your card was declined</AlertTitle>
            <AlertDescription>
              <p>{DECLINE_REASONS[DECLINE.code] ?? DECLINE.reason}</p>
              <p>{DECLINE.nextStep}</p>
            </AlertDescription>
            <AlertAction>
              <Button variant="ghost" size="icon" aria-label="Dismiss" onClick={() => setShowAlert(false)}>
                <X />
              </Button>
            </AlertAction>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Try another card</CardTitle>
            <CardDescription>Your card details are sent encrypted and are not stored on this device.</CardDescription>
          </CardHeader>
          <CardContent>
            <form id="payment-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="cardholder" className="text-sm font-medium text-foreground">
                  Name on card
                </label>
                <Input
                  id="cardholder"
                  autoComplete="cc-name"
                  value={cardholder}
                  onChange={(e) => setCardholder(e.target.value)}
                  aria-invalid={Boolean(errors.cardholder)}
                  aria-describedby={errors.cardholder ? "cardholder-error" : undefined}
                />
                {errors.cardholder && (
                  <p id="cardholder-error" className="text-sm text-destructive">
                    {errors.cardholder}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="card-number" className="text-sm font-medium text-foreground">
                  Card number
                </label>
                <Input
                  id="card-number"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  aria-invalid={Boolean(errors.cardNumber)}
                  aria-describedby={errors.cardNumber ? "card-number-error" : undefined}
                />
                {errors.cardNumber && (
                  <p id="card-number-error" className="text-sm text-destructive">
                    {errors.cardNumber}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="expiry" className="text-sm font-medium text-foreground">
                    Expiry (MM/YY)
                  </label>
                  <Input
                    id="expiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    aria-invalid={Boolean(errors.expiry)}
                    aria-describedby={errors.expiry ? "expiry-error" : undefined}
                  />
                  {errors.expiry && (
                    <p id="expiry-error" className="text-sm text-destructive">
                      {errors.expiry}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="cvc" className="text-sm font-medium text-foreground">
                    Security code
                  </label>
                  <Input
                    id="cvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    aria-invalid={Boolean(errors.cvc)}
                    aria-describedby={errors.cvc ? "cvc-error" : undefined}
                  />
                  {errors.cvc && (
                    <p id="cvc-error" className="text-sm text-destructive">
                      {errors.cvc}
                    </p>
                  )}
                </div>
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="size-4" aria-hidden="true" />
              Payments are encrypted
            </p>
            <Button type="submit" form="payment-form" disabled={submitting}>
              <CreditCard />
              {submitting ? "Submitting payment…" : "Pay " + formatMoney(total)}
            </Button>
          </CardFooter>
        </Card>
      </section>

      <aside aria-labelledby="order-summary-title">
        <Card>
          <CardHeader>
            <CardTitle id="order-summary-title" className="flex items-center gap-2">
              <ShoppingBag className="size-5" aria-hidden="true" />
              Order summary
            </CardTitle>
            <CardDescription>
              <Badge variant="secondary">Held 15 min</Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ul className="flex flex-col gap-3">
              {ORDER.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 text-sm">
                  <span className="text-foreground">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="text-muted-foreground">{formatMoney(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="flex flex-col gap-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="text-foreground">{formatMoney(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="text-foreground">{formatMoney(ORDER.deliveryFee)}</dd>
              </div>
              <div className="flex justify-between font-semibold">
                <dt className="text-foreground">Total</dt>
                <dd className="text-foreground">{formatMoney(total)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </aside>
    </main>
  )
}
