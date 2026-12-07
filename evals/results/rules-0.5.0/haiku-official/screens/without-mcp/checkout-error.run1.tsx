import { useState, type FormEvent } from "react"
import { AlertCircle, CreditCard, Loader2, Lock, ShoppingBag } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

const ORDER_ITEMS = [
  { id: "sku-1", name: "Heirloom tomatoes", detail: "1 kg, local", quantity: 2, unitPrice: 450 },
  { id: "sku-2", name: "Sourdough loaf", detail: "Country style", quantity: 1, unitPrice: 690 },
  { id: "sku-3", name: "Free-range eggs", detail: "Dozen, medium", quantity: 1, unitPrice: 525 },
  { id: "sku-4", name: "Oat milk", detail: "1 L, unsweetened", quantity: 3, unitPrice: 310 },
]

const SHIPPING_FEE = 495
const TAX_RATE = 0.08
const DECLINED_CARD_LAST4 = "4417"
const DECLINE_REASON = "Your bank declined this payment. No money was taken from your account."
const DECLINE_CODE = "card_declined_insufficient_funds"

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

type CardForm = {
  name: string
  number: string
  expiry: string
  cvc: string
}

const EMPTY_FORM: CardForm = { name: "", number: "", expiry: "", cvc: "" }

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim()
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

function validate(form: CardForm): Partial<Record<keyof CardForm, string>> {
  const errors: Partial<Record<keyof CardForm, string>> = {}
  if (!form.name.trim()) errors.name = "Enter the name on the card."
  if (form.number.replace(/\s/g, "").length < 15) errors.number = "Enter a valid card number."
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry)) errors.expiry = "Use MM/YY."
  if (!/^\d{3,4}$/.test(form.cvc)) errors.cvc = "Enter the security code."
  return errors
}

export default function CheckoutDeclinedPaymentScreen() {
  const [form, setForm] = useState<CardForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof CardForm, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const subtotal = ORDER_ITEMS.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const tax = Math.round(subtotal * TAX_RATE)
  const total = subtotal + SHIPPING_FEE + tax

  const updateField = (field: keyof CardForm, value: string) => {
    const formatted =
      field === "number" ? formatCardNumber(value) :
      field === "expiry" ? formatExpiry(value) :
      field === "cvc" ? value.replace(/\D/g, "").slice(0, 4) :
      value
    setForm((prev) => ({ ...prev, [field]: formatted }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the highlighted card details.")
      return
    }

    setIsSubmitting(true)
    window.setTimeout(() => {
      setIsSubmitting(false)
      toast.success("Payment submitted. We are confirming your order.")
    }, 1200)
  }

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-10">
      <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[1fr_380px]">
        <section className="flex flex-col gap-6">
          <header className="flex flex-col gap-1">
            <p className="text-sm font-medium text-muted-foreground">Fernhill Market</p>
            <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
          </header>

          <Alert variant="destructive" role="alert">
            <AlertCircle className="size-4" />
            <AlertTitle>Payment declined</AlertTitle>
            <AlertDescription className="flex flex-col gap-2">
              <p>{DECLINE_REASON}</p>
              <p className="text-xs opacity-80">
                Card ending in {DECLINED_CARD_LAST4} · Reference {DECLINE_CODE}
              </p>
            </AlertDescription>
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-5" aria-hidden="true" />
                Try another card
              </CardTitle>
              <CardDescription>
                Your order is saved. Enter a different card to complete your purchase.
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit} noValidate>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="card-name">Name on card</Label>
                  <Input
                    id="card-name"
                    autoComplete="cc-name"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "card-name-error" : undefined}
                  />
                  {errors.name && (
                    <p id="card-name-error" className="text-sm text-destructive">{errors.name}</p>
                  )}
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="card-number">Card number</Label>
                  <Input
                    id="card-number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    value={form.number}
                    onChange={(e) => updateField("number", e.target.value)}
                    aria-invalid={Boolean(errors.number)}
                    aria-describedby={errors.number ? "card-number-error" : undefined}
                  />
                  {errors.number && (
                    <p id="card-number-error" className="text-sm text-destructive">{errors.number}</p>
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="card-expiry">Expiry</Label>
                  <Input
                    id="card-expiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={form.expiry}
                    onChange={(e) => updateField("expiry", e.target.value)}
                    aria-invalid={Boolean(errors.expiry)}
                    aria-describedby={errors.expiry ? "card-expiry-error" : undefined}
                  />
                  {errors.expiry && (
                    <p id="card-expiry-error" className="text-sm text-destructive">{errors.expiry}</p>
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="card-cvc">Security code</Label>
                  <Input
                    id="card-cvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="CVC"
                    value={form.cvc}
                    onChange={(e) => updateField("cvc", e.target.value)}
                    aria-invalid={Boolean(errors.cvc)}
                    aria-describedby={errors.cvc ? "card-cvc-error" : undefined}
                  />
                  {errors.cvc && (
                    <p id="card-cvc-error" className="text-sm text-destructive">{errors.cvc}</p>
                  )}
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-3">
                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      Processing payment
                    </>
                  ) : (
                    <>Pay {currency.format(total / 100)}</>
                  )}
                </Button>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Lock className="size-3" aria-hidden="true" />
                  Payments are encrypted and processed securely.
                </p>
              </CardFooter>
            </form>
          </Card>
        </section>

        <aside>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <ShoppingBag className="size-5" aria-hidden="true" />
                  Order summary
                </span>
                <Badge variant="secondary">{ORDER_ITEMS.length} items</Badge>
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <ul className="flex flex-col gap-3">
                {ORDER_ITEMS.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
                    <div className="flex flex-col">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-muted-foreground">
                        {item.detail} · Qty {item.quantity}
                      </span>
                    </div>
                    <span className="tabular-nums">
                      {currency.format((item.unitPrice * item.quantity) / 100)}
                    </span>
                  </li>
                ))}
              </ul>

              <Separator />

              <dl className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="tabular-nums">{currency.format(subtotal / 100)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Delivery</dt>
                  <dd className="tabular-nums">{currency.format(SHIPPING_FEE / 100)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd className="tabular-nums">{currency.format(tax / 100)}</dd>
                </div>
              </dl>

              <Separator />

              <div className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{currency.format(total / 100)}</span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </main>
  )
}
