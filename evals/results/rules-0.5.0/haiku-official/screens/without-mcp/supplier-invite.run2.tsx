import { useId, useState, type FormEvent } from "react"
import { CheckCircle2, Mail, Send, Building2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

const CATEGORIES = [
  { id: "produce", label: "Fresh produce" },
  { id: "dairy", label: "Dairy & eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "meat", label: "Meat & poultry" },
  { id: "seafood", label: "Seafood" },
  { id: "grocery", label: "Pantry & grocery" },
  { id: "beverages", label: "Beverages" },
  { id: "frozen", label: "Frozen" },
  { id: "household", label: "Household" },
  { id: "organic", label: "Organic" },
] as const

const RECENT_INVITES = [
  { email: "orders@riverbendfarm.co", company: "Riverbend Farm", categories: ["Fresh produce", "Organic"], status: "Accepted" },
  { email: "hello@cedarcreamery.com", company: "Cedar Creamery", categories: ["Dairy & eggs"], status: "Pending" },
] as const

type CategoryId = (typeof CATEGORIES)[number]["id"]

type FormState = {
  email: string
  company: string
  categories: CategoryId[]
}

type FormErrors = Partial<Record<keyof FormState, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMPTY_FORM: FormState = { email: "", company: "", categories: [] }

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {}
  if (!values.email.trim()) {
    errors.email = "Enter the supplier's email address."
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address, for example name@company.com."
  }
  if (!values.company.trim()) {
    errors.company = "Enter the supplier's company name."
  } else if (values.company.trim().length < 2) {
    errors.company = "Company name must be at least 2 characters."
  }
  if (values.categories.length === 0) {
    errors.categories = "Select at least one category they supply."
  }
  return errors
}

export default function InviteSupplierScreen() {
  const baseId = useId()
  const [values, setValues] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle")
  const [sentTo, setSentTo] = useState<{ email: string; company: string } | null>(null)

  const emailId = `${baseId}-email`
  const companyId = `${baseId}-company`
  const categoriesId = `${baseId}-categories`
  const emailErrorId = `${emailId}-error`
  const companyErrorId = `${companyId}-error`
  const categoriesErrorId = `${categoriesId}-error`

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  function toggleCategory(id: CategoryId, checked: boolean) {
    const next = checked
      ? [...values.categories, id]
      : values.categories.filter((c) => c !== id)
    updateField("categories", next)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = (["email", "company", "categories"] as const).find((k) => nextErrors[k])
      if (firstInvalid) {
        document.getElementById(firstInvalid === "categories" ? categoriesId : `${baseId}-${firstInvalid}`)?.focus()
      }
      return
    }

    setStatus("submitting")
    try {
      // Replace with the real API call that creates the invitation.
      await new Promise((resolve) => setTimeout(resolve, 800))
      setSentTo({ email: values.email.trim(), company: values.company.trim() })
      setStatus("sent")
      toast.success("Invitation sent", {
        description: `${values.company.trim()} will receive an email at ${values.email.trim()}.`,
      })
    } catch {
      setStatus("idle")
      toast.error("We couldn't send the invitation", {
        description: "Check your connection and try again.",
      })
    }
  }

  function resetForm() {
    setValues(EMPTY_FORM)
    setErrors({})
    setSentTo(null)
    setStatus("idle")
  }

  const isSubmitting = status === "submitting"

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Invite a supplier</h1>
        <p className="text-sm text-muted-foreground">
          Send an invitation to a supplier so they can list products for Fernhill Market.
        </p>
      </header>

      {status === "sent" && sentTo ? (
        <Card role="status" aria-live="polite">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CheckCircle2 className="size-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-foreground">Invitation sent</h2>
              <p className="text-sm text-muted-foreground">
                We've emailed <span className="font-medium text-foreground">{sentTo.email}</span> an
                invitation to join Fernhill Market as <span className="font-medium text-foreground">{sentTo.company}</span>.
                They'll set up their supplier account from the link in the email.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={resetForm}>
                Invite another supplier
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <form onSubmit={handleSubmit} noValidate>
            <CardHeader>
              <CardTitle>Supplier details</CardTitle>
              <CardDescription>
                We'll use this email to send the invitation. The supplier chooses their own products after they join.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor={emailId}>Email address</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input
                      id={emailId}
                      type="email"
                      autoComplete="off"
                      placeholder="orders@supplier.com"
                      className="pl-9"
                      value={values.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? emailErrorId : undefined}
                      disabled={isSubmitting}
                    />
                  </div>
                  {errors.email && (
                    <p id={emailErrorId} className="text-sm text-destructive">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor={companyId}>Company name</Label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input
                      id={companyId}
                      autoComplete="organization"
                      placeholder="Riverbend Farm"
                      className="pl-9"
                      value={values.company}
                      onChange={(e) => updateField("company", e.target.value)}
                      aria-invalid={Boolean(errors.company)}
                      aria-describedby={errors.company ? companyErrorId : undefined}
                      disabled={isSubmitting}
                    />
                  </div>
                  {errors.company && (
                    <p id={companyErrorId} className="text-sm text-destructive">
                      {errors.company}
                    </p>
                  )}
                </div>
              </div>

              <fieldset
                className="flex flex-col gap-3"
                aria-describedby={errors.categories ? categoriesErrorId : undefined}
                disabled={isSubmitting}
              >
                <legend className="text-sm leading-none font-medium text-foreground">
                  Categories they supply
                </legend>
                <p className="text-sm text-muted-foreground">Select every category that applies.</p>
                <div id={categoriesId} tabIndex={-1} className="grid gap-3 sm:grid-cols-2">
                  {CATEGORIES.map((category) => {
                    const checkboxId = `${baseId}-cat-${category.id}`
                    const checked = values.categories.includes(category.id)
                    return (
                      <div
                        key={category.id}
                        className="flex items-center gap-3 rounded-md border border-border p-3 has-[[data-state=checked]]:border-primary"
                      >
                        <Checkbox
                          id={checkboxId}
                          checked={checked}
                          onCheckedChange={(next) => toggleCategory(category.id, next === true)}
                          aria-invalid={Boolean(errors.categories)}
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

            <CardFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={resetForm} disabled={isSubmitting}>
                Clear
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                <Send className="size-4" aria-hidden="true" />
                {isSubmitting ? "Sending invitation…" : "Send invitation"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}

      <section aria-labelledby={`${baseId}-recent`} className="flex flex-col gap-3">
        <h2 id={`${baseId}-recent`} className="text-base font-semibold text-foreground">
          Recent invitations
        </h2>
        <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
          {RECENT_INVITES.map((invite) => (
            <li key={invite.email} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-foreground">{invite.company}</span>
                <span className="text-sm text-muted-foreground">{invite.email}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {invite.categories.map((label) => (
                  <Badge key={label} variant="secondary">
                    {label}
                  </Badge>
                ))}
                <Badge variant={invite.status === "Accepted" ? "default" : "outline"}>{invite.status}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
