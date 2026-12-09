import { useState, type FormEvent } from "react"
import { CreditCard, Store, Truck } from "lucide-react"
import { toast } from "sonner"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster } from "@/components/ui/sonner"

const STORE_DEFAULTS = {
  name: "Fernhill Market",
  email: "hello@fernhillmarket.example",
  timeZone: "Pacific/Auckland",
}

const TIME_ZONES = [
  { value: "Pacific/Auckland", label: "Auckland (Pacific/Auckland)" },
  { value: "Australia/Sydney", label: "Sydney (Australia/Sydney)" },
  { value: "Europe/London", label: "London (Europe/London)" },
  { value: "America/New_York", label: "New York (America/New_York)" },
  { value: "America/Chicago", label: "Chicago (America/Chicago)" },
  { value: "America/Los_Angeles", label: "Los Angeles (America/Los_Angeles)" },
  { value: "UTC", label: "UTC" },
]

const DELIVERY_DEFAULTS = {
  deliveryFee: "4.50",
  freeDeliveryMinimum: "60.00",
  deliveryRadiusKm: "8",
}

const PAYMENT_DEFAULTS = {
  currency: "NZD",
  taxRate: "15",
  payoutEmail: "accounts@fernhillmarket.example",
}

const CURRENCIES = [
  { value: "NZD", label: "New Zealand dollar (NZD)" },
  { value: "AUD", label: "Australian dollar (AUD)" },
  { value: "USD", label: "US dollar (USD)" },
  { value: "GBP", label: "Pound sterling (GBP)" },
  { value: "EUR", label: "Euro (EUR)" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SettingsStorePage() {
  const [general, setGeneral] = useState(STORE_DEFAULTS)
  const [generalErrors, setGeneralErrors] = useState<{ email?: string }>({})
  const [delivery, setDelivery] = useState(DELIVERY_DEFAULTS)
  const [payments, setPayments] = useState(PAYMENT_DEFAULTS)
  const [paymentErrors, setPaymentErrors] = useState<{ payoutEmail?: string }>({})

  function saveGeneral(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = general.email.trim()
    if (!EMAIL_PATTERN.test(email)) {
      setGeneralErrors({ email: "Enter an email address such as hello@example.com." })
      return
    }
    setGeneralErrors({})
    setGeneral({ ...general, name: general.name.trim(), email })
    toast.success("General settings saved")
  }

  function saveDelivery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    toast.success("Delivery settings saved")
  }

  function savePayments(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const payoutEmail = payments.payoutEmail.trim()
    if (!EMAIL_PATTERN.test(payoutEmail)) {
      setPaymentErrors({ payoutEmail: "Enter an email address such as accounts@example.com." })
      return
    }
    setPaymentErrors({})
    setPayments({ ...payments, payoutEmail })
    toast.success("Payment settings saved")
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Store settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage how {general.name} appears to customers and how orders are delivered and paid.
        </p>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">
            <Store aria-hidden="true" />
            General
          </TabsTrigger>
          <TabsTrigger value="delivery">
            <Truck aria-hidden="true" />
            Delivery
          </TabsTrigger>
          <TabsTrigger value="payments">
            <CreditCard aria-hidden="true" />
            Payments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <form onSubmit={saveGeneral} noValidate>
            <Card>
              <CardHeader>
                <CardTitle>General</CardTitle>
                <CardDescription>
                  The name and contact details shown to customers and on receipts.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="store-name" className="text-sm font-medium text-foreground">
                    Store name
                  </label>
                  <Input
                    id="store-name"
                    name="storeName"
                    type="text"
                    value={general.name}
                    onChange={(event) => setGeneral({ ...general, name: event.target.value })}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
                    Contact email
                  </label>
                  <Input
                    id="contact-email"
                    name="contactEmail"
                    type="email"
                    value={general.email}
                    aria-invalid={generalErrors.email ? true : undefined}
                    aria-describedby={generalErrors.email ? "contact-email-error" : undefined}
                    onChange={(event) => setGeneral({ ...general, email: event.target.value })}
                  />
                  {generalErrors.email && (
                    <p id="contact-email-error" className="text-sm text-destructive">
                      {generalErrors.email}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="time-zone" className="text-sm font-medium text-foreground">
                    Time zone
                  </label>
                  <Select
                    value={general.timeZone}
                    onValueChange={(value) => setGeneral({ ...general, timeZone: value })}
                  >
                    <SelectTrigger id="time-zone" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_ZONES.map((zone) => (
                        <SelectItem key={zone.value} value={zone.value}>
                          {zone.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Opening hours and order cut-off times use this zone.
                  </p>
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">Save general settings</Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>

        <TabsContent value="delivery">
          <form onSubmit={saveDelivery} noValidate>
            <Card>
              <CardHeader>
                <CardTitle>Delivery</CardTitle>
                <CardDescription>
                  Set what customers pay for delivery and how far you deliver.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="delivery-fee" className="text-sm font-medium text-foreground">
                    Delivery fee
                  </label>
                  <Input
                    id="delivery-fee"
                    name="deliveryFee"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={delivery.deliveryFee}
                    onChange={(event) =>
                      setDelivery({ ...delivery, deliveryFee: event.target.value })
                    }
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="free-delivery-minimum"
                    className="text-sm font-medium text-foreground"
                  >
                    Free delivery from
                  </label>
                  <Input
                    id="free-delivery-minimum"
                    name="freeDeliveryMinimum"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={delivery.freeDeliveryMinimum}
                    onChange={(event) =>
                      setDelivery({ ...delivery, freeDeliveryMinimum: event.target.value })
                    }
                  />
                  <p className="text-sm text-muted-foreground">
                    Orders at or above this subtotal ship without the delivery fee.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="delivery-radius" className="text-sm font-medium text-foreground">
                    Delivery radius (km)
                  </label>
                  <Input
                    id="delivery-radius"
                    name="deliveryRadiusKm"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1"
                    value={delivery.deliveryRadiusKm}
                    onChange={(event) =>
                      setDelivery({ ...delivery, deliveryRadiusKm: event.target.value })
                    }
                  />
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">Save delivery settings</Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>

        <TabsContent value="payments">
          <form onSubmit={savePayments} noValidate>
            <Card>
              <CardHeader>
                <CardTitle>Payments</CardTitle>
                <CardDescription>
                  Currency, tax and the address that receives payouts.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="currency" className="text-sm font-medium text-foreground">
                    Currency
                  </label>
                  <Select
                    value={payments.currency}
                    onValueChange={(value) => setPayments({ ...payments, currency: value })}
                  >
                    <SelectTrigger id="currency" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="tax-rate" className="text-sm font-medium text-foreground">
                    Tax rate (%)
                  </label>
                  <Input
                    id="tax-rate"
                    name="taxRate"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="100"
                    step="0.01"
                    value={payments.taxRate}
                    onChange={(event) => setPayments({ ...payments, taxRate: event.target.value })}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="payout-email" className="text-sm font-medium text-foreground">
                    Payout email
                  </label>
                  <Input
                    id="payout-email"
                    name="payoutEmail"
                    type="email"
                    value={payments.payoutEmail}
                    aria-invalid={paymentErrors.payoutEmail ? true : undefined}
                    aria-describedby={
                      paymentErrors.payoutEmail ? "payout-email-error" : undefined
                    }
                    onChange={(event) =>
                      setPayments({ ...payments, payoutEmail: event.target.value })
                    }
                  />
                  {paymentErrors.payoutEmail && (
                    <p id="payout-email-error" className="text-sm text-destructive">
                      {paymentErrors.payoutEmail}
                    </p>
                  )}
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">Save payment settings</Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>
      </Tabs>

      <Toaster />
    </div>
  )
}
