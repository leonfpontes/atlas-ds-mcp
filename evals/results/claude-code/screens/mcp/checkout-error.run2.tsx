import { useState, type FormEvent } from "react"
import { CircleAlert, LockKeyhole, X } from "lucide-react"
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

const STORE_NAME = "Fernhill Market"

const ORDER_ITEMS = [
  { id: "sourdough", name: "Sourdough loaf, 800 g", quantity: 2, unitPriceCents: 680 },
  { id: "honey", name: "Wild honey, 340 g", quantity: 1, unitPriceCents: 1195 },
  { id: "oat-milk", name: "Oat milk, 1 L", quantity: 3, unitPriceCents: 295 },
]

const DELIVERY_FEE_CENTS = 495

const DECLINE = {
  title: "Your card was declined",
  cardLabel: "Visa ending 4242",
  reason: "Your bank declined this payment. The card may have insufficient funds or the details may not match your bank's records.",
  nextStep: "Try another card below. You have not been charged.",
}

const MIN_CARD_DIGITS = 12

const formatMoney = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  )

export default function CheckoutError() {
  const [dismissed, setDismissed] = useState(false)
  const [cardName, setCardName] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [cardNumberError, setCardNumberError] = useState<string | null>(null)

  const subtotalCents = ORDER_ITEMS.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  )
  const totalCents = subtotalCents + DELIVERY_FEE_CENTS
  const totalLabel = formatMoney(totalCents)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const digits = cardNumber.replace(/\D/g, "")
    if (digits.length < MIN_CARD_DIGITS) {
      setCardNumberError("Enter the full card number. It has at least 12 digits.")
      return
    }

    setCardNumberError(null)
    toast.info("Trying your new card")
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-4 text-foreground md:p-8">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold">Checkout</h1>
      </header>

      {!dismissed && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>{DECLINE.title}</AlertTitle>
          <AlertDescription>
            <p>
              {DECLINE.cardLabel}: {DECLINE.reason}
            </p>
            <p>{DECLINE.nextStep}</p>
          </AlertDescription>
          <AlertAction>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Dismiss"
              onClick={() => setDismissed(true)}
            >
              <X />
            </Button>
          </AlertAction>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-[1fr_20rem]">
        <Card>
          <CardHeader>
            <CardTitle>Payment</CardTitle>
            <CardDescription>
              Enter a different card to complete this order.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="card-name" className="text-sm font-medium">
                  Name on card
                </label>
                <Input
                  id="card-name"
                  type="text"
                  autoComplete="cc-name"
                  value={cardName}
                  onChange={(event) => setCardName(event.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="card-number" className="text-sm font-medium">
                  Card number
                </label>
                <Input
                  id="card-number"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  aria-invalid={cardNumberError !== null}
                  aria-describedby={
                    cardNumberError ? "card-number-error" : undefined
                  }
                  onChange={(event) => {
                    setCardNumber(event.target.value)
                    if (cardNumberError) setCardNumberError(null)
                  }}
                />
                {cardNumberError && (
                  <p id="card-number-error" className="text-sm text-destructive">
                    {cardNumberError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="card-expiry" className="text-sm font-medium">
                    Expiry date
                  </label>
                  <Input
                    id="card-expiry"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(event) => setExpiry(event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="card-cvc" className="text-sm font-medium">
                    Security code
                  </label>
                  <Input
                    id="card-cvc"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="3 digits"
                    value={cvc}
                    onChange={(event) => setCvc(event.target.value)}
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" size="lg" className="w-full">
                <LockKeyhole />
                Pay {totalLabel} with this card
              </Button>
              <p className="text-sm text-muted-foreground">
                Your card details are encrypted and are not stored.
              </p>
            </CardFooter>
          </form>
        </Card>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>Order summary</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ul className="flex flex-col gap-3">
              {ORDER_ITEMS.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 text-sm">
                  <span>
                    {item.name}
                    <span className="text-muted-foreground"> × {item.quantity}</span>
                  </span>
                  <span>{formatMoney(item.unitPriceCents * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatMoney(subtotalCents)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>{formatMoney(DELIVERY_FEE_CENTS)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                <span>Total</span>
                <span>{totalLabel}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
