import { useState, type FormEvent } from "react"
import { ArrowLeft, CircleAlert, CreditCard, Lock, X } from "lucide-react"
import { toast } from "sonner"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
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

// Example data: replace with the live cart and payment response.
const STORE_NAME = "Fernhill Market"

const ORDER_ITEMS = [
  { id: "item-1", name: "Sourdough loaf, country style", quantity: 2, unitPrice: 6.5 },
  { id: "item-2", name: "Wild garlic pesto, 180 g", quantity: 1, unitPrice: 4.2 },
  { id: "item-3", name: "Free-range eggs, dozen", quantity: 1, unitPrice: 5.8 },
  { id: "item-4", name: "Seasonal fruit box", quantity: 1, unitPrice: 18.0 },
]

const DELIVERY_FEE = 3.5
const TAX_RATE = 0.2

const DECLINED_CARD = {
  brand: "Visa",
  last4: "4242",
}

// Maps the processor's decline code to a plain reason the shopper can act on.
const DECLINE_REASONS: Record<string, { reason: string; nextStep: string }> = {
  insufficient_funds: {
    reason: "The card does not have enough available funds for this order.",
    nextStep: "Try a different card, or free up funds and try this one again.",
  },
  card_expired: {
    reason: "This card has expired.",
    nextStep: "Use a card that is still valid.",
  },
  do_not_honor: {
    reason: "Your bank declined the payment without giving a reason.",
    nextStep: "Try another card, or contact your bank to approve the payment.",
  },
}

const DECLINE_CODE = "do_not_honor"

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(amount)

export default function CheckoutError() {
  const [alertOpen, setAlertOpen] = useState(true)
  const [cardholderName, setCardholderName] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const subtotal = ORDER_ITEMS.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const tax = subtotal * TAX_RATE
  const total = subtotal + DELIVERY_FEE
  const decline = DECLINE_REASONS[DECLINE_CODE]

  function validate() {
    const next: Record<string, string> = {}
    const digits = cardNumber.replace(/\s+/g, "")

    if (cardholderName.trim().length < 2) {
      next.cardholderName = "Enter the name as it appears on the card."
    }
    if (!/^\d{13,19}$/.test(digits)) {
      next.cardNumber = "Enter a card number with 13 to 19 digits."
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry.trim())) {
      next.expiry = "Enter the expiry as MM/YY."
    }
    if (!/^\d{3,4}$/.test(cvc.trim())) {
      next.cvc = "Enter the 3 or 4 digit security code."
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return

    toast.success("Card details saved. Placing your order.")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-8">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold text-foreground">Checkout</h1>
      </header>

      {alertOpen && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Your payment was declined</AlertTitle>
          <AlertDescription>
            <p>
              {DECLINED_CARD.brand} ending {DECLINED_CARD.last4} was not charged. {decline.reason}
            </p>
            <p>{decline.nextStep}</p>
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
      )}

      <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,22rem)]">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Try another card</CardTitle>
              <CardDescription>
                Your order is saved. Enter a different card to pay for it.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2 sm:col-span-2">
                <label htmlFor="cardholder-name" className="text-sm font-medium text-foreground">
                  Name on card
                </label>
                <Input
                  id="cardholder-name"
                  autoComplete="cc-name"
                  value={cardholderName}
                  onChange={(e) => setCardholderName(e.target.value)}
                  aria-invalid={Boolean(errors.cardholderName)}
                  aria-describedby={errors.cardholderName ? "cardholder-name-error" : undefined}
                />
                {errors.cardholderName && (
                  <p id="cardholder-name-error" className="text-sm text-destructive">
                    {errors.cardholderName}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <label htmlFor="card-number" className="text-sm font-medium text-foreground">
                  Card number
                </label>
                <Input
                  id="card-number"
                  type="text"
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

              <div className="flex flex-col gap-2">
                <label htmlFor="card-expiry" className="text-sm font-medium text-foreground">
                  Expiry date
                </label>
                <Input
                  id="card-expiry"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  aria-invalid={Boolean(errors.expiry)}
                  aria-describedby={errors.expiry ? "card-expiry-error" : undefined}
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
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  placeholder="123"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                  aria-invalid={Boolean(errors.cvc)}
                  aria-describedby={errors.cvc ? "card-cvc-error" : undefined}
                />
                {errors.cvc && (
                  <p id="card-cvc-error" className="text-sm text-destructive">
                    {errors.cvc}
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <Button variant="outline" asChild>
                <a href="#cart">
                  <ArrowLeft />
                  Back to basket
                </a>
              </Button>
              <Button type="submit">
                <Lock />
                Pay {formatPrice(total)} with this card
              </Button>
            </CardFooter>
          </Card>
        </form>

        <aside className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Order summary</CardTitle>
                <Badge variant="warning">Example data</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <ul className="flex flex-col gap-3">
                {ORDER_ITEMS.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-4 text-sm">
                    <span className="text-foreground">
                      {item.name}
                      <span className="text-muted-foreground"> × {item.quantity}</span>
                    </span>
                    <span className="shrink-0 text-foreground">
                      {formatPrice(item.quantity * item.unitPrice)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="flex flex-col gap-2 border-t pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="text-foreground">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Delivery</dt>
                  <dd className="text-foreground">{formatPrice(DELIVERY_FEE)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Included VAT (20%)</dt>
                  <dd className="text-foreground">{formatPrice(tax)}</dd>
                </div>
                <div className="flex justify-between border-t pt-2 font-semibold">
                  <dt className="text-foreground">Total</dt>
                  <dd className="text-foreground">{formatPrice(total)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CreditCard className="size-4 shrink-0" aria-hidden="true" />
            Nothing has been charged to {DECLINED_CARD.brand} ending {DECLINED_CARD.last4}.
          </p>
        </aside>
      </div>
    </main>
  )
}
