import { useState } from "react"
import { Clock, Mail, Store, Truck, CreditCard } from "lucide-react"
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
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "Europe/Berlin", label: "Berlin (CET/CEST)" },
  { value: "America/New_York", label: "New York (ET)" },
  { value: "America/Chicago", label: "Chicago (CT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
]

const CURRENCIES = [
  { value: "GBP", label: "Pound sterling (GBP)" },
  { value: "EUR", label: "Euro (EUR)" },
  { value: "USD", label: "US dollar (USD)" },
]

const INITIAL_SETTINGS = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.example",
  timeZone: "Europe/London",
  minimumOrder: "15.00",
  deliveryFee: "3.50",
  deliveryRadius: "8",
  currency: "GBP",
  statementDescriptor: "FERNHILL MKT",
  vatRate: "20",
}

type Settings = typeof INITIAL_SETTINGS

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StoreSettingsPage() {
  const [settings, setSettings] = useState<Settings>(INITIAL_SETTINGS)
  const [errors, setErrors] = useState<Partial<Record<keyof Settings, string>>>({})

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSave = () => {
    const nextErrors: Partial<Record<keyof Settings, string>> = {}

    if (!settings.storeName.trim()) {
      nextErrors.storeName = "Enter a store name."
    }
    if (!EMAIL_PATTERN.test(settings.contactEmail.trim())) {
      nextErrors.contactEmail = "Enter an email address like name@example.com."
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Fix the highlighted fields before saving")
      return
    }

    toast.success("Store settings saved")
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 bg-background p-6 text-foreground">
      <Toaster />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Store settings</h1>
          <p className="text-sm text-muted-foreground">
            Details shoppers and staff see across Fernhill Market.
          </p>
        </div>
        <Button onClick={handleSave}>Save changes</Button>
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
              <CardTitle>Store details</CardTitle>
              <CardDescription>
                The name and contact address customers see on receipts and emails.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="store-name" className="text-sm font-medium">
                  Store name
                </label>
                <Input
                  id="store-name"
                  value={settings.storeName}
                  onChange={(e) => update("storeName", e.target.value)}
                  aria-invalid={Boolean(errors.storeName)}
                  aria-describedby={errors.storeName ? "store-name-error" : undefined}
                />
                {errors.storeName && (
                  <p id="store-name-error" className="text-sm text-destructive">
                    {errors.storeName}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="contact-email" className="text-sm font-medium">
                  Contact email
                </label>
                <Input
                  id="contact-email"
                  type="email"
                  value={settings.contactEmail}
                  onChange={(e) => update("contactEmail", e.target.value)}
                  aria-invalid={Boolean(errors.contactEmail)}
                  aria-describedby={
                    errors.contactEmail ? "contact-email-error" : "contact-email-hint"
                  }
                />
                {errors.contactEmail ? (
                  <p id="contact-email-error" className="text-sm text-destructive">
                    {errors.contactEmail}
                  </p>
                ) : (
                  <p id="contact-email-hint" className="text-sm text-muted-foreground">
                    Customer questions are sent to this address.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="time-zone" className="text-sm font-medium">
                  Time zone
                </label>
                <Select
                  value={settings.timeZone}
                  onValueChange={(value) => update("timeZone", value)}
                >
                  <SelectTrigger id="time-zone" className="w-full sm:w-80">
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
                  Opening hours and delivery windows use this zone.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="delivery">
          <Card>
            <CardHeader>
              <CardTitle>Delivery rules</CardTitle>
              <CardDescription>
                Minimum basket, fee and the area you deliver to.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="minimum-order" className="text-sm font-medium">
                  Minimum order (GBP)
                </label>
                <Input
                  id="minimum-order"
                  type="number"
                  min="0"
                  step="0.01"
                  value={settings.minimumOrder}
                  onChange={(e) => update("minimumOrder", e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="delivery-fee" className="text-sm font-medium">
                  Delivery fee (GBP)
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

              <div className="flex flex-col gap-2 sm:col-span-2">
                <label htmlFor="delivery-radius" className="text-sm font-medium">
                  Delivery radius (km)
                </label>
                <Input
                  id="delivery-radius"
                  type="number"
                  min="0"
                  step="1"
                  value={settings.deliveryRadius}
                  onChange={(e) => update("deliveryRadius", e.target.value)}
                  className="sm:max-w-xs"
                />
                <p className="text-sm text-muted-foreground">
                  Addresses further than this from the store can't be selected at checkout.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payment defaults</CardTitle>
              <CardDescription>
                Currency, tax and the text that appears on card statements.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="currency" className="text-sm font-medium">
                  Currency
                </label>
                <Select
                  value={settings.currency}
                  onValueChange={(value) => update("currency", value)}
                >
                  <SelectTrigger id="currency" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((currency) => (
                      <SelectItem key={currency.value} value={currency.value}>
                        {currency.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="vat-rate" className="text-sm font-medium">
                  VAT rate (%)
                </label>
                <Input
                  id="vat-rate"
                  type="number"
                  min="0"
                  step="0.1"
                  value={settings.vatRate}
                  onChange={(e) => update("vatRate", e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <label htmlFor="statement-descriptor" className="text-sm font-medium">
                  Card statement name
                </label>
                <Input
                  id="statement-descriptor"
                  value={settings.statementDescriptor}
                  maxLength={22}
                  onChange={(e) => update("statementDescriptor", e.target.value)}
                  className="sm:max-w-xs"
                />
                <p className="text-sm text-muted-foreground">
                  Up to 22 characters. Shown on customers' bank statements.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  )
}
