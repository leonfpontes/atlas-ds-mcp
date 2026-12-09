import { useState, type FormEvent } from "react"
import { CreditCard, Save, Store, Truck } from "lucide-react"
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

const INITIAL_GENERAL = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.example",
  timeZone: "Europe/London",
}

const TIME_ZONES = [
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "Europe/Berlin", label: "Berlin (CET/CEST)" },
  { value: "America/New_York", label: "New York (ET)" },
  { value: "America/Chicago", label: "Chicago (CT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
]

const INITIAL_DELIVERY = {
  radiusKm: "8",
  minimumOrder: "15.00",
  deliveryFee: "3.50",
  offerPickup: true,
}

const PAYMENT_METHODS = [
  {
    id: "card",
    label: "Credit and debit cards",
    description: "Visa, Mastercard and Amex through the card processor.",
  },
  {
    id: "cash",
    label: "Cash on delivery",
    description: "Customers pay the driver when the order arrives.",
  },
  {
    id: "bank",
    label: "Bank transfer",
    description: "Customers pay by transfer before dispatch.",
  },
]

const INITIAL_PAYMENTS: Record<string, boolean> = {
  card: true,
  cash: true,
  bank: false,
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StoreSettingsScreen() {
  const [general, setGeneral] = useState(INITIAL_GENERAL)
  const [generalErrors, setGeneralErrors] = useState<{
    storeName?: string
    contactEmail?: string
  }>({})

  const [delivery, setDelivery] = useState(INITIAL_DELIVERY)
  const [deliveryErrors, setDeliveryErrors] = useState<{
    radiusKm?: string
    minimumOrder?: string
    deliveryFee?: string
  }>({})

  const [payments, setPayments] = useState(INITIAL_PAYMENTS)

  function handleSaveGeneral(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const errors: { storeName?: string; contactEmail?: string } = {}
    if (general.storeName.trim() === "") {
      errors.storeName = "Enter a store name."
    }
    if (!EMAIL_PATTERN.test(general.contactEmail.trim())) {
      errors.contactEmail = "Enter an email address such as name@example.com."
    }

    setGeneralErrors(errors)
    if (Object.keys(errors).length > 0) return

    toast.success("General settings saved")
  }

  function handleSaveDelivery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const errors: { radiusKm?: string; minimumOrder?: string; deliveryFee?: string } = {}
    const radius = Number(delivery.radiusKm)
    const minimum = Number(delivery.minimumOrder)
    const fee = Number(delivery.deliveryFee)

    if (delivery.radiusKm.trim() === "" || !Number.isFinite(radius) || radius <= 0) {
      errors.radiusKm = "Enter a delivery radius above 0 km."
    }
    if (delivery.minimumOrder.trim() === "" || !Number.isFinite(minimum) || minimum < 0) {
      errors.minimumOrder = "Enter an amount of 0 or more."
    }
    if (delivery.deliveryFee.trim() === "" || !Number.isFinite(fee) || fee < 0) {
      errors.deliveryFee = "Enter an amount of 0 or more."
    }

    setDeliveryErrors(errors)
    if (Object.keys(errors).length > 0) return

    toast.success("Delivery settings saved")
  }

  function handleSavePayments(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!Object.values(payments).some(Boolean)) {
      toast.error("Turn on at least one payment method")
      return
    }

    toast.success("Payment settings saved")
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-2xl font-semibold text-foreground">
          <Store className="size-6" aria-hidden="true" />
          Store settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Details about Fernhill Market that customers and staff see.
        </p>
      </header>

      <Tabs defaultValue="general" className="flex flex-col gap-6">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="delivery">Delivery</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General</CardTitle>
              <CardDescription>
                The name and contact details for your store.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSaveGeneral} noValidate>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="store-name" className="text-sm font-medium text-foreground">
                    Store name
                  </label>
                  <Input
                    id="store-name"
                    value={general.storeName}
                    aria-invalid={generalErrors.storeName ? true : undefined}
                    aria-describedby={generalErrors.storeName ? "store-name-error" : undefined}
                    onChange={(event) =>
                      setGeneral((prev) => ({ ...prev, storeName: event.target.value }))
                    }
                  />
                  {generalErrors.storeName && (
                    <p id="store-name-error" className="text-sm text-destructive">
                      {generalErrors.storeName}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
                    Contact email
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={general.contactEmail}
                    aria-invalid={generalErrors.contactEmail ? true : undefined}
                    aria-describedby={
                      generalErrors.contactEmail ? "contact-email-error" : undefined
                    }
                    onChange={(event) =>
                      setGeneral((prev) => ({ ...prev, contactEmail: event.target.value }))
                    }
                  />
                  {generalErrors.contactEmail && (
                    <p id="contact-email-error" className="text-sm text-destructive">
                      {generalErrors.contactEmail}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="time-zone" className="text-sm font-medium text-foreground">
                    Time zone
                  </label>
                  <Select
                    value={general.timeZone}
                    onValueChange={(value) =>
                      setGeneral((prev) => ({ ...prev, timeZone: value }))
                    }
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
                    Opening hours and order times use this zone.
                  </p>
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">
                  <Save aria-hidden="true" />
                  Save general settings
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="delivery">
          <Card>
            <CardHeader>
              <CardTitle>Delivery</CardTitle>
              <CardDescription>
                How far you deliver, what it costs and whether customers can collect.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSaveDelivery} noValidate>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="radius-km" className="text-sm font-medium text-foreground">
                    Delivery radius (km)
                  </label>
                  <Input
                    id="radius-km"
                    type="number"
                    min="0"
                    step="0.5"
                    value={delivery.radiusKm}
                    aria-invalid={deliveryErrors.radiusKm ? true : undefined}
                    aria-describedby={deliveryErrors.radiusKm ? "radius-km-error" : undefined}
                    onChange={(event) =>
                      setDelivery((prev) => ({ ...prev, radiusKm: event.target.value }))
                    }
                  />
                  {deliveryErrors.radiusKm && (
                    <p id="radius-km-error" className="text-sm text-destructive">
                      {deliveryErrors.radiusKm}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="minimum-order" className="text-sm font-medium text-foreground">
                    Minimum order (£)
                  </label>
                  <Input
                    id="minimum-order"
                    type="number"
                    min="0"
                    step="0.01"
                    value={delivery.minimumOrder}
                    aria-invalid={deliveryErrors.minimumOrder ? true : undefined}
                    aria-describedby={
                      deliveryErrors.minimumOrder ? "minimum-order-error" : undefined
                    }
                    onChange={(event) =>
                      setDelivery((prev) => ({ ...prev, minimumOrder: event.target.value }))
                    }
                  />
                  {deliveryErrors.minimumOrder && (
                    <p id="minimum-order-error" className="text-sm text-destructive">
                      {deliveryErrors.minimumOrder}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="delivery-fee" className="text-sm font-medium text-foreground">
                    Delivery fee (£)
                  </label>
                  <Input
                    id="delivery-fee"
                    type="number"
                    min="0"
                    step="0.01"
                    value={delivery.deliveryFee}
                    aria-invalid={deliveryErrors.deliveryFee ? true : undefined}
                    aria-describedby={
                      deliveryErrors.deliveryFee ? "delivery-fee-error" : undefined
                    }
                    onChange={(event) =>
                      setDelivery((prev) => ({ ...prev, deliveryFee: event.target.value }))
                    }
                  />
                  {deliveryErrors.deliveryFee && (
                    <p id="delivery-fee-error" className="text-sm text-destructive">
                      {deliveryErrors.deliveryFee}
                    </p>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox
                    id="offer-pickup"
                    checked={delivery.offerPickup}
                    onCheckedChange={(checked) =>
                      setDelivery((prev) => ({ ...prev, offerPickup: checked === true }))
                    }
                  />
                  <div className="flex flex-col gap-1">
                    <label htmlFor="offer-pickup" className="text-sm font-medium text-foreground">
                      Offer click and collect
                    </label>
                    <p className="text-sm text-muted-foreground">
                      Customers can pick up their order from the store.
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">
                  <Truck aria-hidden="true" />
                  Save delivery settings
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
              <CardDescription>
                Choose how customers can pay. Turn on at least one method.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSavePayments}>
              <CardContent className="flex flex-col gap-5">
                {PAYMENT_METHODS.map((method) => (
                  <div key={method.id} className="flex items-start gap-3">
                    <Checkbox
                      id={`payment-${method.id}`}
                      checked={payments[method.id] ?? false}
                      onCheckedChange={(checked) =>
                        setPayments((prev) => ({ ...prev, [method.id]: checked === true }))
                      }
                    />
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`payment-${method.id}`}
                        className="flex items-center gap-2 text-sm font-medium text-foreground"
                      >
                        <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                        {method.label}
                      </label>
                      <p className="text-sm text-muted-foreground">{method.description}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">
                  <Save aria-hidden="true" />
                  Save payment settings
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  )
}
