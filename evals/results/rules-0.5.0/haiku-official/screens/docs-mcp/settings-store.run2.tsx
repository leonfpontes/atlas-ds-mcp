import { useState, type FormEvent } from "react"
import { Save, Store, Truck, CreditCard } from "lucide-react"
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

const TIME_ZONES = [
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Asia/Tokyo",
  "Australia/Sydney",
] as const

const DELIVERY_WINDOWS = [
  { value: "same-day", label: "Same day" },
  { value: "next-day", label: "Next day" },
  { value: "scheduled", label: "Scheduled slot" },
] as const

const PAYMENT_PROVIDERS = [
  { value: "stripe", label: "Stripe" },
  { value: "adyen", label: "Adyen" },
  { value: "paypal", label: "PayPal" },
] as const

const CURRENCIES = ["GBP", "EUR", "USD"] as const

const INITIAL_GENERAL = {
  name: "Fernhill Market",
  email: "hello@fernhillmarket.com",
  timeZone: "Europe/London",
}

const INITIAL_DELIVERY = {
  minimumOrder: "25.00",
  deliveryFee: "3.50",
  deliveryWindow: "same-day",
  radiusKm: "8",
}

const INITIAL_PAYMENTS = {
  provider: "stripe",
  currency: "GBP",
  statementDescriptor: "FERNHILL MARKET",
}

export default function StoreSettingsPage() {
  const [general, setGeneral] = useState(INITIAL_GENERAL)
  const [delivery, setDelivery] = useState(INITIAL_DELIVERY)
  const [payments, setPayments] = useState(INITIAL_PAYMENTS)

  const [generalErrors, setGeneralErrors] = useState<{ name?: string; email?: string }>({})

  const handleGeneralSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors: { name?: string; email?: string } = {}
    if (!general.name.trim()) {
      errors.name = "Enter a store name."
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(general.email)) {
      errors.email = "Enter an email address such as hello@example.com."
    }
    setGeneralErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }
    toast.success("General settings saved")
  }

  const handleDeliverySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    toast.success("Delivery settings saved")
  }

  const handlePaymentsSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    toast.success("Payment settings saved")
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 bg-background p-6 text-foreground">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Store settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage how Fernhill Market appears to customers and how orders reach them.
        </p>
      </header>

      <Tabs defaultValue="general" className="w-full">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="delivery">Delivery</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="size-4 text-muted-foreground" aria-hidden="true" />
                General
              </CardTitle>
              <CardDescription>
                The name and contact details customers see on receipts and emails.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleGeneralSubmit} noValidate>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="store-name" className="text-sm font-medium">
                    Store name
                  </label>
                  <Input
                    id="store-name"
                    value={general.name}
                    aria-invalid={Boolean(generalErrors.name)}
                    aria-describedby={generalErrors.name ? "store-name-error" : undefined}
                    onChange={(event) => {
                      setGeneral({ ...general, name: event.target.value })
                    }}
                  />
                  {generalErrors.name ? (
                    <p id="store-name-error" className="text-sm text-destructive">
                      {generalErrors.name}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="text-sm font-medium">
                    Contact email
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={general.email}
                    aria-invalid={Boolean(generalErrors.email)}
                    aria-describedby={
                      generalErrors.email ? "contact-email-error" : "contact-email-hint"
                    }
                    onChange={(event) => {
                      setGeneral({ ...general, email: event.target.value })
                    }}
                  />
                  {generalErrors.email ? (
                    <p id="contact-email-error" className="text-sm text-destructive">
                      {generalErrors.email}
                    </p>
                  ) : (
                    <p id="contact-email-hint" className="text-sm text-muted-foreground">
                      Customers reply to this address.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="time-zone" className="text-sm font-medium">
                    Time zone
                  </label>
                  <Select
                    value={general.timeZone}
                    onValueChange={(value) => {
                      setGeneral({ ...general, timeZone: value })
                    }}
                  >
                    <SelectTrigger id="time-zone" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_ZONES.map((zone) => (
                        <SelectItem key={zone} value={zone}>
                          {zone}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Opening hours and delivery windows use this time zone.
                  </p>
                </div>
              </CardContent>
              <CardFooter className="justify-end border-t">
                <Button type="submit">
                  <Save aria-hidden="true" />
                  Save general settings
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="delivery" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="size-4 text-muted-foreground" aria-hidden="true" />
                Delivery
              </CardTitle>
              <CardDescription>
                The minimum order, fee and area for home delivery.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleDeliverySubmit}>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="minimum-order" className="text-sm font-medium">
                    Minimum order (£)
                  </label>
                  <Input
                    id="minimum-order"
                    inputMode="decimal"
                    value={delivery.minimumOrder}
                    onChange={(event) => {
                      setDelivery({ ...delivery, minimumOrder: event.target.value })
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="delivery-fee" className="text-sm font-medium">
                    Delivery fee (£)
                  </label>
                  <Input
                    id="delivery-fee"
                    inputMode="decimal"
                    value={delivery.deliveryFee}
                    onChange={(event) => {
                      setDelivery({ ...delivery, deliveryFee: event.target.value })
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="delivery-window" className="text-sm font-medium">
                    Delivery window
                  </label>
                  <Select
                    value={delivery.deliveryWindow}
                    onValueChange={(value) => {
                      setDelivery({ ...delivery, deliveryWindow: value })
                    }}
                  >
                    <SelectTrigger id="delivery-window" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DELIVERY_WINDOWS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="delivery-radius" className="text-sm font-medium">
                    Delivery radius (km)
                  </label>
                  <Input
                    id="delivery-radius"
                    type="number"
                    min={0}
                    value={delivery.radiusKm}
                    onChange={(event) => {
                      setDelivery({ ...delivery, radiusKm: event.target.value })
                    }}
                  />
                </div>
              </CardContent>
              <CardFooter className="justify-end border-t">
                <Button type="submit">
                  <Save aria-hidden="true" />
                  Save delivery settings
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                Payments
              </CardTitle>
              <CardDescription>
                The payment provider, currency and the text on customer card statements.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handlePaymentsSubmit}>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="payment-provider" className="text-sm font-medium">
                    Payment provider
                  </label>
                  <Select
                    value={payments.provider}
                    onValueChange={(value) => {
                      setPayments({ ...payments, provider: value })
                    }}
                  >
                    <SelectTrigger id="payment-provider" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAYMENT_PROVIDERS.map((provider) => (
                        <SelectItem key={provider.value} value={provider.value}>
                          {provider.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="currency" className="text-sm font-medium">
                    Currency
                  </label>
                  <Select
                    value={payments.currency}
                    onValueChange={(value) => {
                      setPayments({ ...payments, currency: value })
                    }}
                  >
                    <SelectTrigger id="currency" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency} value={currency}>
                          {currency}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <label htmlFor="statement-descriptor" className="text-sm font-medium">
                    Statement descriptor
                  </label>
                  <Input
                    id="statement-descriptor"
                    maxLength={22}
                    value={payments.statementDescriptor}
                    aria-describedby="statement-descriptor-hint"
                    onChange={(event) => {
                      setPayments({ ...payments, statementDescriptor: event.target.value })
                    }}
                  />
                  <p id="statement-descriptor-hint" className="text-sm text-muted-foreground">
                    Up to 22 characters. Shown on the customer's card statement.
                  </p>
                </div>
              </CardContent>
              <CardFooter className="justify-end border-t">
                <Button type="submit">
                  <Save aria-hidden="true" />
                  Save payment settings
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>

      <Toaster position="bottom-right" />
    </main>
  )
}
