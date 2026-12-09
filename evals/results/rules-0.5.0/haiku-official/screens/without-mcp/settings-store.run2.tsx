import { useState } from "react"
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
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const TIME_ZONES = [
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "America/New_York", label: "New York (ET)" },
  { value: "America/Chicago", label: "Chicago (CT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
]

const INITIAL_GENERAL = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.com",
  timeZone: "Europe/London",
}

const INITIAL_DELIVERY = {
  enabled: true,
  radiusKm: "8",
  minimumOrder: "15.00",
  deliveryFee: "3.50",
}

const INITIAL_PAYMENTS = {
  cardEnabled: true,
  cashOnDeliveryEnabled: false,
  payoutEmail: "finance@fernhillmarket.com",
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StoreSettingsPage() {
  const [general, setGeneral] = useState(INITIAL_GENERAL)
  const [delivery, setDelivery] = useState(INITIAL_DELIVERY)
  const [payments, setPayments] = useState(INITIAL_PAYMENTS)
  const [emailError, setEmailError] = useState<string | null>(null)

  const handleSaveGeneral = () => {
    if (!general.storeName.trim()) {
      toast.error("Store name is required")
      return
    }
    if (!EMAIL_PATTERN.test(general.contactEmail)) {
      setEmailError("Enter a valid email address")
      return
    }
    setEmailError(null)
    toast.success("General settings saved")
  }

  const handleSaveDelivery = () => {
    toast.success("Delivery settings saved")
  }

  const handleSavePayments = () => {
    if (!EMAIL_PATTERN.test(payments.payoutEmail)) {
      toast.error("Enter a valid payout email address")
      return
    }
    toast.success("Payment settings saved")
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
                Basic details about your store shown on receipts and notifications.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="store-name">Store name</Label>
                <Input
                  id="store-name"
                  value={general.storeName}
                  onChange={(e) =>
                    setGeneral((prev) => ({ ...prev, storeName: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-email">Contact email</Label>
                <Input
                  id="contact-email"
                  type="email"
                  value={general.contactEmail}
                  aria-invalid={emailError ? true : undefined}
                  onChange={(e) => {
                    setEmailError(null)
                    setGeneral((prev) => ({ ...prev, contactEmail: e.target.value }))
                  }}
                />
                {emailError && (
                  <p className="text-sm text-destructive">{emailError}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="time-zone">Time zone</Label>
                <Select
                  value={general.timeZone}
                  onValueChange={(value) =>
                    setGeneral((prev) => ({ ...prev, timeZone: value }))
                  }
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
                  Used for opening hours and order timestamps.
                </p>
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={handleSaveGeneral}>Save changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="delivery">
          <Card>
            <CardHeader>
              <CardTitle>Delivery</CardTitle>
              <CardDescription>
                Control delivery availability, area and charges.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="delivery-enabled">Enable delivery</Label>
                  <p className="text-sm text-muted-foreground">
                    Customers can choose delivery at checkout.
                  </p>
                </div>
                <Switch
                  id="delivery-enabled"
                  checked={delivery.enabled}
                  onCheckedChange={(checked) =>
                    setDelivery((prev) => ({ ...prev, enabled: checked }))
                  }
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="radius">Radius (km)</Label>
                  <Input
                    id="radius"
                    type="number"
                    min="0"
                    value={delivery.radiusKm}
                    disabled={!delivery.enabled}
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
                    disabled={!delivery.enabled}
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
                    disabled={!delivery.enabled}
                    onChange={(e) =>
                      setDelivery((prev) => ({ ...prev, deliveryFee: e.target.value }))
                    }
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={handleSaveDelivery}>Save changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
              <CardDescription>
                Choose accepted payment methods and where payouts are sent.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="card-payments">Card payments</Label>
                  <p className="text-sm text-muted-foreground">
                    Accept Visa, Mastercard and Amex online.
                  </p>
                </div>
                <Switch
                  id="card-payments"
                  checked={payments.cardEnabled}
                  onCheckedChange={(checked) =>
                    setPayments((prev) => ({ ...prev, cardEnabled: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="cod-payments">Cash on delivery</Label>
                  <p className="text-sm text-muted-foreground">
                    Customers pay the driver when the order arrives.
                  </p>
                </div>
                <Switch
                  id="cod-payments"
                  checked={payments.cashOnDeliveryEnabled}
                  onCheckedChange={(checked) =>
                    setPayments((prev) => ({ ...prev, cashOnDeliveryEnabled: checked }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payout-email">Payout notification email</Label>
                <Input
                  id="payout-email"
                  type="email"
                  value={payments.payoutEmail}
                  onChange={(e) =>
                    setPayments((prev) => ({ ...prev, payoutEmail: e.target.value }))
                  }
                />
                <p className="text-sm text-muted-foreground">
                  Receives a notice each time a payout is sent.
                </p>
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={handleSavePayments}>Save changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
