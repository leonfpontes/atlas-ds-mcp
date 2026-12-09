import { useState, type FormEvent } from "react"
import { CircleAlert, CircleCheck, Loader2, Send } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"

const SUPPLIER_CATEGORIES = [
  { id: "fresh-produce", label: "Fresh produce" },
  { id: "bakery", label: "Bakery" },
  { id: "dairy-eggs", label: "Dairy and eggs" },
  { id: "meat-fish", label: "Meat and fish" },
  { id: "dry-goods", label: "Dry goods" },
  { id: "beverages", label: "Beverages" },
  { id: "household", label: "Household" },
  { id: "frozen", label: "Frozen" },
]

const EMAIL_PLACEHOLDER = "name@supplier.com"
const COMPANY_PLACEHOLDER = "Harbour Farm Co."
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type InviteDraft = {
  email: string
  companyName: string
  categoryIds: string[]
}

type InviteErrors = {
  email?: string
  companyName?: string
  categories?: string
}

// Stand-in for the real request to the Fernhill Market API.
// Replace the body with the call that creates the invite and emails the supplier.
async function sendSupplierInvite(invite: InviteDraft): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  if (!EMAIL_PATTERN.test(invite.email)) {
    throw new Error("The invite could not be sent to that address.")
  }
}

function validateInvite(draft: InviteDraft): InviteErrors {
  const errors: InviteErrors = {}
  const email = draft.email.trim()
  if (email === "") {
    errors.email = "Enter the supplier's work email."
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter an email in the form name@company.com."
  }
  if (draft.companyName.trim() === "") {
    errors.companyName = "Enter the company name."
  }
  if (draft.categoryIds.length === 0) {
    errors.categories = "Choose at least one category they supply."
  }
  return errors
}

export default function SupplierInvitePage() {
  const [email, setEmail] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [categoryIds, setCategoryIds] = useState<string[]>([])
  const [errors, setErrors] = useState<InviteErrors>({})
  const [isSending, setIsSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const [sent, setSent] = useState<InviteDraft | null>(null)

  const toggleCategory = (id: string, checked: boolean) => {
    setCategoryIds((current) =>
      checked ? [...current, id] : current.filter((value) => value !== id),
    )
    setErrors((current) => ({ ...current, categories: undefined }))
  }

  const resetForm = () => {
    setEmail("")
    setCompanyName("")
    setCategoryIds([])
    setErrors({})
    setSendError(null)
    setSent(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: InviteDraft = {
      email: email.trim(),
      companyName: companyName.trim(),
      categoryIds,
    }
    const nextErrors = validateInvite(draft)
    setErrors(nextErrors)
    setSendError(null)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSending(true)
    try {
      await sendSupplierInvite(draft)
      setSent(draft)
      toast.success(`Invite sent to ${draft.companyName}`)
    } catch (error) {
      setSendError(
        error instanceof Error
          ? error.message
          : "The invite could not be sent. Try again.",
      )
    } finally {
      setIsSending(false)
    }
  }

  const sentCategoryLabels = sent
    ? SUPPLIER_CATEGORIES.filter((category) =>
        sent.categoryIds.includes(category.id),
      ).map((category) => category.label)
    : []

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
      <Toaster position="bottom-right" />

      {sent ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CircleCheck className="size-5 text-success" aria-hidden="true" />
              Invite sent
            </CardTitle>
            <CardDescription>
              {sent.companyName} will get an email at {sent.email} with a link
              to join Fernhill Market as a supplier.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <p className="font-medium">Categories</p>
            <ul className="list-disc pl-5 text-muted-foreground">
              {sentCategoryLabels.map((label) => (
                <li key={label}>{label}</li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" onClick={resetForm}>
              Invite another supplier
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Invite a supplier</CardTitle>
            <CardDescription>
              They receive an email with a link to set up their supplier
              account. Their products appear after you approve them.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="grid gap-6">
              {sendError ? (
                <Alert variant="destructive">
                  <CircleAlert aria-hidden="true" />
                  <AlertTitle>The invite was not sent</AlertTitle>
                  <AlertDescription>
                    {sendError} Check the details and send it again.
                  </AlertDescription>
                </Alert>
              ) : null}

              <div className="grid gap-2">
                <label htmlFor="supplier-email" className="text-sm font-medium">
                  Work email
                </label>
                <Input
                  id="supplier-email"
                  type="email"
                  autoComplete="email"
                  placeholder={EMAIL_PLACEHOLDER}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setErrors((current) => ({ ...current, email: undefined }))
                  }}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? "supplier-email-error" : undefined}
                />
                {errors.email ? (
                  <p id="supplier-email-error" className="text-sm text-destructive">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <label htmlFor="supplier-company" className="text-sm font-medium">
                  Company name
                </label>
                <Input
                  id="supplier-company"
                  autoComplete="organization"
                  placeholder={COMPANY_PLACEHOLDER}
                  value={companyName}
                  onChange={(event) => {
                    setCompanyName(event.target.value)
                    setErrors((current) => ({ ...current, companyName: undefined }))
                  }}
                  aria-invalid={errors.companyName ? true : undefined}
                  aria-describedby={
                    errors.companyName ? "supplier-company-error" : undefined
                  }
                />
                {errors.companyName ? (
                  <p id="supplier-company-error" className="text-sm text-destructive">
                    {errors.companyName}
                  </p>
                ) : null}
              </div>

              <fieldset
                className="grid gap-0.5"
                aria-describedby={errors.categories ? "supplier-categories-error" : undefined}
              >
                <legend className="mb-2 text-sm font-medium">
                  What do they supply?
                </legend>
                {SUPPLIER_CATEGORIES.map((category) => (
                  <label
                    key={category.id}
                    className="flex min-h-10 items-center gap-3 text-sm"
                  >
                    <Checkbox
                      checked={categoryIds.includes(category.id)}
                      onCheckedChange={(checked) =>
                        toggleCategory(category.id, checked === true)
                      }
                    />
                    {category.label}
                  </label>
                ))}
                {errors.categories ? (
                  <p id="supplier-categories-error" className="mt-2 text-sm text-destructive">
                    {errors.categories}
                  </p>
                ) : null}
              </fieldset>
            </CardContent>

            <CardFooter className="justify-end">
              <Button type="submit" disabled={isSending}>
                {isSending ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Send aria-hidden="true" />
                )}
                {isSending ? "Sending invite" : "Send invite"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}
    </main>
  )
}
