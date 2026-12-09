import { useState, type FormEvent } from "react"
import { ArrowLeft, CircleAlert, CreditCard, Lock } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type OrderItem = {
  id: string
  name: string
  quantity: number
  unitPriceCents: number
}

type FieldKey = "cardholder" | "cardNumber" | "expiry" | "cvc"

type FormErrors = Partial<Record<FieldKey, string>>

const ORDER_ITEMS: OrderItem[] = [
  { id: "bread", name: "Country sourdough loaf", quantity: 1, unitPriceCents: 520 },
  { id: "eggs", name: "Free-range eggs, 12 pack", quantity: 2, unitPriceCents: 640 },
  { id: "cider", name: "Fernhill apple cider, 1 L", quantity: 3, unitPriceCents: 385 },
  { id: "greens", name: "Seasonal greens box", quantity: 1, unitPriceCents: 1450 },
]

const DELIVERY_CENTS = 600
const TAX_RATE = 0.08

const DECLINED_CARD = {
  brand: "Visa",
  lastFour: "1186",
}

const DECLINE_DETAILS = {
  reason: "Your bank declined this payment.",
  code: "card_declined",
  nextStep:
    "No money was taken from this card. Check the card details, or use a different card.",
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const formatCents = (cents: number) => currency.format(cents / 100)

const validateForm = (values: Record<FieldKey, string>): FormErrors => {
  const errors: FormErrors = {}
  const digits = values.cardNumber.replace(/\s/g, "")

  if (values.cardholder.trim() === "") {
    errors.cardholder = "Enter the name as it appears on the card."
  }
  if (!/^\d{13,19}$/.test(digits)) {
    errors.cardNumber = "Enter a card number with 13 to 19 digits."
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.expiry.trim())) {
    errors.expiry = "Enter the expiry date as MM/YY."
  }
  if (!/^\d{3,4}$/.test(values.cvc.trim())) {
    errors.cvc = "Enter the 3 or 4 digit security code."
  }

  return errors
}

export default function DeclinedPaymentCheckout() {
  const [values, setValues] = useState<Record<FieldKey, string>>({
    cardholder: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
  })
  const [errors, setErrors] = useState<FormErrors>({})

  const subtotalCents = ORDER_ITEMS.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  )
  const taxCents = Math.round(subtotalCents * TAX_RATE)
  const totalCents = subtotalCents + DELIVERY_CENTS + taxCents

  const updateField = (key: FieldKey, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateForm(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    toast.success("New card submitted", {
      description: `We are checking it with your bank. You will be charged ${formatCents(totalCents)}.`,
    })
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Toaster />

      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-6 flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <section aria-labelledby="payment-heading" className="flex flex-col gap-6">
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Payment declined</AlertTitle>
              <AlertDescription>
                <p>{DECLINE_DETAILS.reason}</p>
                <p>{DECLINE_DETAILS.nextStep}</p>
                <p className="text-xs">
                  Reference: {DECLINE_DETAILS.code} · {DECLINED_CARD.brand} ending{" "}
                  {DECLINED_CARD.lastFour}
                </p>
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle id="payment-heading">Try another card</CardTitle>
                <CardDescription>
                  Enter the details of a different card. Your order is saved.
                </CardDescription>
              </CardHeader>

              <form onSubmit={handleSubmit} noValidate>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="cardholder" className="text-sm font-medium">
                      Name on card
                    </label>
                    <Input
                      id="cardholder"
                      name="cardholder"
                      autoComplete="cc-name"
                      value={values.cardholder}
                      aria-invalid={Boolean(errors.cardholder)}
                      aria-describedby={errors.cardholder ? "cardholder-error" : undefined}
                      onChange={(event) => updateField("cardholder", event.target.value)}
                    />
                    {errors.cardholder && (
                      <p id="cardholder-error" className="text-sm text-destructive">
                        {errors.cardholder}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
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
                      aria-invalid={Boolean(errors.cardNumber)}
                      aria-describedby={errors.cardNumber ? "card-number-error" : undefined}
                      onChange={(event) => updateField("cardNumber", event.target.value)}
                    />
                    {errors.cardNumber && (
                      <p id="card-number-error" className="text-sm text-destructive">
                        {errors.cardNumber}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="expiry" className="text-sm font-medium">
                        Expiry date
                      </label>
                      <Input
                        id="expiry"
                        name="expiry"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="MM/YY"
                        value={values.expiry}
                        aria-invalid={Boolean(errors.expiry)}
                        aria-describedby={errors.expiry ? "expiry-error" : undefined}
                        onChange={(event) => updateField("expiry", event.target.value)}
                      />
                      {errors.expiry && (
                        <p id="expiry-error" className="text-sm text-destructive">
                          {errors.expiry}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="cvc" className="text-sm font-medium">
                        Security code
                      </label>
                      <Input
                        id="cvc"
                        name="cvc"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="123"
                        value={values.cvc}
                        aria-invalid={Boolean(errors.cvc)}
                        aria-describedby={errors.cvc ? "cvc-error" : undefined}
                        onChange={(event) => updateField("cvc", event.target.value)}
                      />
                      {errors.cvc && (
                        <p id="cvc-error" className="text-sm text-destructive">
                          {errors.cvc}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <Button variant="ghost" asChild>
                    <a href="#cart">
                      <ArrowLeft />
                      Back to cart
                    </a>
                  </Button>
                  <Button type="submit" size="lg" className="w-full sm:w-auto">
                    <CreditCard />
                    Pay {formatCents(totalCents)}
                  </Button>
                </CardFooter>
              </form>
            </Card>

            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="size-4" aria-hidden="true" />
              Card details are sent encrypted to your bank and are not stored by Fernhill Market.
            </p>
          </section>

          <aside aria-labelledby="summary-heading">
            <Card>
              <CardHeader>
                <CardTitle id="summary-heading">Order summary</CardTitle>
                <CardDescription>
                  <Badge variant="outline">Order saved</Badge>
                </CardDescription>
              </CardHeader>

              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ORDER_ITEMS.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <span className="block">{item.name}</span>
                          <span className="text-xs text-muted-foreground">
                            Qty {item.quantity} × {formatCents(item.unitPriceCents)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCents(item.unitPriceCents * item.quantity)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell className="text-muted-foreground">Subtotal</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCents(subtotalCents)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-muted-foreground">Delivery</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCents(DELIVERY_CENTS)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-muted-foreground">Tax</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCents(taxCents)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">Total</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatCents(totalCents)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  )
}
