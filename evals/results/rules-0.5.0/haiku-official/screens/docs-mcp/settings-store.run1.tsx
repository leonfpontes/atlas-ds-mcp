import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"

const STORE_NAME = "Fernhill Market"

const INITIAL_GENERAL = {
  storeName: "Fernhill Market",
  contactEmail: "hello@fernhillmarket.com",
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type GeneralSettings = typeof INITIAL_GENERAL

export default function StoreSettingsPage() {
  const [general, setGeneral] = useState<GeneralSettings>(INITIAL_GENERAL)
  const [savedGeneral, setSavedGeneral] = useState<GeneralSettings>(INITIAL_GENERAL)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [nameError, setNameError] = useState<string | null>(null)

  const handleSaveGeneral = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedName = general.storeName.trim()
    const trimmedEmail = general.contactEmail.trim()

    let hasError = false

    if (trimmedName.length === 0) {
      setNameError("Enter a store name.")
      hasError = true
    } else {
      setNameError(null)
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError("Enter an email address like name@example.com.")
      hasError = true
    } else {
      setEmailError(null)
    }

    if (hasError) return

    const next = { ...general, storeName: trimmedName, contactEmail: trimmedEmail }
    setGeneral(next)
    setSavedGeneral(next)
    toast.success("Store settings saved")
  }

  const handleReset = () => {
    setGeneral(savedGeneral)
    setNameError(null)
    setEmailError(null)
  }

  const isDirty =
    general.storeName !== savedGeneral.storeName ||
    general.contactEmail !== savedGeneral.contactEmail ||
    general.timeZone !== savedGeneral.timeZone

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <Toaster />

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground">Store settings</h1>
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
      </header>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="delivery">Delivery</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>General</CardTitle>
              <CardDescription>
                The name and contact details customers see on receipts and emails.
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSaveGeneral} noValidate>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="store-name" className="text-sm font-medium text-foreground">
                    Store name
                  </label>
                  <Input
                    id="store-name"
                    type="text"
                    value={general.storeName}
                    aria-invalid={nameError !== null}
                    aria-describedby={nameError ? "store-name-error" : undefined}
                    onChange={(e) => {
                      setGeneral((prev) => ({ ...prev, storeName: e.target.value }))
                      if (nameError) setNameError(null)
                    }}
                  />
                  {nameError && (
                    <p id="store-name-error" className="text-sm text-destructive">
                      {nameError}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
                    Contact email
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={general.contactEmail}
                    aria-invalid={emailError !== null}
                    aria-describedby={
                      emailError ? "contact-email-error" : "contact-email-hint"
                    }
                    onChange={(e) => {
                      setGeneral((prev) => ({ ...prev, contactEmail: e.target.value }))
                      if (emailError) setEmailError(null)
                    }}
                  />
                  {emailError ? (
                    <p id="contact-email-error" className="text-sm text-destructive">
                      {emailError}
                    </p>
                  ) : (
                    <p id="contact-email-hint" className="text-sm text-muted-foreground">
                      Customers send questions to this address.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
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
                  <p className="text-sm text-muted-foreground">
                    Opening hours and order cut-offs use this time zone.
                  </p>
                </div>
              </CardContent>

              <CardFooter className="justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  disabled={!isDirty}
                >
                  Discard changes
                </Button>
                <Button type="submit" disabled={!isDirty}>
                  Save general settings
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="delivery" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Delivery</CardTitle>
              <CardDescription>
                Delivery areas, fees and time slots for this store.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                No delivery options are set up yet.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
              <CardDescription>
                Payment methods accepted at checkout for this store.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                No payment methods are connected yet.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  )
}
