import { useState } from "react"
import { CreditCard, Mail, Store, Truck, Clock, Wallet } from "lucide-react"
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
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const TIME_ZONES = [
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "Europe/Berlin", label: "Berlin (CET/CEST)" },
  { value: "America/New_York", label: "New York (EST/EDT)" },
  { value: "America/Chicago", label: "Chicago (CST/CDT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PST/PDT)" },
  { value: "Asia/Singapore", label: "Singapore (SGT)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
]

const INITIAL_GENERAL = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.com",
  timeZone: "Europe/London",
}

const INITIAL_DELIVERY = {
  deliveryEnabled: true,
  pickupEnabled: true,
  radiusKm: "8",
  minimumOrder: "15.00",
  deliveryFee: "2.99",
  freeDeliveryThreshold: "40.00",
}

const INITIAL_PAYMENTS = {
  cardEnabled: true,
  cashEnabled: false,
  walletEnabled: true,
  payoutAccount: "GB29 NWBK 6016 1331 9268 19",
  currency: "GBP",
}

type Errors = Partial<Record<"storeName" | "contactEmail", string>>

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export default function StoreSettingsPage() {
  const [general, setGeneral] = useState(INITIAL_GENERAL)
  const [generalErrors, setGeneralErrors] = useState<Errors>({})
  const [generalSaving, setGeneralSaving] = useState(false)

  const [delivery, setDelivery] = useState(INITIAL_DELIVERY)
  const [deliverySaving, setDeliverySaving] = useState(false)

  const [payments, setPayments] = useState(INITIAL_PAYMENTS)
  const [paymentsSaving, setPaymentsSaving] = useState(false)

  const updateGeneral = <K extends keyof typeof general>(
    key: K,
    value: (typeof general)[K]
  ) => {
    setGeneral((prev) => ({ ...prev, [key]: value }))
    if (key === "storeName" || key === "contactEmail") {
      setGeneralErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const saveGeneral = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const errors: Errors = {}
    if (!general.storeName.trim()) {
      errors.storeName = "Store name is required."
    }
    if (!isValidEmail(general.contactEmail.trim())) {
      errors.contactEmail = "Enter a valid email address."
    }

    setGeneralErrors(errors)
    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the highlighted fields.")
      return
    }

    setGeneralSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setGeneralSaving(false)
    toast.success("General settings saved.")
  }

  const saveDelivery = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setDeliverySaving(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setDeliverySaving(false)
    toast.success("Delivery settings saved.")
  }

  const savePayments = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setPaymentsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setPaymentsSaving(false)
    toast.success("Payment settings saved.")
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Store settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage how Fernhill Market appears to customers and how orders are fulfilled and paid.
        </p>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="delivery">Delivery</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <Card>
            <form onSubmit={saveGeneral} noValidate>
              <CardHeader>
                <CardTitle>General</CardTitle>
                <CardDescription>
                  Basic details shown on receipts, emails and your storefront.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="store-name">
                    <Store className="size-4 text-muted-foreground" aria-hidden="true" />
                    Store name
                  </Label>
                  <Input
                    id="store-name"
                    value={general.storeName}
                    aria-invalid={!!generalErrors.storeName}
                    aria-describedby={generalErrors.storeName ? "store-name-error" : undefined}
                    onChange={(e) => updateGeneral("storeName", e.target.value)}
                  />
                  {generalErrors.storeName && (
                    <p id="store-name-error" className="text-sm text-destructive">
                      {generalErrors.storeName}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-email">
                    <Mail className="size-4 text-muted-foreground" aria-hidden="true" />
                    Contact email
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={general.contactEmail}
                    aria-invalid={!!generalErrors.contactEmail}
                    aria-describedby={generalErrors.contactEmail ? "contact-email-error" : undefined}
                    onChange={(e) => updateGeneral("contactEmail", e.target.value)}
                  />
                  {generalErrors.contactEmail && (
                    <p id="contact-email-error" className="text-sm text-destructive">
                      {generalErrors.contactEmail}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time-zone">
                    <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                    Time zone
                  </Label>
                  <Select
                    value={general.timeZone}
                    onValueChange={(value) => updateGeneral("timeZone", value)}
                  >
                    <SelectTrigger id="time-zone" className="w-full">
                      <SelectValue placeholder="Select a time zone" />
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
                    Used for opening hours and scheduled delivery slots.
                  </p>
                </div>
              </CardContent>

              <CardFooter className="justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => {
                  setGeneral(INITIAL_GENERAL)
                  setGeneralErrors({})
                }}>
                  Reset
                </Button>
                <Button type="submit" disabled={generalSaving}>
                  {generalSaving ? "Saving..." : "Save changes"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="delivery" className="mt-4">
          <Card>
            <form onSubmit={saveDelivery}>
              <CardHeader>
                <CardTitle>Delivery</CardTitle>
                <CardDescription>
                  Control how customers receive their orders and what delivery costs.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="delivery-enabled" className="flex items-center gap-2">
                      <Truck className="size-4 text-muted-foreground" aria-hidden="true" />
                      Home delivery
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Accept orders for delivery to customer addresses.
                    </p>
                  </div>
                  <Switch
                    id="delivery-enabled"
                    checked={delivery.deliveryEnabled}
                    onCheckedChange={(checked) =>
                      setDelivery((prev) => ({ ...prev, deliveryEnabled: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="pickup-enabled">Store pickup</Label>
                    <p className="text-sm text-muted-foreground">
                      Let customers collect orders from the store.
                    </p>
                  </div>
                  <Switch
                    id="pickup-enabled"
                    checked={delivery.pickupEnabled}
                    onCheckedChange={(checked) =>
                      setDelivery((prev) => ({ ...prev, pickupEnabled: checked }))
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="radius">Delivery radius (km)</Label>
                    <Input
                      id="radius"
                      type="number"
                      min="0"
                      step="0.5"
                      value={delivery.radiusKm}
                      disabled={!delivery.deliveryEnabled}
                      onChange={(e) =>
                        setDelivery((prev) => ({ ...prev, radiusKm: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="minimum-order">Minimum order (£)</Label>
                    <Input
                      id="minimum-order"
                      type="number"
                      min="0"
                      step="0.01"
                      value={delivery.minimumOrder}
                      disabled={!delivery.deliveryEnabled}
                      onChange={(e) =>
                        setDelivery((prev) => ({ ...prev, minimumOrder: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="delivery-fee">Delivery fee (£)</Label>
                    <Input
                      id="delivery-fee"
                      type="number"
                      min="0"
                      step="0.01"
                      value={delivery.deliveryFee}
                      disabled={!delivery.deliveryEnabled}
                      onChange={(e) =>
                        setDelivery((prev) => ({ ...prev, deliveryFee: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="free-threshold">Free delivery from (£)</Label>
                    <Input
                      id="free-threshold"
                      type="number"
                      min="0"
                      step="0.01"
                      value={delivery.freeDeliveryThreshold}
                      disabled={!delivery.deliveryEnabled}
                      onChange={(e) =>
                        setDelivery((prev) => ({
                          ...prev,
                          freeDeliveryThreshold: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDelivery(INITIAL_DELIVERY)}
                >
                  Reset
                </Button>
                <Button type="submit" disabled={deliverySaving}>
                  {deliverySaving ? "Saving..." : "Save changes"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <Card>
            <form onSubmit={savePayments}>
              <CardHeader>
                <CardTitle>Payments</CardTitle>
                <CardDescription>
                  Choose which payment methods customers can use and where payouts go.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="card-enabled" className="flex items-center gap-2">
                      <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                      Card payments
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Visa, Mastercard and American Express.
                    </p>
                  </div>
                  <Switch
                    id="card-enabled"
                    checked={payments.cardEnabled}
                    onCheckedChange={(checked) =>
                      setPayments((prev) => ({ ...prev, cardEnabled: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="wallet-enabled" className="flex items-center gap-2">
                      <Wallet className="size-4 text-muted-foreground" aria-hidden="true" />
                      Digital wallets
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Apple Pay and Google Pay.
                    </p>
                  </div>
                  <Switch
                    id="wallet-enabled"
                    checked={payments.walletEnabled}
                    onCheckedChange={(checked) =>
                      setPayments((prev) => ({ ...prev, walletEnabled: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="cash-enabled">Cash on collection</Label>
                    <p className="text-sm text-muted-foreground">
                      Customers pay when collecting from the store.
                    </p>
                  </div>
                  <Switch
                    id="cash-enabled"
                    checked={payments.cashEnabled}
                    onCheckedChange={(checked) =>
                      setPayments((prev) => ({ ...prev, cashEnabled: checked }))
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="payout-account">Payout account (IBAN)</Label>
                    <Input
                      id="payout-account"
                      value={payments.payoutAccount}
                      onChange={(e) =>
                        setPayments((prev) => ({ ...prev, payoutAccount: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      value={payments.currency}
                      onValueChange={(value) =>
                        setPayments((prev) => ({ ...prev, currency: value }))
                      }
                    >
                      <SelectTrigger id="currency" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="USD">USD ($)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPayments(INITIAL_PAYMENTS)}
                >
                  Reset
                </Button>
                <Button type="submit" disabled={paymentsSaving}>
                  {paymentsSaving ? "Saving..." : "Save changes"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
