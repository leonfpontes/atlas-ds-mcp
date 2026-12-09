import { useId, useState, type FormEvent } from "react"
import { CircleCheck, LoaderCircle, Send } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const SUPPLIER_CATEGORIES = [
  { id: "produce", label: "Fresh produce", count: 124 },
  { id: "dairy", label: "Dairy and eggs", count: 38 },
  { id: "bakery", label: "Bakery", count: 21 },
  { id: "meat", label: "Meat and fish", count: 17 },
  { id: "dry-goods", label: "Dry goods", count: 96 },
  { id: "drinks", label: "Drinks", count: 54 },
  { id: "household", label: "Household", count: 33 },
] as const

const EXAMPLE_SUPPLIER = {
  email: "orders@example-farm.co.uk",
  companyName: "Example Farm Co-op",
} as const

const SEND_DELAY_MS = 600
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type CategoryId = (typeof SUPPLIER_CATEGORIES)[number]["id"]

type FormValues = {
  email: string
  companyName: string
  categories: CategoryId[]
}

type FormErrors = Partial<Record<keyof FormValues, string>>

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
    errors.email = "Enter an email address like name@company.com."
  }

  if (!companyName) {
    errors.companyName = "Enter the company name."
  }

  if (values.categories.length === 0) {
    errors.categories = "Choose at least one category they supply."
  }

  return errors
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

export default function SupplierInvitePage() {
  const emailId = useId()
  const emailErrorId = useId()
  const companyId = useId()
  const companyErrorId = useId()
  const categoriesErrorId = useId()

  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSending, setIsSending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const toggleCategory = (id: CategoryId, checked: boolean) => {
    setValues((current) => ({
      ...current,
      categories: checked
        ? [...current.categories, id]
        : current.categories.filter((category) => category !== id),
    }))
    if (errors.categories) {
      setErrors((current) => ({ ...current, categories: undefined }))
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSending) return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSending(true)
    try {
      await wait(SEND_DELAY_MS)
      const email = values.email.trim()
      setSentTo(email)
      toast.success(`Invitation sent to ${email}`)
    } finally {
      setIsSending(false)
    }
  }

  const inviteAnother = () => {
    setValues(EMPTY_FORM)
    setErrors({})
    setSentTo(null)
  }

  if (sentTo) {
    return (
      <div className="mx-auto w-full max-w-xl p-6">
        <Card>
          <CardHeader>
            <CardTitle>Invitation sent</CardTitle>
            <CardDescription>
              We emailed {sentTo}. They can create a supplier account from the
              link, and their company will appear here once they accept.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="success">
              <CircleCheck aria-hidden="true" />
              Pending acceptance
            </Badge>
          </CardContent>
          <CardFooter>
            <Button variant="outline" onClick={inviteAnother}>
              Invite another supplier
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Invite a supplier</CardTitle>
          <CardDescription>
            Send an invitation by email. The supplier confirms their company
            details and the categories they supply.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-6">
            <div className="grid gap-2">
              <label htmlFor={emailId} className="text-sm font-medium">
                Supplier email
              </label>
              <Input
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder={EXAMPLE_SUPPLIER.email}
                value={values.email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? emailErrorId : undefined}
                onChange={(event) => {
                  const email = event.target.value
                  setValues((current) => ({ ...current, email }))
                }}
              />
              {errors.email ? (
                <p id={emailErrorId} className="text-sm text-destructive">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <label htmlFor={companyId} className="text-sm font-medium">
                Company name
              </label>
              <Input
                id={companyId}
                autoComplete="organization"
                placeholder={EXAMPLE_SUPPLIER.companyName}
                value={values.companyName}
                aria-invalid={Boolean(errors.companyName)}
                aria-describedby={
                  errors.companyName ? companyErrorId : undefined
                }
                onChange={(event) => {
                  const companyName = event.target.value
                  setValues((current) => ({ ...current, companyName }))
                }}
              />
              {errors.companyName ? (
                <p id={companyErrorId} className="text-sm text-destructive">
                  {errors.companyName}
                </p>
              ) : null}
            </div>

            <fieldset
              className="grid gap-1"
              aria-describedby={errors.categories ? categoriesErrorId : undefined}
            >
              <legend className="mb-2 text-sm font-medium">
                Categories they supply
              </legend>
              <p className="mb-2 text-sm text-muted-foreground">
                Select every category that applies. Supplier counts show how
                many products each category already has.
              </p>
              {SUPPLIER_CATEGORIES.map((category) => {
                const checked = values.categories.includes(category.id)
                return (
                  <label
                    key={category.id}
                    className="flex min-h-10 items-center gap-3 text-sm"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(state) =>
                        toggleCategory(category.id, state === true)
                      }
                    />
                    {category.label}
                    <span className="ml-auto font-mono text-[13px] text-muted-foreground">
                      {category.count}
                    </span>
                  </label>
                )
              })}
              {errors.categories ? (
                <p
                  id={categoriesErrorId}
                  className="mt-2 text-sm text-destructive"
                >
                  {errors.categories}
                </p>
              ) : null}
            </fieldset>
          </CardContent>

          <CardFooter className="justify-end">
            <Button type="submit" disabled={isSending}>
              {isSending ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Send aria-hidden="true" />
              )}
              {isSending ? "Sending invitation" : "Send invitation"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
