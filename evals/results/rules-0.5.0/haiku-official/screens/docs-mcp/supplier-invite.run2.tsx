import { useState, type FormEvent } from "react"
import { CircleAlert, CircleCheck, LoaderCircle, Send } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Toaster } from "@/components/ui/sonner"

const CATEGORIES = [
  { id: "produce", label: "Fresh produce" },
  { id: "bakery", label: "Bakery" },
  { id: "dairy", label: "Dairy and eggs" },
  { id: "meat-fish", label: "Meat and fish" },
  { id: "frozen", label: "Frozen" },
  { id: "beverages", label: "Beverages" },
  { id: "pantry", label: "Pantry" },
  { id: "household", label: "Household" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SEND_DELAY_MS = 800

const FIELD_IDS = {
  companyName: "supplier-company",
  email: "supplier-email",
  categories: `supplier-category-${CATEGORIES[0].id}`,
} as const

type FormState = {
  companyName: string
  email: string
  categories: string[]
}

type FormErrors = Partial<Record<keyof FormState, string>>

type SentInvite = {
  email: string
  categories: string[]
}

const EMPTY_FORM: FormState = {
  companyName: "",
  email: "",
  categories: [],
}

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {}

  if (form.companyName.trim() === "") {
    errors.companyName = "Enter the supplier's company name."
  }

  if (form.email.trim() === "") {
    errors.email = "Enter an email address to send the invitation to."
  } else if (!EMAIL_PATTERN.test(form.email.trim())) {
    errors.email = "Enter an email address like name@company.com."
  }

  if (form.categories.length === 0) {
    errors.categories = "Choose at least one category."
  }

  return errors
}

export default function InviteSupplierScreen() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<SentInvite | null>(null)

  function updateField<K extends "companyName" | "email">(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  function toggleCategory(id: string, on: boolean) {
    setForm((current) => ({
      ...current,
      categories: on
        ? [...current.categories, id]
        : current.categories.filter((item) => item !== id),
    }))
    setErrors((current) => ({ ...current, categories: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return

    const nextErrors = validate(form)
    setErrors(nextErrors)

    const firstError = (Object.keys(nextErrors) as (keyof FormErrors)[])[0]
    if (firstError) {
      document.getElementById(FIELD_IDS[firstError])?.focus()
      return
    }

    setSending(true)
    await new Promise((resolve) => setTimeout(resolve, SEND_DELAY_MS))
    setSending(false)

    const email = form.email.trim()
    setSent({ email, categories: form.categories })
    toast.success(`Invitation sent to ${email}`)
  }

  function inviteAnother() {
    setForm(EMPTY_FORM)
    setErrors({})
    setSent(null)
    document.getElementById(FIELD_IDS.companyName)?.focus()
  }

  const sentCategoryLabels = sent
    ? CATEGORIES.filter((category) => sent.categories.includes(category.id)).map(
        (category) => category.label
      )
    : []

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <Toaster position="bottom-right" />

      <Card className="mx-auto w-full max-w-xl">
        <CardHeader>
          <CardTitle>Invite a supplier</CardTitle>
          <CardDescription>
            Send an invitation to join Fernhill Market as a supplier. They
            choose the categories they can deliver to you.
          </CardDescription>
        </CardHeader>

        {sent ? (
          <>
            <CardContent>
              <Alert variant="success">
                <CircleCheck />
                <AlertTitle>Invitation sent</AlertTitle>
                <AlertDescription>
                  We emailed {sent.email} an invitation to supply Fernhill
                  Market in {sentCategoryLabels.join(", ")}.
                </AlertDescription>
              </Alert>
            </CardContent>
            <CardFooter className="justify-end">
              <Button variant="outline" onClick={inviteAnother}>
                Invite another supplier
              </Button>
            </CardFooter>
          </>
        ) : (
          <form noValidate onSubmit={handleSubmit}>
            <CardContent className="grid gap-6">
              <div className="grid gap-2">
                <label htmlFor={FIELD_IDS.companyName} className="text-sm font-medium">
                  Company name
                </label>
                <Input
                  id={FIELD_IDS.companyName}
                  name="companyName"
                  autoComplete="organization"
                  value={form.companyName}
                  onChange={(event) => updateField("companyName", event.target.value)}
                  aria-invalid={errors.companyName ? true : undefined}
                  aria-describedby={errors.companyName ? `${FIELD_IDS.companyName}-error` : undefined}
                />
                {errors.companyName && (
                  <p
                    id={`${FIELD_IDS.companyName}-error`}
                    className="flex items-center gap-1.5 text-sm text-destructive"
                  >
                    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                    {errors.companyName}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label htmlFor={FIELD_IDS.email} className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id={FIELD_IDS.email}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="orders@supplier.com"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={
                    errors.email
                      ? `${FIELD_IDS.email}-error`
                      : `${FIELD_IDS.email}-hint`
                  }
                />
                {errors.email ? (
                  <p
                    id={`${FIELD_IDS.email}-error`}
                    className="flex items-center gap-1.5 text-sm text-destructive"
                  >
                    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                    {errors.email}
                  </p>
                ) : (
                  <p id={`${FIELD_IDS.email}-hint`} className="text-sm text-muted-foreground">
                    The invitation link is sent to this address.
                  </p>
                )}
              </div>

              <fieldset
                className="grid gap-2"
                aria-describedby={errors.categories ? "supplier-categories-error" : "supplier-categories-hint"}
              >
                <legend className="mb-2 text-sm font-medium">Categories supplied</legend>
                <p id="supplier-categories-hint" className="-mt-1 text-sm text-muted-foreground">
                  Choose at least one.
                </p>

                <div className="grid gap-x-6 sm:grid-cols-2">
                  {CATEGORIES.map((category) => (
                    <label
                      key={category.id}
                      className="flex min-h-10 items-center gap-3 text-sm"
                    >
                      <Checkbox
                        id={`supplier-category-${category.id}`}
                        checked={form.categories.includes(category.id)}
                        onCheckedChange={(checked) =>
                          toggleCategory(category.id, checked === true)
                        }
                      />
                      {category.label}
                    </label>
                  ))}
                </div>

                {errors.categories && (
                  <p
                    id="supplier-categories-error"
                    className="flex items-center gap-1.5 text-sm text-destructive"
                  >
                    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                    {errors.categories}
                  </p>
                )}
              </fieldset>
            </CardContent>

            <CardFooter className="justify-end">
              <Button type="submit" disabled={sending} aria-busy={sending}>
                {sending ? (
                  <>
                    <LoaderCircle className="animate-spin" aria-hidden="true" />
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
        )}
      </Card>
    </main>
  )
}
