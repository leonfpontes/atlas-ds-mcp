import { useState } from "react"
import { Save } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"

const STORE_DEFAULTS = {
  name: "Fernhill Market",
  email: "hello@fernhillmarket.example",
  timeZone: "Europe/London",
}

const TIME_ZONES = [
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "America/New_York", label: "New York (ET)" },
  { value: "America/Chicago", label: "Chicago (CT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
]

const DELIVERY_DEFAULTS = {
  fee: "3.50",
  freeOver: "40.00",
  minOrder: "15.00",
  radiusKm: "8",
}

const PAYMENT_METHODS = [
  { id: "card", label: "Credit and debit cards", enabled: true },
  { id: "wallet", label: "Digital wallets", enabled: true },
  { id: "bank", label: "Bank transfer", enabled: false },
  { id: "cash", label: "Cash on delivery", enabled: false },
]

export default function SettingsStorePage() {
  const [store, setStore] = useState(STORE_DEFAULTS)
  const [delivery, setDelivery] = useState(DELIVERY_DEFAULTS)
  const [methods, setMethods] = useState<Record<string, boolean>>(
    Object.fromEntries(PAYMENT_METHODS.map((m) => [m.id, m.enabled]))
  )
  const [emailError, setEmailError] = useState<string | null>(null)

  const handleSave = (section: string) => {
    if (section === "general") {
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(store.email)
      if (!store.name.trim()) {
        toast.error("Enter a store name")
        return
      }
      if (!valid) {
        setEmailError("Enter an email address like name@example.com")
        return
      }
      setEmailError(null)
      toast.success("General settings saved")
      return
    }
    if (section === "delivery") {
      toast.success("Delivery settings saved")
      return
    }
    toast.success("Payment settings saved")
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Store settings</h1>
        <p className="text-sm text-muted-foreground">Manage how Fernhill Market appears and operates.</p>
      </div>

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
              <CardDescription>The name and contact details customers see.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="store-name" className="text-sm font-medium text-foreground">
                  Store name
                </label>
                <Input
                  id="store-name"
                  value={store.name}
                  onChange={(e) => setStore({ ...store, name: e.target.value })}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="store-email" className="text-sm font-medium text-foreground">
                  Contact email
                </label>
                <Input
                  id="store-email"
                  type="email"
                  value={store.email}
                  aria-invalid={emailError !== null}
                  aria-describedby={emailError ? "store-email-error" : undefined}
                  onChange={(e) => {
                    setStore({ ...store, email: e.target.value })
                    setEmailError(null)
                  }}
                />
                {emailError && (
                  <p id="store-email-error" className="text-sm text-destructive">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <span id="store-timezone-label" className="text-sm font-medium text-foreground">
                  Time zone
                </span>
                <Select value={store.timeZone} onValueChange={(v) => setStore({ ...store, timeZone: v })}>
                  <SelectTrigger aria-labelledby="store-timezone-label" className="w-full">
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
            <CardFooter className="justify-end">
              <Button onClick={() => handleSave("general")}>
                <Save />
                Save general settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="delivery">
          <Card>
            <CardHeader>
              <CardTitle>Delivery</CardTitle>
              <CardDescription>Fees, minimum order and the area you deliver to.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="delivery-fee" className="text-sm font-medium text-foreground">
                  Delivery fee (£)
                </label>
                <Input
                  id="delivery-fee"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={delivery.fee}
                  onChange={(e) => setDelivery({ ...delivery, fee: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="delivery-free-over" className="text-sm font-medium text-foreground">
                  Free delivery over (£)
                </label>
                <Input
                  id="delivery-free-over"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={delivery.freeOver}
                  onChange={(e) => setDelivery({ ...delivery, freeOver: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="delivery-min-order" className="text-sm font-medium text-foreground">
                  Minimum order (£)
                </label>
                <Input
                  id="delivery-min-order"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={delivery.minOrder}
                  onChange={(e) => setDelivery({ ...delivery, minOrder: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="delivery-radius" className="text-sm font-medium text-foreground">
                  Delivery radius (km)
                </label>
                <Input
                  id="delivery-radius"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={delivery.radiusKm}
                  onChange={(e) => setDelivery({ ...delivery, radiusKm: e.target.value })}
                />
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={() => handleSave("delivery")}>
                <Save />
                Save delivery settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
              <CardDescription>Choose which payment methods customers can use at checkout.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {PAYMENT_METHODS.map((m) => {
                const checkId = `payment-${m.id}`
                return (
                  <div key={m.id} className="flex items-center gap-3">
                    <Checkbox
                      id={checkId}
                      checked={methods[m.id]}
                      onCheckedChange={(checked) => setMethods({ ...methods, [m.id]: checked === true })}
                    />
                    <label htmlFor={checkId} className="text-sm text-foreground">
                      {m.label}
                    </label>
                  </div>
                )
              })}
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={() => handleSave("payments")}>
                <Save />
                Save payment settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
