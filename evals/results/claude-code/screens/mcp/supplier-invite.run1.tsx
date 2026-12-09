import { useState, type FormEvent } from "react"
import { CircleAlert, Loader2, Send, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

const SUPPLIER_CATEGORIES = [
  { id: "fresh-produce", label: "Fresh produce" },
  { id: "dairy-eggs", label: "Dairy and eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "meat-fish", label: "Meat and fish" },
  { id: "dry-goods", label: "Dry goods" },
  { id: "beverages", label: "Beverages" },
  { id: "household", label: "Household" },
] as const

const EXAMPLE_FIELDS = {
  email: "name@supplier.com",
  companyName: "Example Farm Co.",
} as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const COMPANY_NAME_MAX_LENGTH = 120

type FormValues = {
  email: string
  companyName: string
  categories: string[]
}

type FormErrors = Partial<Record<keyof FormValues, string>>

type InvitePayload = {
  email: string
  companyName: string
  categories: string[]
}

const EMPTY_FORM: FormValues = {
  email: "",
  companyName: "",
  categories: [],
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  const email = values.email.trim()
  const companyName = values.companyName.trim()

  if (!email) {
    errors.email = "Enter the supplier's email address."
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = `Enter an email address like ${EXAMPLE_FIELDS.email}.`
  }

  if (!companyName) {
    errors.companyName = "Enter the company name."
  } else if (companyName.length > COMPANY_NAME_MAX_LENGTH) {
    errors.companyName = `Use ${COMPANY_NAME_MAX_LENGTH} characters or fewer.`
  }

  if (values.categories.length === 0) {
    errors.categories = "Choose at least one category they supply."
  }

  return errors
}

// Stand-in for the real request. Replace the body with the call to the
// Fernhill Market invitations endpoint; it should reject when the send fails.
async function sendInvitation(_payload: InvitePayload): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 900))
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="flex items-center gap-2 text-sm text-destructive">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  )
}

export default function SupplierInvitePage() {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSending, setIsSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  function updateField<K extends "email" | "companyName">(field: K, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function toggleCategory(id: string, checked: boolean) {
    setValues((prev) => ({
      ...prev,
      categories: checked
        ? [...prev.categories, id]
        : prev.categories.filter((category) => category !== id),
    }))
    setErrors((prev) => ({ ...prev, categories: undefined }))
  }

  function resetForm() {
    setValues(EMPTY_FORM)
    setErrors({})
    setSendError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSending) return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    setSendError(null)
    if (Object.keys(nextErrors).length > 0) return

    const payload: InvitePayload = {
      email: values.email.trim(),
      companyName: values.companyName.trim(),
      categories: values.categories,
    }

    setIsSending(true)
    try {
      await sendInvitation(payload)
      toast.success(`Invitation sent to ${payload.email}`, {
        description: `${payload.companyName} will get a link to join Fernhill Market.`,
      })
      resetForm()
    } catch {
      setSendError(
        "The invitation was not sent. Check your connection and try again. Your entries are still here."
      )
    } finally {
      setIsSending(false)
    }
  }

  const hasErrors = Object.keys(errors).length > 0

  return (
    <main className="mx-auto w-full max-w-xl p-4 sm:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Invite a supplier</CardTitle>
          <CardDescription>
            Send an invitation to a supplier. They choose a password and then
            see the categories you listed.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-6">
            {sendError && (
              <Alert variant="destructive">
                <TriangleAlert />
                <AlertTitle>Invitation not sent</AlertTitle>
                <AlertDescription>{sendError}</AlertDescription>
              </Alert>
            )}

            {hasErrors && (
              <p className="text-sm text-muted-foreground">
                Fix the fields marked below, then send the invitation again.
              </p>
            )}

            <div className="grid gap-2">
              <label htmlFor="supplier-email" className="text-sm font-medium">
                Work email
              </label>
              <Input
                id="supplier-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={EXAMPLE_FIELDS.email}
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "supplier-email-error" : undefined}
              />
              <FieldError id="supplier-email-error" message={errors.email} />
            </div>

            <div className="grid gap-2">
              <label htmlFor="supplier-company" className="text-sm font-medium">
                Company name
              </label>
              <Input
                id="supplier-company"
                name="companyName"
                autoComplete="organization"
                placeholder={EXAMPLE_FIELDS.companyName}
                value={values.companyName}
                onChange={(event) => updateField("companyName", event.target.value)}
                aria-invalid={Boolean(errors.companyName)}
                aria-describedby={
                  errors.companyName ? "supplier-company-error" : undefined
                }
              />
              <FieldError id="supplier-company-error" message={errors.companyName} />
            </div>

            <fieldset
              className="grid gap-2"
              aria-describedby={errors.categories ? "supplier-categories-error" : undefined}
            >
              <legend className="mb-1 text-sm font-medium">Categories they supply</legend>
              <p className="text-sm text-muted-foreground">
                Choose every category this supplier can deliver.
              </p>
              <div className="grid gap-0.5 sm:grid-cols-2">
                {SUPPLIER_CATEGORIES.map((category) => (
                  <label
                    key={category.id}
                    className="flex min-h-10 items-center gap-3 text-sm"
                  >
                    <Checkbox
                      checked={values.categories.includes(category.id)}
                      onCheckedChange={(checked) =>
                        toggleCategory(category.id, checked === true)
                      }
                    />
                    {category.label}
                  </label>
                ))}
              </div>
              <FieldError id="supplier-categories-error" message={errors.categories} />
            </fieldset>
          </CardContent>

          <CardFooter className="justify-end gap-3">
            <Button type="button" variant="outline" onClick={resetForm} disabled={isSending}>
              Clear form
            </Button>
            <Button type="submit" disabled={isSending}>
              {isSending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Sending invitation…
                </>
              ) : (
                <>
                  <Send aria-hidden="true" />
                  Send invitation
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  )
}
