import { useState } from "react"
import { Save } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

const STORE_NAME_EXAMPLE = "Fernhill Market"

const GENERAL_DEFAULTS = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.example",
  timeZone: "Europe/London",
}

const TIME_ZONES = [
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "America/New_York", label: "New York (ET)" },
  { value: "America/Chicago", label: "Chicago (CT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
]

const DELIVERY_DEFAULTS = {
  minimumOrder: "25.00",
  deliveryFee: "3.50",
  freeDeliveryAbove: "60.00",
  prepTimeMinutes: "45",
}

const PAYMENT_METHODS_DEFAULTS = [
  { id: "card", label: "Credit and debit cards", enabled: true },
  { id: "wallet", label: "Digital wallets", enabled: true },
  { id: "bank", label: "Bank transfer", enabled: false },
  { id: "cash", label: "Cash on delivery", enabled: false },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SettingsStorePage() {
  const [general, setGeneral] = useState(GENERAL_DEFAULTS)
  const [generalErrors, setGeneralErrors] = useState<{ storeName?: string; contactEmail?: string }>({})

  const [delivery, setDelivery] = useState(DELIVERY_DEFAULTS)
  const [payments, setPayments] = useState(PAYMENT_METHODS_DEFAULTS)

  function updateGeneral(field: keyof typeof GENERAL_DEFAULTS, value: string) {
    setGeneral((prev) => ({ ...prev, [field]: value }))
    setGeneralErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function saveGeneral() {
    const errors: { storeName?: string; contactEmail?: string } = {}
    if (!general.storeName.trim()) {
      errors.storeName = "Enter a store name."
    }
    if (!EMAIL_PATTERN.test(general.contactEmail.trim())) {
      errors.contactEmail = "Enter an email address such as name@example.com."
    }
    setGeneralErrors(errors)
    if (errors.storeName || errors.contactEmail) {
      return
    }
    toast.success("General settings saved")
  }

  function updateDelivery(field: keyof typeof DELIVERY_DEFAULTS, value: string) {
    setDelivery((prev) => ({ ...prev, [field]: value }))
  }

  function saveDelivery() {
    toast.success("Delivery settings saved")
  }

  function togglePayment(id: string, enabled: boolean) {
    setPayments((prev) => prev.map((m) => (m.id === id ? { ...m, enabled } : m)))
  }

  function savePayments() {
    toast.success("Payment settings saved")
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Store settings</h1>
        <p className="text-sm text-muted-foreground">{STORE_NAME_EXAMPLE}</p>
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
              <CardDescription>How customers find and contact your store.</CardDescription>
            </CardHeader>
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
                  onChange={(e) => updateGeneral("storeName", e.target.value)}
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
                  aria-describedby={generalErrors.contactEmail ? "contact-email-error" : "contact-email-hint"}
                  onChange={(e) => updateGeneral("contactEmail", e.target.value)}
                />
                {generalErrors.contactEmail ? (
                  <p id="contact-email-error" className="text-sm text-destructive">
                    {generalErrors.contactEmail}
                  </p>
                ) : (
                  <p id="contact-email-hint" className="text-sm text-muted-foreground">
                    Order questions from customers are sent here.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="time-zone" className="text-sm font-medium text-foreground">
                  Time zone
                </label>
                <Select value={general.timeZone} onValueChange={(v) => updateGeneral("timeZone", v)}>
                  <SelectTrigger id="time-zone" className="w-full">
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
                <p className="text-sm text-muted-foreground">Used for opening hours and order timestamps.</p>
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={saveGeneral}>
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
              <CardDescription>Fees and minimums applied at checkout.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="minimum-order" className="text-sm font-medium text-foreground">
                  Minimum order (£)
                </label>
                <Input
                  id="minimum-order"
                  inputMode="decimal"
                  value={delivery.minimumOrder}
                  onChange={(e) => updateDelivery("minimumOrder", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="delivery-fee" className="text-sm font-medium text-foreground">
                  Delivery fee (£)
                </label>
                <Input
                  id="delivery-fee"
                  inputMode="decimal"
                  value={delivery.deliveryFee}
                  onChange={(e) => updateDelivery("deliveryFee", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="free-delivery-above" className="text-sm font-medium text-foreground">
                  Free delivery above (£)
                </label>
                <Input
                  id="free-delivery-above"
                  inputMode="decimal"
                  value={delivery.freeDeliveryAbove}
                  onChange={(e) => updateDelivery("freeDeliveryAbove", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="prep-time" className="text-sm font-medium text-foreground">
                  Preparation time (minutes)
                </label>
                <Input
                  id="prep-time"
                  inputMode="numeric"
                  value={delivery.prepTimeMinutes}
                  onChange={(e) => updateDelivery("prepTimeMinutes", e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={saveDelivery}>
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
              <CardDescription>Choose which methods customers can pay with.</CardDescription>
            </CardHeader>
            <CardContent>
              <fieldset className="grid gap-0.5">
                <legend className="mb-2 text-sm font-medium text-foreground">Accepted methods</legend>
                {payments.map((method) => (
                  <label key={method.id} className="flex min-h-10 items-center gap-3 text-sm text-foreground">
                    <Checkbox
                      checked={method.enabled}
                      onCheckedChange={(checked) => togglePayment(method.id, checked === true)}
                    />
                    {method.label}
                  </label>
                ))}
              </fieldset>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={savePayments}>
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
