import { useState, type FormEvent } from "react"
import { Save, Settings } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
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
  { value: "Europe/Berlin", label: "Berlin (CET/CEST)" },
  { value: "America/New_York", label: "New York (ET)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PT)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "UTC", label: "UTC" },
]

const INITIAL_DELIVERY = {
  deliveryFee: "3.50",
  freeDeliveryMinimum: "40.00",
  deliveryRadiusKm: "10",
}

const PAYMENT_METHODS = [
  { id: "card", label: "Credit and debit cards" },
  { id: "cash", label: "Cash on delivery" },
  { id: "bank", label: "Bank transfer" },
] as const

const INITIAL_PAYMENTS: Record<(typeof PAYMENT_METHODS)[number]["id"], boolean> = {
  card: true,
  cash: true,
  bank: false,
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SettingsStorePage() {
  const [general, setGeneral] = useState(INITIAL_GENERAL)
  const [delivery, setDelivery] = useState(INITIAL_DELIVERY)
  const [payments, setPayments] = useState(INITIAL_PAYMENTS)
  const [emailError, setEmailError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!EMAIL_PATTERN.test(general.contactEmail.trim())) {
      setEmailError("Enter an email address like name@example.com.")
      return
    }

    setEmailError(null)
    toast.success("Store settings saved")
  }

  return (
    <div className="mx-auto w-full max-w-3xl p-6">
      <header className="mb-6 flex items-center gap-3">
        <Settings className="size-6 text-muted-foreground" aria-hidden="true" />
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Store settings</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} noValidate>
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
                  How your store is named and how customers reach you.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <label htmlFor="store-name" className="text-sm font-medium text-foreground">
                    Store name
                  </label>
                  <Input
                    id="store-name"
                    value={general.storeName}
                    onChange={(event) =>
                      setGeneral((prev) => ({ ...prev, storeName: event.target.value }))
                    }
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
                    Contact email
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={general.contactEmail}
                    aria-invalid={emailError !== null}
                    aria-describedby={emailError ? "contact-email-error" : undefined}
                    onChange={(event) => {
                      setEmailError(null)
                      setGeneral((prev) => ({ ...prev, contactEmail: event.target.value }))
                    }}
                  />
                  {emailError && (
                    <p id="contact-email-error" className="text-sm text-destructive">
                      {emailError}
                    </p>
                  )}
                </div>

                <div className="grid gap-2">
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
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="delivery">
            <Card>
              <CardHeader>
                <CardTitle>Delivery</CardTitle>
                <CardDescription>What customers pay to have an order delivered.</CardDescription>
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
                    value={delivery.deliveryFee}
                    onChange={(event) =>
                      setDelivery((prev) => ({ ...prev, deliveryFee: event.target.value }))
                    }
                  />
                </div>

                <div className="grid gap-2">
                  <label
                    htmlFor="free-delivery-minimum"
                    className="text-sm font-medium text-foreground"
                  >
                    Free delivery from (£)
                  </label>
                  <Input
                    id="free-delivery-minimum"
                    type="number"
                    min="0"
                    step="0.01"
                    value={delivery.freeDeliveryMinimum}
                    onChange={(event) =>
                      setDelivery((prev) => ({
                        ...prev,
                        freeDeliveryMinimum: event.target.value,
                      }))
                    }
                  />
                  <p className="text-sm text-muted-foreground">
                    Orders at or above this amount ship without the delivery fee.
                  </p>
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
                    value={delivery.deliveryRadiusKm}
                    onChange={(event) =>
                      setDelivery((prev) => ({ ...prev, deliveryRadiusKm: event.target.value }))
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle>Payments</CardTitle>
                <CardDescription>Choose how customers can pay at checkout.</CardDescription>
              </CardHeader>
              <CardContent>
                <fieldset className="grid gap-0.5">
                  <legend className="mb-2 text-sm font-medium text-foreground">
                    Accepted payment methods
                  </legend>
                  {PAYMENT_METHODS.map((method) => (
                    <label
                      key={method.id}
                      className="flex min-h-10 items-center gap-3 text-sm text-foreground"
                    >
                      <Checkbox
                        checked={payments[method.id]}
                        onCheckedChange={(checked) =>
                          setPayments((prev) => ({ ...prev, [method.id]: checked === true }))
                        }
                      />
                      {method.label}
                    </label>
                  ))}
                </fieldset>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-end">
          <Button type="submit">
            <Save className="size-4" aria-hidden="true" />
            Save settings
          </Button>
        </div>
      </form>
    </div>
  )
}
