import { useState, type FormEvent } from "react"
import { Building2, Check, Loader2, Mail, RotateCcw, Send } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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

const CATEGORIES = [
  { id: "produce", label: "Fresh produce" },
  { id: "dairy", label: "Dairy & eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "meat", label: "Meat & poultry" },
  { id: "seafood", label: "Seafood" },
  { id: "grocery", label: "Dry grocery" },
  { id: "beverages", label: "Beverages" },
  { id: "frozen", label: "Frozen" },
  { id: "household", label: "Household" },
  { id: "organic", label: "Organic & specialty" },
] as const

type CategoryId = (typeof CATEGORIES)[number]["id"]

type InvitePayload = {
  email: string
  companyName: string
  categories: CategoryId[]
}

type FormErrors = Partial<Record<"email" | "companyName" | "categories", string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const INITIAL_PAYLOAD: InvitePayload = {
  email: "",
  companyName: "",
  categories: [],
}

// Mock transport. Replace with the real API call.
const sendInvitation = (_payload: InvitePayload): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 900))

function validate(values: InvitePayload): FormErrors {
  const errors: FormErrors = {}

  if (!values.email.trim()) {
    errors.email = "Enter the supplier's email address."
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address, such as name@supplier.com."
  }

  if (!values.companyName.trim()) {
    errors.companyName = "Enter the supplier's company name."
  } else if (values.companyName.trim().length < 2) {
    errors.companyName = "Company name must be at least 2 characters."
  }

  if (values.categories.length === 0) {
    errors.categories = "Select at least one category this supplier provides."
  }

  return errors
}

export default function InviteSupplierPage() {
  const [values, setValues] = useState<InvitePayload>(INITIAL_PAYLOAD)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sent, setSent] = useState<InvitePayload | null>(null)

  const updateField = <K extends keyof InvitePayload>(key: K, value: InvitePayload[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const toggleCategory = (id: CategoryId, checked: boolean) => {
    const next = checked
      ? [...values.categories, id]
      : values.categories.filter((c) => c !== id)
    updateField("categories", next)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload: InvitePayload = {
      email: values.email.trim(),
      companyName: values.companyName.trim(),
      categories: values.categories,
    }

    setIsSubmitting(true)
    try {
      await sendInvitation(payload)
      setSent(payload)
      toast.success(`Invitation sent to ${payload.email}`)
    } catch {
      toast.error("We couldn't send the invitation. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetFlow = () => {
    setValues(INITIAL_PAYLOAD)
    setErrors({})
    setSent(null)
  }

  if (sent) {
    const categoryLabels = sent.categories.map(
      (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id,
    )

    return (
      <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
        <Card>
          <CardHeader className="items-center text-center">
            <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="size-6" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">Invitation sent</CardTitle>
            <CardDescription>
              We've emailed <span className="font-medium text-foreground">{sent.email}</span> an
              invitation to join Fernhill Market as a supplier for{" "}
              <span className="font-medium text-foreground">{sent.companyName}</span>.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            <p className="text-sm font-medium">Categories</p>
            <div className="flex flex-wrap gap-2">
              {categoryLabels.map((label) => (
                <Badge key={label} variant="secondary">
                  {label}
                </Badge>
              ))}
            </div>
            <Alert className="mt-2">
              <Mail aria-hidden="true" />
              <AlertTitle>What happens next</AlertTitle>
              <AlertDescription>
                The invitation expires in 7 days. You'll be notified when the supplier accepts and
                completes their profile.
              </AlertDescription>
            </Alert>
          </CardContent>

          <CardFooter className="justify-center">
            <Button variant="outline" onClick={resetFlow}>
              <RotateCcw data-icon="inline-start" aria-hidden="true" />
              Invite another supplier
            </Button>
          </CardFooter>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Invite a supplier</h1>
        <p className="text-sm text-muted-foreground">
          Send an invitation to a supplier. They'll create an account and confirm the product
          categories they can deliver to Fernhill Market.
        </p>
      </header>

      <form noValidate onSubmit={handleSubmit}>
        <Card>
          <CardContent className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="supplier-email">Contact email</Label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="supplier-email"
                  type="email"
                  autoComplete="off"
                  placeholder="orders@supplier.com"
                  className="pl-9"
                  value={values.email}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "supplier-email-error" : undefined}
                  onChange={(e) => updateField("email", e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              {errors.email && (
                <p id="supplier-email-error" className="text-sm text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="supplier-company">Company name</Label>
              <div className="relative">
                <Building2
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="supplier-company"
                  autoComplete="organization"
                  placeholder="Harbourview Farms Ltd."
                  className="pl-9"
                  value={values.companyName}
                  aria-invalid={Boolean(errors.companyName)}
                  aria-describedby={errors.companyName ? "supplier-company-error" : undefined}
                  onChange={(e) => updateField("companyName", e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              {errors.companyName && (
                <p id="supplier-company-error" className="text-sm text-destructive">
                  {errors.companyName}
                </p>
              )}
            </div>

            <fieldset className="grid gap-3" disabled={isSubmitting}>
              <div className="flex items-center justify-between">
                <legend className="text-sm font-medium leading-none">Categories supplied</legend>
                <Badge variant="outline">{values.categories.length} selected</Badge>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {CATEGORIES.map((category) => {
                  const checked = values.categories.includes(category.id)
                  return (
                    <Label
                      key={category.id}
                      htmlFor={`category-${category.id}`}
                      className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 font-normal transition-colors hover:bg-accent ${
                        checked ? "border-primary bg-primary/5" : ""
                      }`}
                    >
                      <Checkbox
                        id={`category-${category.id}`}
                        checked={checked}
                        onCheckedChange={(state) => toggleCategory(category.id, state === true)}
                      />
                      {category.label}
                    </Label>
                  )
                })}
              </div>
              {errors.categories && (
                <p className="text-sm text-destructive">{errors.categories}</p>
              )}
            </fieldset>
          </CardContent>

          <CardFooter className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={resetFlow} disabled={isSubmitting}>
              Clear
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" data-icon="inline-start" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <Send data-icon="inline-start" aria-hidden="true" />
                  Send invitation
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </main>
  )
}
