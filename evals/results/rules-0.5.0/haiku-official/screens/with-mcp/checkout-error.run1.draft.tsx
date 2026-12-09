import { useState } from "react"
import { CircleAlert, CreditCard, Lock } from "lucide-react"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const DECLINED_CARD = {
  brand: "Visa",
  last4: "4242",
  total: "$84.20",
}

const ORDER_ITEMS = [
  { id: "1", name: "Sourdough loaf, 800 g", qty: 2, price: "$9.00" },
  { id: "2", name: "Free-range eggs, dozen", qty: 1, price: "$5.40" },
  { id: "3", name: "Fernhill apple juice, 1 L", qty: 3, price: "$12.30" },
  { id: "4", name: "Aged cheddar, 250 g", qty: 1, price: "$6.80" },
]

const ORDER_TOTALS = [
  { label: "Subtotal", value: "$70.80" },
  { label: "Delivery", value: "$4.90" },
  { label: "Tax", value: "$8.50" },
]

export default function CheckoutPaymentDeclined() {
  const [cardholder, setCardholder] = useState("Maya Okafor")
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("09/27")
  const [cvc, setCvc] = useState("")
  const [showError, setShowError] = useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShowError(cardNumber.trim().length === 0)
  }

  const cardNumberInvalid = showError && cardNumber.trim().length === 0

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 text-foreground">
      <div className="mb-6 flex flex-col gap-1">
        <p className="text-13 text-muted-foreground">Step 3 of 3</p>
        <h1 className="text-28 font-semibold">Payment</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Pay with a card</CardTitle>
            <CardDescription>Your details are encrypted and sent to your bank.</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-6">
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Your card was declined</AlertTitle>
              <AlertDescription>
                <p>
                  Your bank declined the {DECLINED_CARD.total} payment on {DECLINED_CARD.brand} ending{" "}
                  {DECLINED_CARD.last4}. Nothing was charged and your order is still saved.
                </p>
                <p>Check the card details below or enter another card to finish checkout.</p>
              </AlertDescription>
            </Alert>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
              <div className="flex flex-col gap-2">
                <label htmlFor="cardholder" className="text-14 font-medium">
                  Name on card
                </label>
                <Input
                  id="cardholder"
                  name="cardholder"
                  autoComplete="cc-name"
                  value={cardholder}
                  onChange={(e) => setCardholder(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="card-number" className="text-14 font-medium">
                  Card number
                </label>
                <Input
                  id="card-number"
                  name="cardNumber"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 5678 9012 3456"
                  autoFocus
                  aria-invalid={cardNumberInvalid}
                  aria-describedby={cardNumberInvalid ? "card-number-error" : undefined}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
                {cardNumberInvalid ? (
                  <p id="card-number-error" className="text-13 text-destructive">
                    Enter the card number from the card you want to use.
                  </p>
                ) : null}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label htmlFor="expiry" className="text-14 font-medium">
                    Expiry date
                  </label>
                  <Input
                    id="expiry"
                    name="expiry"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="cvc" className="text-14 font-medium">
                    Security code
                  </label>
                  <Input
                    id="cvc"
                    name="cvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="3 digits"
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-between">
                <Button type="button" variant="outline">
                  Back to delivery
                </Button>
                <Button type="submit" size="lg">
                  <Lock />
                  Pay {DECLINED_CARD.total}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>Order summary</CardTitle>
            <CardDescription>
              {ORDER_ITEMS.reduce((sum, item) => sum + item.qty, 0)} items from Fernhill Market
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <ul className="flex flex-col gap-3">
              {ORDER_ITEMS.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 text-14">
                  <span>
                    {item.name}
                    <span className="block text-13 text-muted-foreground">Qty {item.qty}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">{item.price}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-2 border-t border-border pt-4 text-14">
              {ORDER_TOTALS.map((row) => (
                <div key={row.label} className="flex justify-between">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="tabular-nums">{row.value}</span>
                </div>
              ))}
            </div>
          </CardContent>

          <CardFooter className="flex flex-col items-stretch gap-2 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <span className="text-16 font-semibold">Total</span>
              <span className="text-16 font-semibold tabular-nums">{DECLINED_CARD.total}</span>
            </div>
            <div className="flex items-center gap-2 text-13 text-muted-foreground">
              <CreditCard className="size-4" aria-hidden="true" />
              <span>Not charged. Last attempt declined.</span>
            </div>
          </CardFooter>
        </Card>
      </div>
    </main>
  )
}
