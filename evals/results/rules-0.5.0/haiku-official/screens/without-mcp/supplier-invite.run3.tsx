import { useId, useState, type FormEvent } from "react"
import { Building2, CheckCircle2, Loader2, Mail, RotateCcw, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const CATEGORIES = [
  { id: "fresh-produce", label: "Fresh produce" },
  { id: "dairy-eggs", label: "Dairy & eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "meat-seafood", label: "Meat & seafood" },
  { id: "pantry", label: "Pantry & dry goods" },
  { id: "beverages", label: "Beverages" },
  { id: "frozen", label: "Frozen" },
  { id: "household", label: "Household" },
] as const

const SEND_DELAY_MS = 1200
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type FormValues = {
  email: string
  companyName: string
  categories: string[]
}

type FormErrors = Partial<Record<"email" | "companyName" | "categories", string>>

const EMPTY_VALUES: FormValues = {
  email: "",
  companyName: "",
  categories: [],
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.email.trim()) {
    errors.email = "Enter the supplier's contact email."
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address, such as name@supplier.com."
  }

  if (!values.companyName.trim()) {
    errors.companyName = "Enter the supplier's company name."
  } else if (values.companyName.trim().length < 2) {
    errors.companyName = "Company name must be at least 2 characters."
  }

  if (values.categories.length === 0) {
    errors.categories = "Select at least one category the supplier provides."
  }

  return errors
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

export default function InviteSupplierScreen() {
  const ids = useId()
  const emailId = `${ids}-email`
  const emailErrorId = `${ids}-email-error`
  const nameId = `${ids}-name`
  const nameErrorId = `${ids}-name-error`
  const categoriesErrorId = `${ids}-categories-error`

  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSending, setIsSending] = useState(false)
  const [sentTo, setSentTo] = useState<FormValues | null>(null)

  function updateField<K extends "email" | "companyName">(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  function toggleCategory(id: string, checked: boolean) {
    setValues((prev) => ({
      ...prev,
      categories: checked
        ? [...prev.categories, id]
        : prev.categories.filter((c) => c !== id),
    }))
    if (errors.categories) {
      setErrors((prev) => ({ ...prev, categories: undefined }))
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSending) return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      const firstInvalid = event.currentTarget.querySelector<HTMLElement>(
        "[aria-invalid='true']",
      )
      firstInvalid?.focus()
      return
    }

    setIsSending(true)
    try {
      await wait(SEND_DELAY_MS)
      const payload: FormValues = {
        email: values.email.trim(),
        companyName: values.companyName.trim(),
        categories: values.categories,
      }
      setSentTo(payload)
      toast.success("Invitation sent", {
        description: `${payload.companyName} will receive an invite at ${payload.email}.`,
      })
    } catch {
      toast.error("Could not send the invitation", {
        description: "Check your connection and try again.",
      })
    } finally {
      setIsSending(false)
    }
  }

  function resetForm() {
    setValues(EMPTY_VALUES)
    setErrors({})
    setSentTo(null)
  }

  if (sentTo) {
    const categoryLabels = CATEGORIES.filter((c) =>
      sentTo.categories.includes(c.id),
    ).map((c) => c.label)

    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl items-start justify-center bg-background p-6 pt-16">
        <Card className="w-full" role="status" aria-live="polite">
          <CardHeader className="items-center text-center">
            <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10">
              <CheckCircle2 className="size-6 text-primary" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">Invitation sent</CardTitle>
            <CardDescription>
              We emailed <span className="font-medium text-foreground">{sentTo.email}</span> an
              invitation to join Fernhill Market as a supplier. The link stays valid for 14 days.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3 text-sm">
            <div className="rounded-lg border bg-muted/40 p-4">
              <p className="text-muted-foreground">Company</p>
              <p className="font-medium text-foreground">{sentTo.companyName}</p>
            </div>
            <div className="rounded-lg border bg-muted/40 p-4">
              <p className="mb-2 text-muted-foreground">Categories</p>
              <ul className="flex flex-wrap gap-2">
                {categoryLabels.map((label) => (
                  <li
                    key={label}
                    className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-foreground"
                  >
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>

          <CardFooter className="justify-center">
            <Button variant="outline" onClick={resetForm}>
              <RotateCcw aria-hidden="true" />
              Invite another supplier
            </Button>
          </CardFooter>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl items-start justify-center bg-background p-6 pt-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-xl">Invite a supplier</CardTitle>
          <CardDescription>
            Send an invitation to a supplier you already work with, or want to onboard. They will
            set up their account and product catalogue after accepting.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor={emailId}>Contact email</Label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id={emailId}
                  type="email"
                  autoComplete="email"
                  placeholder="orders@supplier.com"
                  className="pl-9"
                  value={values.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  disabled={isSending}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? emailErrorId : undefined}
                />
              </div>
              {errors.email && (
                <p id={emailErrorId} className="text-sm text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor={nameId}>Company name</Label>
              <div className="relative">
                <Building2
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id={nameId}
                  autoComplete="organization"
                  placeholder="Riverside Growers Ltd"
                  className="pl-9"
                  value={values.companyName}
                  onChange={(e) => updateField("companyName", e.target.value)}
                  disabled={isSending}
                  aria-invalid={Boolean(errors.companyName)}
                  aria-describedby={errors.companyName ? nameErrorId : undefined}
                />
              </div>
              {errors.companyName && (
                <p id={nameErrorId} className="text-sm text-destructive">
                  {errors.companyName}
                </p>
              )}
            </div>

            <fieldset
              className="space-y-3"
              disabled={isSending}
              aria-invalid={Boolean(errors.categories)}
              aria-describedby={errors.categories ? categoriesErrorId : undefined}
            >
              <legend className="mb-1 text-sm leading-none font-medium">
                Categories they supply
              </legend>
              <p className="text-sm text-muted-foreground">
                Choose every category that applies. You can change this later.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CATEGORIES.map((category) => {
                  const checkboxId = `${ids}-cat-${category.id}`
                  const checked = values.categories.includes(category.id)
                  return (
                    <div
                      key={category.id}
                      className="flex items-center gap-3 rounded-md border bg-background p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                    >
                      <Checkbox
                        id={checkboxId}
                        checked={checked}
                        onCheckedChange={(next) => toggleCategory(category.id, next === true)}
                      />
                      <Label htmlFor={checkboxId} className="cursor-pointer font-normal">
                        {category.label}
                      </Label>
                    </div>
                  )
                })}
              </div>
              {errors.categories && (
                <p id={categoriesErrorId} className="text-sm text-destructive">
                  {errors.categories}
                </p>
              )}
            </fieldset>
          </CardContent>

          <CardFooter className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={resetForm}
              disabled={isSending}
            >
              Clear form
            </Button>
            <Button type="submit" disabled={isSending} aria-busy={isSending}>
              {isSending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Sending invitation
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
