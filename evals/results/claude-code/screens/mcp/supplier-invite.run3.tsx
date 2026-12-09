import { useId, useState, type FormEvent } from "react"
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
import { CircleAlert, CircleCheck, LoaderCircle, Send } from "lucide-react"
import { toast } from "sonner"

const SUPPLIER_CATEGORIES = [
  { id: "produce", label: "Fresh produce" },
  { id: "dairy", label: "Dairy and eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "meat-fish", label: "Meat and fish" },
  { id: "pantry", label: "Dry goods and pantry" },
  { id: "drinks", label: "Drinks" },
  { id: "household", label: "Household and cleaning" },
] as const

// Shown as placeholders only, never as prefilled values.
const EXAMPLE_INVITE = {
  companyName: "Hollow Creek Farm",
  email: "orders@hollowcreek.example",
} as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const SEND_DELAY_MS = 800

type CategoryId = (typeof SUPPLIER_CATEGORIES)[number]["id"]

type FormErrors = {
  companyName?: string
  email?: string
  categories?: string
}

export default function SupplierInvitePage() {
  const companyId = useId()
  const companyErrorId = useId()
  const emailId = useId()
  const emailHintId = useId()
  const emailErrorId = useId()
  const categoriesErrorId = useId()

  const [companyName, setCompanyName] = useState("")
  const [email, setEmail] = useState("")
  const [categories, setCategories] = useState<CategoryId[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [sending, setSending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  function toggleCategory(id: CategoryId, next: boolean) {
    setCategories((current) =>
      next ? [...current, id] : current.filter((item) => item !== id),
    )
    if (errors.categories) {
      setErrors((current) => ({ ...current, categories: undefined }))
    }
  }

  function validate(): FormErrors {
    const next: FormErrors = {}
    if (companyName.trim() === "") {
      next.companyName = "Enter the company name."
    }
    if (email.trim() === "") {
      next.email = "Enter an email address."
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      next.email = "Enter an email address like name@company.com."
    }
    if (categories.length === 0) {
      next.categories = "Choose at least one category."
    }
    return next
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return

    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const address = email.trim()
    setSending(true)
    await new Promise((resolve) => setTimeout(resolve, SEND_DELAY_MS))
    setSending(false)
    setSentTo(address)
    toast.success(`Invitation sent to ${address}`)
  }

  function inviteAnother() {
    setCompanyName("")
    setEmail("")
    setCategories([])
    setErrors({})
    setSentTo(null)
  }

  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Invite a supplier</CardTitle>
          <CardDescription>
            They get an email with a link to join Fernhill Market and list the
            categories they supply.
          </CardDescription>
        </CardHeader>

        {sentTo ? (
          <>
            <CardContent>
              <Alert variant="success">
                <CircleCheck aria-hidden="true" />
                <AlertTitle>Invitation sent</AlertTitle>
                <AlertDescription>
                  We sent an invitation to {sentTo}. The supplier can join once
                  they accept the link in the email.
                </AlertDescription>
              </Alert>
            </CardContent>
            <CardFooter>
              <Button variant="outline" onClick={inviteAnother}>
                Invite another supplier
              </Button>
            </CardFooter>
          </>
        ) : (
          <form noValidate onSubmit={handleSubmit}>
            <CardContent className="grid gap-6">
              <div className="grid gap-2">
                <label htmlFor={companyId} className="text-sm font-medium">
                  Company name
                </label>
                <Input
                  id={companyId}
                  type="text"
                  autoComplete="organization"
                  placeholder={EXAMPLE_INVITE.companyName}
                  value={companyName}
                  onChange={(event) => {
                    setCompanyName(event.target.value)
                    if (errors.companyName) {
                      setErrors((current) => ({
                        ...current,
                        companyName: undefined,
                      }))
                    }
                  }}
                  aria-invalid={errors.companyName ? true : undefined}
                  aria-describedby={
                    errors.companyName ? companyErrorId : undefined
                  }
                />
                {errors.companyName ? (
                  <p
                    id={companyErrorId}
                    className="flex items-center gap-1.5 text-sm text-destructive"
                  >
                    <CircleAlert className="size-4" aria-hidden="true" />
                    {errors.companyName}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <label htmlFor={emailId} className="text-sm font-medium">
                  Work email
                </label>
                <Input
                  id={emailId}
                  type="email"
                  autoComplete="email"
                  placeholder={EXAMPLE_INVITE.email}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (errors.email) {
                      setErrors((current) => ({ ...current, email: undefined }))
                    }
                  }}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={
                    errors.email ? `${emailHintId} ${emailErrorId}` : emailHintId
                  }
                />
                <p id={emailHintId} className="text-sm text-muted-foreground">
                  The invitation is sent here. Use the address that handles
                  orders.
                </p>
                {errors.email ? (
                  <p
                    id={emailErrorId}
                    className="flex items-center gap-1.5 text-sm text-destructive"
                  >
                    <CircleAlert className="size-4" aria-hidden="true" />
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <fieldset
                className="grid gap-2"
                aria-describedby={
                  errors.categories ? categoriesErrorId : undefined
                }
              >
                <legend className="mb-2 text-sm font-medium">
                  Categories they supply
                </legend>
                <div className="grid gap-0.5">
                  {SUPPLIER_CATEGORIES.map((category) => (
                    <label
                      key={category.id}
                      className="flex min-h-10 items-center gap-3 text-sm"
                    >
                      <Checkbox
                        checked={categories.includes(category.id)}
                        onCheckedChange={(checked) =>
                          toggleCategory(category.id, checked === true)
                        }
                      />
                      {category.label}
                    </label>
                  ))}
                </div>
                {errors.categories ? (
                  <p
                    id={categoriesErrorId}
                    className="flex items-center gap-1.5 text-sm text-destructive"
                  >
                    <CircleAlert className="size-4" aria-hidden="true" />
                    {errors.categories}
                  </p>
                ) : null}
              </fieldset>
            </CardContent>

            <CardFooter>
              <Button type="submit" disabled={sending}>
                {sending ? (
                  <>
                    <LoaderCircle className="animate-spin" aria-hidden="true" />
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
        )}
      </Card>
    </main>
  )
}
