import { useState, type FormEvent } from "react"
import { CircleAlert, MailCheck, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

// Toaster is mounted once at the app root (see Sonner in Atlas).

const SUPPLIER_CATEGORIES = [
  { id: "produce", label: "Fresh produce" },
  { id: "dairy", label: "Dairy and eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "meat", label: "Meat and fish" },
  { id: "dry", label: "Dry goods" },
  { id: "beverages", label: "Beverages" },
  { id: "frozen", label: "Frozen" },
  { id: "household", label: "Household" },
]

type FormValues = {
  email: string
  company: string
  categories: string[]
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (!values.email.trim()) {
    errors.email = "Enter the supplier's work email."
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter an email like name@company.com."
  }
  if (!values.company.trim()) {
    errors.company = "Enter the company name."
  }
  if (values.categories.length === 0) {
    errors.categories = "Choose at least one category the supplier provides."
  }
  return errors
}

const EMPTY_VALUES: FormValues = { email: "", company: "", categories: [] }

export default function InviteSupplierPage() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  function toggleCategory(id: string, checked: boolean) {
    setValues((prev) => ({
      ...prev,
      categories: checked
        ? [...prev.categories, id]
        : prev.categories.filter((c) => c !== id),
    }))
    setErrors((prev) => ({ ...prev, categories: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = event.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']")
      firstInvalid?.focus()
      return
    }

    setSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setSubmitting(false)
    setSentTo(values.email.trim())
    toast.success(`Invitation sent to ${values.email.trim()}`)
  }

  function inviteAnother() {
    setValues(EMPTY_VALUES)
    setErrors({})
    setSentTo(null)
  }

  if (sentTo) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-10">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3 text-success">
              <MailCheck className="size-6" aria-hidden="true" />
              <CardTitle>Invitation sent</CardTitle>
            </div>
            <CardDescription>
              {`We emailed ${sentTo}. The supplier can create an account and join Fernhill Market. The invitation expires in 7 days.`}
            </CardDescription>
          </CardHeader>
          <CardFooter className="gap-3">
            <Button variant="outline" onClick={inviteAnother}>
              Invite another supplier
            </Button>
          </CardFooter>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Invite a supplier</CardTitle>
          <CardDescription>
            Send an invitation to a supplier. They will receive an email with a link to join Fernhill Market.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-6">
            <div className="grid gap-2">
              <label htmlFor="invite-email" className="text-sm font-medium">
                Work email
              </label>
              <Input
                id="invite-email"
                type="email"
                autoComplete="off"
                placeholder="orders@harbourfarm.example"
                value={values.email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "invite-email-error" : undefined}
                onChange={(e) => {
                  const email = e.target.value
                  setValues((prev) => ({ ...prev, email }))
                  setErrors((prev) => ({ ...prev, email: undefined }))
                }}
              />
              {errors.email && (
                <p id="invite-email-error" className="flex items-center gap-2 text-sm text-destructive">
                  <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                  {errors.email}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor="invite-company" className="text-sm font-medium">
                Company name
              </label>
              <Input
                id="invite-company"
                autoComplete="organization"
                placeholder="Harbour Farm Co-op"
                value={values.company}
                aria-invalid={Boolean(errors.company)}
                aria-describedby={errors.company ? "invite-company-error" : undefined}
                onChange={(e) => {
                  const company = e.target.value
                  setValues((prev) => ({ ...prev, company }))
                  setErrors((prev) => ({ ...prev, company: undefined }))
                }}
              />
              {errors.company && (
                <p id="invite-company-error" className="flex items-center gap-2 text-sm text-destructive">
                  <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                  {errors.company}
                </p>
              )}
            </div>

            <fieldset
              className="grid gap-0.5"
              aria-invalid={Boolean(errors.categories)}
              aria-describedby={errors.categories ? "invite-categories-error" : "invite-categories-hint"}
            >
              <legend className="mb-1 text-sm font-medium">Categories they supply</legend>
              <p id="invite-categories-hint" className="mb-2 text-sm text-muted-foreground">
                Pick every category that applies.
              </p>
              {SUPPLIER_CATEGORIES.map((category) => (
                <label key={category.id} className="flex min-h-10 items-center gap-3 text-sm">
                  <Checkbox
                    checked={values.categories.includes(category.id)}
                    onCheckedChange={(checked) => toggleCategory(category.id, checked === true)}
                  />
                  {category.label}
                </label>
              ))}
              {errors.categories && (
                <p id="invite-categories-error" className="mt-2 flex items-center gap-2 text-sm text-destructive">
                  <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                  {errors.categories}
                </p>
              )}
            </fieldset>
          </CardContent>

          <CardFooter className="justify-end gap-3">
            <Button type="submit" disabled={submitting} aria-busy={submitting}>
              <Send aria-hidden="true" />
              {submitting ? "Sending invitation…" : "Send invitation"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  )
}
