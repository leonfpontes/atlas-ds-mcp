import { useState } from "react"
import { toast } from "sonner"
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
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"

const TIME_ZONES = [
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "America/New_York", label: "New York (ET)" },
  { value: "America/Chicago", label: "Chicago (CT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
]

const PAYMENT_METHODS = [
  { id: "card", label: "Credit and debit cards", description: "Visa, Mastercard, American Express" },
  { id: "cash", label: "Cash on delivery", description: "Driver collects payment at the door" },
  { id: "bank", label: "Bank transfer", description: "Paid before the order is packed" },
  { id: "gift", label: "Gift cards", description: "Redeemable at checkout" },
]

const INITIAL_GENERAL = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.com",
  timeZone: "Europe/London",
}

const INITIAL_DELIVERY = {
  radiusKm: "8",
  minimumOrder: "15.00",
  deliveryFee: "3.50",
}

const INITIAL_PAYMENT_ENABLED: Record<string, boolean> = {
  card: true,
  cash: true,
  bank: false,
  gift: true,
}

export default function StoreSettingsPage() {
  const [general, setGeneral] = useState(INITIAL_GENERAL)
  const [delivery, setDelivery] = useState(INITIAL_DELIVERY)
  const [paymentEnabled, setPaymentEnabled] = useState(INITIAL_PAYMENT_ENABLED)

  function handleSave() {
    toast.success("Store settings saved")
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Store settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage how Fernhill Market appears to customers and how orders are delivered and paid.
          </p>
        </div>
        <Button onClick={handleSave}>Save changes</Button>
      </header>

      <Tabs defaultValue="general">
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
                The name and contact details customers see on receipts and emails.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5">
              <div className="grid gap-2">
                <label htmlFor="store-name" className="text-sm font-medium">
                  Store name
                </label>
                <Input
                  id="store-name"
                  value={general.storeName}
                  onChange={(e) => setGeneral({ ...general, storeName: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor="contact-email" className="text-sm font-medium">
                  Contact email
                </label>
                <Input
                  id="contact-email"
                  type="email"
                  value={general.contactEmail}
                  onChange={(e) => setGeneral({ ...general, contactEmail: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor="time-zone" className="text-sm font-medium">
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
          </Card>
        </TabsContent>

        <TabsContent value="delivery">
          <Card>
            <CardHeader>
              <CardTitle>Delivery</CardTitle>
              <CardDescription>
                Set the area you deliver to and the charges that apply to each order.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5">
              <div className="grid gap-2">
                <label htmlFor="delivery-radius" className="text-sm font-medium">
                  Delivery radius (km)
                </label>
                <Input
                  id="delivery-radius"
                  type="number"
                  min="0"
                  value={delivery.radiusKm}
                  onChange={(e) => setDelivery({ ...delivery, radiusKm: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor="minimum-order" className="text-sm font-medium">
                  Minimum order (£)
                </label>
                <Input
                  id="minimum-order"
                  type="number"
                  min="0"
                  step="0.01"
                  value={delivery.minimumOrder}
                  onChange={(e) => setDelivery({ ...delivery, minimumOrder: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor="delivery-fee" className="text-sm font-medium">
                  Delivery fee (£)
                </label>
                <Input
                  id="delivery-fee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={delivery.deliveryFee}
                  onChange={(e) => setDelivery({ ...delivery, deliveryFee: e.target.value })}
                />
                <p className="text-sm text-muted-foreground">
                  Charged on orders below the minimum amount only.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
              <CardDescription>
                Choose the payment methods customers can use at checkout.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <fieldset className="grid gap-0.5">
                <legend className="mb-2 text-sm font-medium">Accepted payment methods</legend>
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.id}
                    htmlFor={`payment-${method.id}`}
                    className="flex min-h-10 items-center gap-3 text-sm"
                  >
                    <Checkbox
                      id={`payment-${method.id}`}
                      checked={paymentEnabled[method.id]}
                      onCheckedChange={(checked) =>
                        setPaymentEnabled({ ...paymentEnabled, [method.id]: checked === true })
                      }
                    />
                    <span className="flex flex-col">
                      <span>{method.label}</span>
                      <span className="text-muted-foreground">{method.description}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            </CardContent>
            <CardFooter className="text-sm text-muted-foreground">
              {Object.values(paymentEnabled).filter(Boolean).length} of {PAYMENT_METHODS.length} methods enabled
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
