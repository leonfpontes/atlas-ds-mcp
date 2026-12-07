import { useState, type FormEvent } from "react"
import { CircleAlert, CircleCheck, RotateCcw, Send } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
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

const CATEGORIES = [
  { id: "produce", label: "Fresh produce" },
  { id: "dairy", label: "Dairy and eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "meat", label: "Meat and fish" },
  { id: "dry", label: "Dry goods" },
  { id: "drinks", label: "Drinks" },
  { id: "household", label: "Household" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FormErrors = {
  email?: string
  company?: string
  categories?: string
}

type SentInvite = {
  email: string
  company: string
  categories: string[]
}

export default function InviteSupplierPage() {
  const [email, setEmail] = useState("")
  const [company, setCompany] = useState("")
  const [categories, setCategories] = useState<string[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<SentInvite | null>(null)

  function validate(): FormErrors {
    const found: FormErrors = {}
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      found.email = "Enter the supplier's email address."
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      found.email = "Enter an email address like name@supplier.com."
    }
    if (!company.trim()) {
      found.company = "Enter the company name."
    }
    if (categories.length === 0) {
      found.categories = "Choose at least one category."
    }
    return found
  }

  function toggleCategory(id: string, checked: boolean) {
    setCategories((prev) =>
      checked ? [...prev.filter((c) => c !== id), id] : prev.filter((c) => c !== id)
    )
    setErrors((prev) => ({ ...prev, categories: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate()
    setErrors(found)

    if (Object.keys(found).length > 0) {
      const firstField = found.email
        ? "invite-email"
        : found.company
          ? "invite-company"
          : `invite-category-${CATEGORIES[0].id}`
      document.getElementById(firstField)?.focus()
      return
    }

    const invite: SentInvite = {
      email: email.trim(),
      company: company.trim(),
      categories: CATEGORIES.filter((c) => categories.includes(c.id)).map((c) => c.label),
    }

    setSending(true)
    window.setTimeout(() => {
      setSending(false)
      setSent(invite)
      toast.success(`Invite sent to ${invite.company}`)
    }, 800)
  }

  function resetForm() {
    setEmail("")
    setCompany("")
    setCategories([])
    setErrors({})
    setSent(null)
  }

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto w-full max-w-xl">
        <Card>
          <CardHeader>
            <CardTitle>Invite a supplier</CardTitle>
            <CardDescription>
              The supplier gets an email from Fernhill Market and sets up their own account.
            </CardDescription>
          </CardHeader>

          {sent ? (
            <>
              <CardContent>
                <div role="status" className="grid gap-3">
                  <p className="flex items-center gap-2 font-medium text-success">
                    <CircleCheck className="size-5" aria-hidden="true" />
                    Invite sent to {sent.company}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    We sent an invitation to {sent.email}. The link expires in 7 days.
                  </p>
                  <div className="grid gap-2">
                    <p className="text-sm font-medium">Categories</p>
                    <div className="flex flex-wrap gap-2">
                      {sent.categories.map((label) => (
                        <Badge key={label} variant="secondary">
                          {label}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" onClick={resetForm}>
                  <RotateCcw aria-hidden="true" />
                  Invite another supplier
                </Button>
              </CardFooter>
            </>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <CardContent className="grid gap-6">
                <div className="grid gap-2">
                  <label htmlFor="invite-email" className="text-sm font-medium">
                    Supplier email
                  </label>
                  <Input
                    id="invite-email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@supplier.com"
                    value={email}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "invite-email-error" : "invite-email-hint"}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setErrors((prev) => ({ ...prev, email: undefined }))
                    }}
                  />
                  {errors.email ? (
                    <p id="invite-email-error" className="flex items-center gap-1.5 text-sm text-destructive">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {errors.email}
                    </p>
                  ) : (
                    <p id="invite-email-hint" className="text-sm text-muted-foreground">
                      The invitation is sent to this address.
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
                    placeholder="Hollin Valley Growers"
                    value={company}
                    aria-invalid={!!errors.company}
                    aria-describedby={errors.company ? "invite-company-error" : undefined}
                    onChange={(e) => {
                      setCompany(e.target.value)
                      setErrors((prev) => ({ ...prev, company: undefined }))
                    }}
                  />
                  {errors.company && (
                    <p id="invite-company-error" className="flex items-center gap-1.5 text-sm text-destructive">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {errors.company}
                    </p>
                  )}
                </div>

                <fieldset
                  className="grid gap-0.5"
                  aria-describedby={errors.categories ? "invite-categories-error" : undefined}
                >
                  <legend className="mb-2 text-sm font-medium">Categories they supply</legend>
                  {CATEGORIES.map((category) => (
                    <label
                      key={category.id}
                      className="flex min-h-10 items-center gap-3 text-sm"
                    >
                      <Checkbox
                        id={`invite-category-${category.id}`}
                        checked={categories.includes(category.id)}
                        onCheckedChange={(checked) => toggleCategory(category.id, checked === true)}
                      />
                      {category.label}
                    </label>
                  ))}
                  {errors.categories && (
                    <p id="invite-categories-error" className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {errors.categories}
                    </p>
                  )}
                </fieldset>
              </CardContent>

              <CardFooter>
                <Button type="submit" disabled={sending} aria-busy={sending}>
                  <Send aria-hidden="true" />
                  {sending ? "Sending invite…" : "Send invite"}
                </Button>
              </CardFooter>
            </form>
          )}
        </Card>
      </div>
      <Toaster />
    </main>
  )
}
