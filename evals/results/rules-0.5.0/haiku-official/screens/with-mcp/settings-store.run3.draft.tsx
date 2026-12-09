import { useState } from "react"
import { toast } from "sonner"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Toaster } from "@/components/ui/sonner"

const TIME_ZONES = [
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "America/New_York", label: "New York (ET)" },
  { value: "America/Chicago", label: "Chicago (CT)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
]

const CURRENCIES = [
  { value: "GBP", label: "British pound (GBP)" },
  { value: "EUR", label: "Euro (EUR)" },
  { value: "USD", label: "US dollar (USD)" },
]

const INITIAL_GENERAL = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.example",
  timeZone: "Europe/London",
}

const INITIAL_DELIVERY = {
  deliveryFee: "3.50",
  freeDeliveryFrom: "40.00",
  deliveryRadius: "8",
}

const INITIAL_PAYMENTS = {
  currency: "GBP",
  payoutAccount: "Fernhill Market Ltd · ending 4821",
}

export default function StoreSettingsPage() {
  const [general, setGeneral] = useState(INITIAL_GENERAL)
  const [delivery, setDelivery] = useState(INITIAL_DELIVERY)
  const [payments, setPayments] = useState(INITIAL_PAYMENTS)

  const saveGeneral = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    toast.success("General settings saved")
  }

  const saveDelivery = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    toast.success("Delivery settings saved")
  }

  const savePayments = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    toast.success("Payment settings saved")
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 bg-background p-6 text-foreground">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Store settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage how Fernhill Market appears to customers and how it takes orders and payments.
        </p>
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
            <form onSubmit={saveGeneral}>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="store-name" className="text-sm font-medium">
                    Store name
                  </label>
                  <Input
                    id="store-name"
                    value={general.storeName}
                    onChange={(e) => setGeneral({ ...general, storeName: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="text-sm font-medium">
                    Contact email
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={general.contactEmail}
                    onChange={(e) => setGeneral({ ...general, contactEmail: e.target.value })}
                    required
                  />
                  <p className="text-sm text-muted-foreground">
                    Customer questions and order updates are sent here.
                  </p>
                </div>

                <div className="space-y-2">
                  <span id="time-zone-label" className="text-sm font-medium">
                    Time zone
                  </span>
                  <Select
                    value={general.timeZone}
                    onValueChange={(value) => setGeneral({ ...general, timeZone: value })}
                  >
                    <SelectTrigger aria-labelledby="time-zone-label" className="w-full">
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
              <CardFooter className="justify-end">
                <Button type="submit">Save general settings</Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="delivery">
          <Card>
            <CardHeader>
              <CardTitle>Delivery</CardTitle>
              <CardDescription>Fees and the area Fernhill Market delivers to.</CardDescription>
            </CardHeader>
            <form onSubmit={saveDelivery}>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="delivery-fee" className="text-sm font-medium">
                    Delivery fee
                  </label>
                  <Input
                    id="delivery-fee"
                    inputMode="decimal"
                    value={delivery.deliveryFee}
                    onChange={(e) => setDelivery({ ...delivery, deliveryFee: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="free-delivery-from" className="text-sm font-medium">
                    Free delivery from
                  </label>
                  <Input
                    id="free-delivery-from"
                    inputMode="decimal"
                    value={delivery.freeDeliveryFrom}
                    onChange={(e) => setDelivery({ ...delivery, freeDeliveryFrom: e.target.value })}
                  />
                  <p className="text-sm text-muted-foreground">
                    Orders at or above this amount ship without the delivery fee.
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="delivery-radius" className="text-sm font-medium">
                    Delivery radius (km)
                  </label>
                  <Input
                    id="delivery-radius"
                    inputMode="numeric"
                    value={delivery.deliveryRadius}
                    onChange={(e) => setDelivery({ ...delivery, deliveryRadius: e.target.value })}
                  />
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
            <CardHeader>
              <CardTitle>Payments</CardTitle>
              <CardDescription>The currency customers pay in and where payouts go.</CardDescription>
            </CardHeader>
            <form onSubmit={savePayments}>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <span id="currency-label" className="text-sm font-medium">
                    Currency
                  </span>
                  <Select
                    value={payments.currency}
                    onValueChange={(value) => setPayments({ ...payments, currency: value })}
                  >
                    <SelectTrigger aria-labelledby="currency-label" className="w-full">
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

                <div className="space-y-2">
                  <label htmlFor="payout-account" className="text-sm font-medium">
                    Payout account
                  </label>
                  <Input
                    id="payout-account"
                    value={payments.payoutAccount}
                    onChange={(e) => setPayments({ ...payments, payoutAccount: e.target.value })}
                  />
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="submit">Save payment settings</Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>

      <Toaster />
    </main>
  )
}
