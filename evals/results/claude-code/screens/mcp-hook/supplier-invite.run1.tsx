import { useId, useState, type FormEvent } from "react"
import { CircleCheck, Loader2, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

const SUPPLIER_CATEGORIES = [
  { id: "produce", label: "Fresh produce" },
  { id: "bakery", label: "Bakery" },
  { id: "dairy", label: "Dairy and eggs" },
  { id: "meat", label: "Meat and fish" },
  { id: "grocery", label: "Dry grocery" },
  { id: "beverages", label: "Beverages" },
  { id: "household", label: "Household" },
  { id: "frozen", label: "Frozen" },
] as const

const EXAMPLE_SUPPLIER = {
  email: "orders@hillside-farm.example",
  company: "Hillside Farm Co-op",
} as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FormErrors = {
  email?: string
  company?: string
  categories?: string
}

type SendStatus = "idle" | "sending" | "sent"

function sendSupplierInvite(payload: { email: string; company: string; categories: string[] }) {
  // Stands in for the request to the Fernhill backend.
  return new Promise<void>((resolve) => {
    void payload
    window.setTimeout(resolve, 900)
  })
}

export default function SupplierInvitePage() {
  const id = useId()
  const emailId = `${id}-email`
  const emailErrorId = `${id}-email-error`
  const emailHintId = `${id}-email-hint`
  const companyId = `${id}-company`
  const companyErrorId = `${id}-company-error`
  const categoriesErrorId = `${id}-categories-error`

  const [email, setEmail] = useState("")
  const [company, setCompany] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<SendStatus>("idle")
  const [sentTo, setSentTo] = useState("")

  function toggleCategory(categoryId: string, checked: boolean) {
    setSelectedCategories((current) => {
      if (checked) {
        return current.includes(categoryId) ? current : [...current, categoryId]
      }
      return current.filter((value) => value !== categoryId)
    })
    if (errors.categories) {
      setErrors((current) => ({ ...current, categories: undefined }))
    }
  }

  function validate(): FormErrors {
    const next: FormErrors = {}
    const trimmedEmail = email.trim()
    const trimmedCompany = company.trim()

    if (!trimmedEmail) {
      next.email = "Enter the supplier's email address."
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = "Enter an email address like name@company.com."
    }

    if (!trimmedCompany) {
      next.company = "Enter the company name."
    }

    if (selectedCategories.length === 0) {
      next.categories = "Choose at least one category they supply."
    }

    return next
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending") return

    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      email: email.trim(),
      company: company.trim(),
      categories: selectedCategories,
    }

    setStatus("sending")
    try {
      await sendSupplierInvite(payload)
      setSentTo(payload.email)
      setStatus("sent")
      setEmail("")
      setCompany("")
      setSelectedCategories([])
      toast.success(`Invite sent to ${payload.email}`)
    } catch {
      setStatus("idle")
      toast.error("The invite could not be sent. Try again.")
    }
  }

  function inviteAnother() {
    setSentTo("")
    setErrors({})
    setStatus("idle")
  }

  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Invite a supplier</CardTitle>
          <CardDescription>
            They get an email with a link to set up their Fernhill supplier account.
          </CardDescription>
        </CardHeader>

        {status === "sent" ? (
          <>
            <CardContent>
              <div role="status" className="flex items-start gap-3 rounded-md bg-success-subtle p-4 text-sm">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
                <div className="grid gap-1">
                  <p className="font-medium text-foreground">Invite sent</p>
                  <p className="text-muted-foreground">
                    {sentTo} will receive an email with a link to join Fernhill Market. The invite
                    stays pending until they accept it.
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" onClick={inviteAnother}>
                Invite another supplier
              </Button>
            </CardFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="grid gap-6">
              <div className="grid gap-2">
                <label htmlFor={emailId} className="text-sm font-medium text-foreground">
                  Supplier email
                </label>
                <Input
                  id={emailId}
                  type="email"
                  autoComplete="email"
                  placeholder={EXAMPLE_SUPPLIER.email}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (errors.email) setErrors((current) => ({ ...current, email: undefined }))
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? emailErrorId : emailHintId}
                  disabled={status === "sending"}
                />
                {errors.email ? (
                  <p id={emailErrorId} className="text-sm text-destructive">
                    {errors.email}
                  </p>
                ) : (
                  <p id={emailHintId} className="text-sm text-muted-foreground">
                    The invite is sent to this address.
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label htmlFor={companyId} className="text-sm font-medium text-foreground">
                  Company name
                </label>
                <Input
                  id={companyId}
                  autoComplete="organization"
                  placeholder={EXAMPLE_SUPPLIER.company}
                  value={company}
                  onChange={(event) => {
                    setCompany(event.target.value)
                    if (errors.company) setErrors((current) => ({ ...current, company: undefined }))
                  }}
                  aria-invalid={Boolean(errors.company)}
                  aria-describedby={errors.company ? companyErrorId : undefined}
                  disabled={status === "sending"}
                />
                {errors.company ? (
                  <p id={companyErrorId} className="text-sm text-destructive">
                    {errors.company}
                  </p>
                ) : null}
              </div>

              <fieldset
                className="grid gap-2"
                aria-describedby={errors.categories ? categoriesErrorId : undefined}
                disabled={status === "sending"}
              >
                <legend className="text-sm font-medium text-foreground">Categories they supply</legend>
                <p className="text-sm text-muted-foreground">Pick every category that applies.</p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-0 pt-1">
                  {SUPPLIER_CATEGORIES.map((category) => (
                    <label
                      key={category.id}
                      className="flex min-h-10 items-center gap-3 text-sm text-foreground"
                    >
                      <Checkbox
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={(checked) => toggleCategory(category.id, checked === true)}
                      />
                      {category.label}
                    </label>
                  ))}
                </div>
                {errors.categories ? (
                  <p id={categoriesErrorId} className="text-sm text-destructive">
                    {errors.categories}
                  </p>
                ) : null}
              </fieldset>
            </CardContent>

            <CardFooter className="justify-end">
              <Button type="submit" disabled={status === "sending"}>
                {status === "sending" ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    Sending invite…
                  </>
                ) : (
                  <>
                    <Send aria-hidden="true" />
                    Send invite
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
