import { useState } from "react"
import { Store, Truck, CreditCard, Save } from "lucide-react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

const INITIAL_GENERAL = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.com",
  timeZone: "America/Vancouver",
}

const TIME_ZONES = [
  { value: "America/Vancouver", label: "Pacific Time (Vancouver)" },
  { value: "America/Denver", label: "Mountain Time (Denver)" },
  { value: "America/Chicago", label: "Central Time (Chicago)" },
  { value: "America/New_York", label: "Eastern Time (New York)" },
  { value: "Europe/London", label: "Greenwich Mean Time (London)" },
  { value: "Europe/Berlin", label: "Central European Time (Berlin)" },
]

const INITIAL_DELIVERY = {
  deliveryEnabled: true,
  pickupEnabled: true,
  minimumOrder: "25.00",
  deliveryFee: "5.99",
  freeDeliveryThreshold: "75.00",
  deliveryRadiusKm: "12",
}

const INITIAL_PAYMENTS = {
  acceptCards: true,
  acceptCash: false,
  acceptWallets: true,
  captureOnDispatch: true,
  currency: "CAD",
}

const CURRENCIES = [
  { value: "CAD", label: "Canadian dollar (CAD)" },
  { value: "USD", label: "US dollar (USD)" },
  { value: "EUR", label: "Euro (EUR)" },
  { value: "GBP", label: "Pound sterling (GBP)" },
]

type GeneralForm = typeof INITIAL_GENERAL
type DeliveryForm = typeof INITIAL_DELIVERY
type PaymentsForm = typeof INITIAL_PAYMENTS

export default function StoreSettingsPage() {
  const [general, setGeneral] = useState<GeneralForm>(INITIAL_GENERAL)
  const [delivery, setDelivery] = useState<DeliveryForm>(INITIAL_DELIVERY)
  const [payments, setPayments] = useState<PaymentsForm>(INITIAL_PAYMENTS)
  const [saving, setSaving] = useState(false)

  const handleSave = async (section: string) => {
    setSaving(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 600))
      toast.success(`${section} settings saved`)
    } catch {
      toast.error(`Could not save ${section.toLowerCase()} settings`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Store settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage how Fernhill Market appears to customers and how orders are fulfilled.
        </p>
      </div>

      <Tabs defaultValue="general" className="w-full">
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
            <CardHeader>
              <CardTitle>General</CardTitle>
              <CardDescription>
                Basic details shown on receipts, emails and your storefront.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="store-name">Store name</Label>
                <Input
                  id="store-name"
                  value={general.storeName}
                  onChange={(e) =>
                    setGeneral({ ...general, storeName: e.target.value })
                  }
                  placeholder="Your store name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-email">Contact email</Label>
                <Input
                  id="contact-email"
                  type="email"
                  value={general.contactEmail}
                  onChange={(e) =>
                    setGeneral({ ...general, contactEmail: e.target.value })
                  }
                  placeholder="contact@example.com"
                />
                <p className="text-xs text-muted-foreground">
                  Customers will reply to this address for order questions.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="time-zone">Time zone</Label>
                <Select
                  value={general.timeZone}
                  onValueChange={(value) =>
                    setGeneral({ ...general, timeZone: value })
                  }
                >
                  <SelectTrigger id="time-zone" className="w-full">
                    <SelectValue placeholder="Select a time zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_ZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter className="justify-end border-t pt-6">
              <Button onClick={() => handleSave("General")} disabled={saving}>
                <Save className="size-4" />
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="delivery">
          <Card>
            <CardHeader>
              <CardTitle>Delivery</CardTitle>
              <CardDescription>
                Choose how customers receive orders and set delivery pricing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="delivery-enabled">Home delivery</Label>
                  <p className="text-xs text-muted-foreground">
                    Allow customers to have orders delivered to their door.
                  </p>
                </div>
                <Switch
                  id="delivery-enabled"
                  checked={delivery.deliveryEnabled}
                  onCheckedChange={(checked) =>
                    setDelivery({ ...delivery, deliveryEnabled: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="pickup-enabled">Store pickup</Label>
                  <p className="text-xs text-muted-foreground">
                    Let customers collect orders in person.
                  </p>
                </div>
                <Switch
                  id="pickup-enabled"
                  checked={delivery.pickupEnabled}
                  onCheckedChange={(checked) =>
                    setDelivery({ ...delivery, pickupEnabled: checked })
                  }
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="minimum-order">Minimum order</Label>
                  <Input
                    id="minimum-order"
                    inputMode="decimal"
                    value={delivery.minimumOrder}
                    onChange={(e) =>
                      setDelivery({ ...delivery, minimumOrder: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="delivery-fee">Delivery fee</Label>
                  <Input
                    id="delivery-fee"
                    inputMode="decimal"
                    value={delivery.deliveryFee}
                    onChange={(e) =>
                      setDelivery({ ...delivery, deliveryFee: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="free-threshold">Free delivery over</Label>
                  <Input
                    id="free-threshold"
                    inputMode="decimal"
                    value={delivery.freeDeliveryThreshold}
                    onChange={(e) =>
                      setDelivery({
                        ...delivery,
                        freeDeliveryThreshold: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="delivery-radius">Delivery radius (km)</Label>
                  <Input
                    id="delivery-radius"
                    inputMode="numeric"
                    value={delivery.deliveryRadiusKm}
                    onChange={(e) =>
                      setDelivery({
                        ...delivery,
                        deliveryRadiusKm: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end border-t pt-6">
              <Button onClick={() => handleSave("Delivery")} disabled={saving}>
                <Save className="size-4" />
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
              <CardDescription>
                Control which payment methods customers can use at checkout.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="accept-cards">Credit and debit cards</Label>
                  <p className="text-xs text-muted-foreground">
                    Visa, Mastercard and American Express.
                  </p>
                </div>
                <Switch
                  id="accept-cards"
                  checked={payments.acceptCards}
                  onCheckedChange={(checked) =>
                    setPayments({ ...payments, acceptCards: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="accept-wallets">Digital wallets</Label>
                  <p className="text-xs text-muted-foreground">
                    Apple Pay and Google Pay.
                  </p>
                </div>
                <Switch
                  id="accept-wallets"
                  checked={payments.acceptWallets}
                  onCheckedChange={(checked) =>
                    setPayments({ ...payments, acceptWallets: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="accept-cash">Cash on pickup</Label>
                  <p className="text-xs text-muted-foreground">
                    Collect payment in person when the order is picked up.
                  </p>
                </div>
                <Switch
                  id="accept-cash"
                  checked={payments.acceptCash}
                  onCheckedChange={(checked) =>
                    setPayments({ ...payments, acceptCash: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="capture-dispatch">Capture on dispatch</Label>
                  <p className="text-xs text-muted-foreground">
                    Charge cards when an order leaves the store, not at checkout.
                  </p>
                </div>
                <Switch
                  id="capture-dispatch"
                  checked={payments.captureOnDispatch}
                  onCheckedChange={(checked) =>
                    setPayments({ ...payments, captureOnDispatch: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency">Settlement currency</Label>
                <Select
                  value={payments.currency}
                  onValueChange={(value) =>
                    setPayments({ ...payments, currency: value })
                  }
                >
                  <SelectTrigger id="currency" className="w-full">
                    <SelectValue placeholder="Select a currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter className="justify-end border-t pt-6">
              <Button onClick={() => handleSave("Payments")} disabled={saving}>
                <Save className="size-4" />
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
