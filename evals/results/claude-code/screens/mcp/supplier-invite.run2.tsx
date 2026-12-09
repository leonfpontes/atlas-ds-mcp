import { useState, type FormEvent } from "react"
import { CircleAlert, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

const SUPPLIER_CATEGORIES = [
  { id: "produce", label: "Fresh produce" },
  { id: "dairy", label: "Dairy and eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "meat", label: "Meat and fish" },
  { id: "dry-goods", label: "Dry goods" },
  { id: "beverages", label: "Beverages" },
  { id: "household", label: "Household" },
] as const

const EXAMPLE_INVITE = {
  email: "contact@example-farm.test",
  companyName: "Example Farm Co.",
}

const SEND_DELAY_MS = 800

type CategoryId = (typeof SUPPLIER_CATEGORIES)[number]["id"]

type FormState = {
  email: string
  companyName: string
  categories: CategoryId[]
}

type FormErrors = Partial<Record<"email" | "companyName" | "categories", string>>

const EMPTY_FORM: FormState = {
  email: "",
  companyName: "",
  categories: [],
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {}

  if (!form.email.trim()) {
    errors.email = "Enter the supplier's email address."
  } else if (!EMAIL_PATTERN.test(form.email.trim())) {
    errors.email = "Enter an email address like name@company.com."
  }

  if (!form.companyName.trim()) {
    errors.companyName = "Enter the supplier's company name."
  }

  if (form.categories.length === 0) {
    errors.categories = "Choose at least one category they supply."
  }

  return errors
}

// Stand-in for the real request. Replace the body with the invite API call.
function sendInvite(_invite: FormState): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, SEND_DELAY_MS)
  })
}

export default function SupplierInviteScreen() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSending, setIsSending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    if (errors[key as keyof FormErrors]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key as keyof FormErrors]
        return next
      })
    }
  }

  function toggleCategory(id: CategoryId, checked: boolean) {
    const next = checked
      ? [...form.categories, id]
      : form.categories.filter((category) => category !== id)
    updateField("categories", next)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = event.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']")
      firstInvalid?.focus()
      return
    }

    setIsSending(true)
    try {
      await sendInvite({ ...form, email: form.email.trim(), companyName: form.companyName.trim() })
      setSentTo(form.email.trim())
      toast.success(`Invitation sent to ${form.email.trim()}`)
      setForm(EMPTY_FORM)
      setErrors({})
    } finally {
      setIsSending(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Invite a supplier</CardTitle>
          <CardDescription>
            They get an email with a link to create their Fernhill Market supplier account. Pick the
            categories they will supply so the right buyers see their products.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-6">
            <div className="grid gap-2">
              <label htmlFor="supplier-email" className="text-sm font-medium">
                Supplier email
              </label>
              <Input
                id="supplier-email"
                type="email"
                autoComplete="off"
                placeholder={EXAMPLE_INVITE.email}
                value={form.email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "supplier-email-error" : undefined}
                onChange={(event) => updateField("email", event.target.value)}
              />
              {errors.email && (
                <p id="supplier-email-error" className="flex items-center gap-2 text-sm text-destructive">
                  <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                  {errors.email}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor="supplier-company" className="text-sm font-medium">
                Company name
              </label>
              <Input
                id="supplier-company"
                type="text"
                autoComplete="organization"
                placeholder={EXAMPLE_INVITE.companyName}
                value={form.companyName}
                aria-invalid={Boolean(errors.companyName)}
                aria-describedby={errors.companyName ? "supplier-company-error" : undefined}
                onChange={(event) => updateField("companyName", event.target.value)}
              />
              {errors.companyName && (
                <p id="supplier-company-error" className="flex items-center gap-2 text-sm text-destructive">
                  <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                  {errors.companyName}
                </p>
              )}
            </div>

            <fieldset
              className="grid gap-0.5"
              aria-invalid={Boolean(errors.categories)}
              aria-describedby={errors.categories ? "supplier-categories-error" : undefined}
            >
              <legend className="mb-2 text-sm font-medium">Categories they supply</legend>
              {SUPPLIER_CATEGORIES.map((category) => (
                <label key={category.id} className="flex min-h-10 items-center gap-3 text-sm">
                  <Checkbox
                    checked={form.categories.includes(category.id)}
                    onCheckedChange={(checked) => toggleCategory(category.id, checked === true)}
                  />
                  {category.label}
                </label>
              ))}
              {errors.categories && (
                <p id="supplier-categories-error" className="mt-2 flex items-center gap-2 text-sm text-destructive">
                  <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                  {errors.categories}
                </p>
              )}
            </fieldset>

            {sentTo && (
              <p className="text-sm text-muted-foreground" role="status">
                Last invitation sent to {sentTo}. You can invite another supplier below.
              </p>
            )}
          </CardContent>

          <CardFooter className="justify-end">
            <Button type="submit" disabled={isSending}>
              <Send aria-hidden="true" />
              {isSending ? "Sending invitation..." : "Send invitation"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  )
}
