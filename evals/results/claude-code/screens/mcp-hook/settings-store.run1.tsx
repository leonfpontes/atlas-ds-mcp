import { useState, type FormEvent } from "react"
import { CreditCard, Store, Truck } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const STORE_DEFAULTS = {
  name: "Fernhill Market",
  email: "hello@fernhillmarket.example",
  timeZone: "Europe/London",
}

const TIME_ZONES = [
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Berlin", label: "Berlin (CET/CEST)" },
  { value: "America/New_York", label: "New York (ET)" },
  { value: "America/Chicago", label: "Chicago (CT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
]

const DELIVERY_DEFAULTS = {
  fee: "4.50",
  freeOver: "40.00",
  window: "same-day",
}

const DELIVERY_WINDOWS = [
  { value: "same-day", label: "Same day" },
  { value: "next-day", label: "Next day" },
  { value: "two-days", label: "Within two days" },
]

const PAYMENT_METHODS = [
  { id: "card", label: "Credit and debit cards", enabled: true },
  { id: "cash", label: "Cash on delivery", enabled: true },
  { id: "bank", label: "Bank transfer", enabled: false },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SettingsStorePage() {
  // General
  const [storeName, setStoreName] = useState(STORE_DEFAULTS.name)
  const [contactEmail, setContactEmail] = useState(STORE_DEFAULTS.email)
  const [timeZone, setTimeZone] = useState(STORE_DEFAULTS.timeZone)
  const [emailError, setEmailError] = useState<string | null>(null)

  // Delivery
  const [deliveryFee, setDeliveryFee] = useState(DELIVERY_DEFAULTS.fee)
  const [freeOver, setFreeOver] = useState(DELIVERY_DEFAULTS.freeOver)
  const [deliveryWindow, setDeliveryWindow] = useState(DELIVERY_DEFAULTS.window)

  // Payments
  const [methods, setMethods] = useState<Record<string, boolean>>(
    Object.fromEntries(PAYMENT_METHODS.map((method) => [method.id, method.enabled]))
  )

  function handleGeneralSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!storeName.trim()) {
      toast.error("Enter a store name")
      return
    }
    if (!EMAIL_PATTERN.test(contactEmail.trim())) {
      setEmailError("Enter an email address like name@example.com")
      return
    }
    setEmailError(null)
    toast.success("General settings saved")
  }

  function handleDeliverySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fee = Number(deliveryFee)
    const threshold = Number(freeOver)
    if (Number.isNaN(fee) || fee < 0 || Number.isNaN(threshold) || threshold < 0) {
      toast.error("Delivery amounts must be zero or more")
      return
    }
    toast.success("Delivery settings saved")
  }

  function handlePaymentsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const anyEnabled = Object.values(methods).some(Boolean)
    if (!anyEnabled) {
      toast.error("Turn on at least one payment method")
      return
    }
    toast.success("Payment settings saved")
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Store settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage how {STORE_DEFAULTS.name} appears to customers and how orders are delivered and paid.
        </p>
      </header>

      <Tabs defaultValue="general" className="flex flex-col gap-6">
        <TabsList>
          <TabsTrigger value="general" className="gap-2">
            <Store className="size-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="delivery" className="gap-2">
            <Truck className="size-4" />
            Delivery
          </TabsTrigger>
          <TabsTrigger value="payments" className="gap-2">
            <CreditCard className="size-4" />
            Payments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <form onSubmit={handleGeneralSubmit} noValidate>
              <CardHeader>
                <CardTitle>General</CardTitle>
                <CardDescription>Your store name, the address customers write to, and your local time zone.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="store-name" className="text-sm font-medium text-foreground">
                    Store name
                  </label>
                  <Input
                    id="store-name"
                    value={storeName}
                    onChange={(event) => setStoreName(event.target.value)}
                    autoComplete="organization"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
                    Contact email
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(event) => {
                      setContactEmail(event.target.value)
                      if (emailError) setEmailError(null)
                    }}
                    aria-invalid={emailError ? true : undefined}
                    aria-describedby={emailError ? "contact-email-error" : "contact-email-hint"}
                    autoComplete="email"
                  />
                  {emailError ? (
                    <p id="contact-email-error" className="text-sm text-destructive">
                      {emailError}
                    </p>
                  ) : (
                    <p id="contact-email-hint" className="text-sm text-muted-foreground">
                      Customers and order emails are sent from this address.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="time-zone" className="text-sm font-medium text-foreground">
                    Time zone
                  </label>
                  <Select value={timeZone} onValueChange={setTimeZone}>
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
                  <p className="text-sm text-muted-foreground">Used for opening hours and delivery windows.</p>
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">Save general settings</Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="delivery">
          <Card>
            <form onSubmit={handleDeliverySubmit} noValidate>
              <CardHeader>
                <CardTitle>Delivery</CardTitle>
                <CardDescription>What customers pay for delivery and when their order arrives.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="delivery-fee" className="text-sm font-medium text-foreground">
                      Delivery fee
                    </label>
                    <Input
                      id="delivery-fee"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.01"
                      value={deliveryFee}
                      onChange={(event) => setDeliveryFee(event.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="free-over" className="text-sm font-medium text-foreground">
                      Free delivery over
                    </label>
                    <Input
                      id="free-over"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.01"
                      value={freeOver}
                      onChange={(event) => setFreeOver(event.target.value)}
                      aria-describedby="free-over-hint"
                    />
                  </div>
                </div>
                <p id="free-over-hint" className="-mt-3 text-sm text-muted-foreground">
                  Orders at or above this amount ship without the delivery fee. Set 0 to always waive it.
                </p>

                <div className="flex flex-col gap-2">
                  <label htmlFor="delivery-window" className="text-sm font-medium text-foreground">
                    Delivery window
                  </label>
                  <Select value={deliveryWindow} onValueChange={setDeliveryWindow}>
                    <SelectTrigger id="delivery-window" className="w-full sm:w-72">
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
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">Save delivery settings</Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <form onSubmit={handlePaymentsSubmit} noValidate>
              <CardHeader>
                <CardTitle>Payments</CardTitle>
                <CardDescription>Choose which payment methods customers can use at checkout.</CardDescription>
              </CardHeader>
              <CardContent>
                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium text-foreground">Payment methods</legend>
                  {PAYMENT_METHODS.map((method) => (
                    <label
                      key={method.id}
                      className="flex min-h-10 items-center gap-3 text-sm text-foreground"
                    >
                      <Checkbox
                        checked={methods[method.id] ?? false}
                        onCheckedChange={(checked) =>
                          setMethods((current) => ({ ...current, [method.id]: checked === true }))
                        }
                      />
                      {method.label}
                    </label>
                  ))}
                </fieldset>
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">Save payment settings</Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
