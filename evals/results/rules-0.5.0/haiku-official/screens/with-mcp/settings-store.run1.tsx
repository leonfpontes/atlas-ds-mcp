import { useState } from "react"
import { toast } from "sonner"
import { Store, Truck, CreditCard, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Toaster } from "@/components/ui/sonner"

const TIME_ZONES = [
  { value: "Europe/London", label: "(UTC+00:00) London" },
  { value: "Europe/Paris", label: "(UTC+01:00) Paris" },
  { value: "Europe/Berlin", label: "(UTC+01:00) Berlin" },
  { value: "America/New_York", label: "(UTC−05:00) New York" },
  { value: "America/Chicago", label: "(UTC−06:00) Chicago" },
  { value: "America/Los_Angeles", label: "(UTC−08:00) Los Angeles" },
  { value: "Asia/Tokyo", label: "(UTC+09:00) Tokyo" },
  { value: "Australia/Sydney", label: "(UTC+10:00) Sydney" },
]

const PAYMENT_METHODS = [
  { id: "card", label: "Credit and debit cards" },
  { id: "cash", label: "Cash on delivery" },
  { id: "wallet", label: "Mobile wallet" },
]

const INITIAL_SETTINGS = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.com",
  timeZone: "Europe/London",
  deliveryFee: "3.50",
  freeDeliveryThreshold: "40.00",
  deliveryRadiusKm: "8",
  paymentMethods: { card: true, cash: true, wallet: false },
}

export default function StoreSettingsPage() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS)

  const update = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }))

  const togglePayment = (id, checked) =>
    setSettings((prev) => ({
      ...prev,
      paymentMethods: { ...prev.paymentMethods, [id]: checked },
    }))

  const handleSave = (event) => {
    event.preventDefault()
    toast.success("Store settings saved")
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <Toaster />

      <header className="flex items-center gap-3">
        <Store className="size-6 text-muted-foreground" aria-hidden="true" />
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Store settings</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
        </div>
      </header>

      <form onSubmit={handleSave} className="flex flex-col gap-6">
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
                <CardDescription>How your store appears to customers and staff.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <label htmlFor="store-name" className="text-sm font-medium text-foreground">
                    Store name
                  </label>
                  <Input
                    id="store-name"
                    value={settings.storeName}
                    onChange={(e) => update("storeName", e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
                    Contact email
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => update("contactEmail", e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <span id="time-zone-label" className="text-sm font-medium text-foreground">
                    Time zone
                  </span>
                  <Select value={settings.timeZone} onValueChange={(v) => update("timeZone", v)}>
                    <SelectTrigger aria-labelledby="time-zone-label" className="w-full">
                      <SelectValue />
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
            </Card>
          </TabsContent>

          <TabsContent value="delivery">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="size-5 text-muted-foreground" aria-hidden="true" />
                  Delivery
                </CardTitle>
                <CardDescription>Fees and the area you deliver to.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <label htmlFor="delivery-fee" className="text-sm font-medium text-foreground">
                    Delivery fee (£)
                  </label>
                  <Input
                    id="delivery-fee"
                    type="number"
                    min="0"
                    step="0.01"
                    value={settings.deliveryFee}
                    onChange={(e) => update("deliveryFee", e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor="free-threshold" className="text-sm font-medium text-foreground">
                    Free delivery from (£)
                  </label>
                  <Input
                    id="free-threshold"
                    type="number"
                    min="0"
                    step="0.01"
                    value={settings.freeDeliveryThreshold}
                    onChange={(e) => update("freeDeliveryThreshold", e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor="delivery-radius" className="text-sm font-medium text-foreground">
                    Delivery radius (km)
                  </label>
                  <Input
                    id="delivery-radius"
                    type="number"
                    min="0"
                    step="1"
                    value={settings.deliveryRadiusKm}
                    onChange={(e) => update("deliveryRadiusKm", e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="size-5 text-muted-foreground" aria-hidden="true" />
                  Payments
                </CardTitle>
                <CardDescription>Methods customers can pay with at checkout.</CardDescription>
              </CardHeader>
              <CardContent>
                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium text-foreground">Accepted payment methods</legend>
                  {PAYMENT_METHODS.map((method) => (
                    <label key={method.id} className="flex min-h-10 items-center gap-3 text-sm text-foreground">
                      <Checkbox
                        checked={settings.paymentMethods[method.id]}
                        onCheckedChange={(checked) => togglePayment(method.id, checked === true)}
                      />
                      {method.label}
                    </label>
                  ))}
                </fieldset>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end">
          <Button type="submit">
            <Save aria-hidden="true" />
            Save store settings
          </Button>
        </div>
      </form>
    </main>
  )
}
