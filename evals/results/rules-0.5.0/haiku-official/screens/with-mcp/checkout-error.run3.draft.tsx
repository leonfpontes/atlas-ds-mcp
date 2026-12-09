import { useState } from "react"
import { CircleAlert, CreditCard, Lock } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const ORDER_ITEMS = [
  { id: "honey", name: "Wildflower honey, 340 g", quantity: 2, price: "$13.00" },
  { id: "sourdough", name: "Sourdough loaf", quantity: 1, price: "$5.25" },
  { id: "eggs", name: "Free-range eggs, 12 pack", quantity: 1, price: "$4.80" },
  { id: "oat-milk", name: "Oat milk, 1 L", quantity: 2, price: "$4.20" },
]

const ORDER_TOTALS = [
  { label: "Subtotal", value: "$27.25" },
  { label: "Delivery", value: "$3.95" },
]

const ORDER_TOTAL = "$31.20"

const DECLINED_AMOUNT = "$31.20"
const DECLINED_CARD_END = "4417"

export default function CheckoutPaymentDeclined() {
  const [cardNumber, setCardNumber] = useState("")

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    toast("Trying the new card…")
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-6">
          <p className="text-sm text-muted-foreground">Fernhill Market · Step 2 of 3</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Payment</h1>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <section className="flex flex-col gap-6">
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Your card was declined</AlertTitle>
              <AlertDescription>
                <p>
                  Your bank declined the payment of {DECLINED_AMOUNT} on the card ending in{" "}
                  {DECLINED_CARD_END}. No money was taken from your account.
                </p>
                <p>
                  Check the card details, or try another card. Your order is still reserved for 15 minutes.
                </p>
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle>Try another card</CardTitle>
                <CardDescription>Enter the details of a card you want to use for this order.</CardDescription>
              </CardHeader>
              <form onSubmit={handleSubmit}>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2 sm:col-span-2">
                    <label htmlFor="card-number" className="text-sm font-medium">
                      Card number
                    </label>
                    <div className="relative">
                      <CreditCard
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      />
                      <Input
                        id="card-number"
                        name="cardNumber"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        placeholder="1234 1234 1234 1234"
                        value={cardNumber}
                        onChange={(event) => setCardNumber(event.target.value)}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-2 sm:col-span-2">
                    <label htmlFor="name-on-card" className="text-sm font-medium">
                      Name on card
                    </label>
                    <Input id="name-on-card" name="nameOnCard" type="text" autoComplete="cc-name" required />
                  </div>

                  <div className="grid gap-2">
                    <label htmlFor="expiry" className="text-sm font-medium">
                      Expiry date
                    </label>
                    <Input
                      id="expiry"
                      name="expiry"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <label htmlFor="cvc" className="text-sm font-medium">
                      Security code
                    </label>
                    <Input
                      id="cvc"
                      name="cvc"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="3 or 4 digits"
                      required
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                  <Button type="submit" size="lg" className="w-full">
                    <Lock aria-hidden="true" />
                    Pay {ORDER_TOTAL}
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    Your card details are encrypted and never stored on this device.
                  </p>
                </CardFooter>
              </form>
            </Card>
          </section>

          <aside>
            <Card>
              <CardHeader>
                <CardTitle>Order summary</CardTitle>
                <CardDescription>3 items from Fernhill Market</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <ul className="flex flex-col gap-3">
                  {ORDER_ITEMS.map((item) => (
                    <li key={item.id} className="flex items-start justify-between gap-4 text-sm">
                      <span>
                        {item.name}
                        <span className="text-muted-foreground"> × {item.quantity}</span>
                      </span>
                      <span className="shrink-0 tabular-nums">{item.price}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
                  {ORDER_TOTALS.map((row) => (
                    <div key={row.label} className="flex justify-between">
                      <span className="text-muted-foreground">{row.label}</span>
                      <span className="tabular-nums">{row.value}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                    <span>Total</span>
                    <span className="tabular-nums">{ORDER_TOTAL}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  )
}
