import { useId, useState, type FormEvent } from "react"
import { CircleAlert, CircleCheck, Send, UserPlus } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Toaster } from "@/components/ui/sonner"

const CATEGORIES = [
  { id: "produce", label: "Fresh produce", count: 214 },
  { id: "dairy", label: "Dairy and eggs", count: 96 },
  { id: "bakery", label: "Bakery", count: 58 },
  { id: "meat-fish", label: "Meat and fish", count: 41 },
  { id: "dry-goods", label: "Dry goods", count: 372 },
  { id: "beverages", label: "Beverages", count: 129 },
  { id: "frozen", label: "Frozen", count: 37 },
  { id: "household", label: "Household", count: 84 },
] as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FormErrors = {
  email?: string
  companyName?: string
  categories?: string
}

export default function InviteSupplierPage() {
  const emailId = useId()
  const companyId = useId()
  const categoriesId = useId()
  const emailErrorId = useId()
  const companyErrorId = useId()
  const categoriesErrorId = useId()

  const [email, setEmail] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSending, setIsSending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const toggleCategory = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((c) => c !== id) : [...current, id]
    )
    if (errors.categories) setErrors((e) => ({ ...e, categories: undefined }))
  }

  const validate = (): FormErrors => {
    const next: FormErrors = {}
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      next.email = "Enter the supplier's work email address."
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = "Enter an email address like name@company.com."
    }
    if (!companyName.trim()) {
      next.companyName = "Enter the company name as it appears on invoices."
    }
    if (selected.length === 0) {
      next.categories = "Choose at least one category the supplier delivers."
    }
    return next
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSending(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 900))
      const address = email.trim()
      setSentTo(address)
      toast.success("Invitation sent")
    } finally {
      setIsSending(false)
    }
  }

  const resetForm = () => {
    setEmail("")
    setCompanyName("")
    setSelected([])
    setErrors({})
    setSentTo(null)
  }

  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Invite a supplier</h1>
        <p className="text-sm text-muted-foreground">
          The supplier gets an email with a link to create an account and confirm their categories.
        </p>
      </div>

      <Card>
        {sentTo ? (
          <>
            <CardHeader>
              <CardTitle>Invitation sent</CardTitle>
              <CardDescription>The supplier can now accept from their inbox.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Alert variant="success" role="status">
                <CircleCheck />
                <AlertTitle>Invitation sent to {sentTo}</AlertTitle>
                <AlertDescription>
                  The link stays valid for 14 days. You will see the supplier in Suppliers once they accept.
                </AlertDescription>
              </Alert>
            </CardContent>
            <CardFooter className="justify-end">
              <Button variant="outline" onClick={resetForm}>
                <UserPlus />
                Invite another supplier
              </Button>
            </CardFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate aria-busy={isSending}>
            <CardHeader>
              <CardTitle>Supplier details</CardTitle>
              <CardDescription>All fields are required.</CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label htmlFor={emailId} className="text-sm font-medium text-foreground">
                  Work email
                </label>
                <Input
                  id={emailId}
                  type="email"
                  autoComplete="email"
                  placeholder="orders@supplier.com"
                  value={email}
                  disabled={isSending}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? emailErrorId : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                  }}
                />
                {errors.email && (
                  <p id={emailErrorId} className="flex items-center gap-1.5 text-sm text-destructive">
                    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor={companyId} className="text-sm font-medium text-foreground">
                  Company name
                </label>
                <Input
                  id={companyId}
                  autoComplete="organization"
                  placeholder="Hollow Brook Farms Ltd"
                  value={companyName}
                  disabled={isSending}
                  aria-invalid={!!errors.companyName}
                  aria-describedby={errors.companyName ? companyErrorId : undefined}
                  onChange={(e) => {
                    setCompanyName(e.target.value)
                    if (errors.companyName) setErrors((prev) => ({ ...prev, companyName: undefined }))
                  }}
                />
                {errors.companyName && (
                  <p id={companyErrorId} className="flex items-center gap-1.5 text-sm text-destructive">
                    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                    {errors.companyName}
                  </p>
                )}
              </div>

              <fieldset
                className="flex flex-col gap-1"
                aria-describedby={errors.categories ? categoriesErrorId : undefined}
                aria-invalid={!!errors.categories}
                id={categoriesId}
              >
                <legend className="mb-2 text-sm font-medium text-foreground">Categories they supply</legend>
                <div className="grid grid-cols-1 gap-x-6 gap-y-0.5 sm:grid-cols-2">
                  {CATEGORIES.map((category) => {
                    const checkboxId = `${categoriesId}-${category.id}`
                    return (
                      <label
                        key={category.id}
                        htmlFor={checkboxId}
                        className="flex min-h-10 items-center gap-3 text-sm text-foreground"
                      >
                        <Checkbox
                          id={checkboxId}
                          disabled={isSending}
                          checked={selected.includes(category.id)}
                          onCheckedChange={() => toggleCategory(category.id)}
                        />
                        {category.label}
                        <span className="ml-auto font-mono text-[13px] text-muted-foreground">
                          {category.count}
                        </span>
                      </label>
                    )
                  })}
                </div>
                {errors.categories && (
                  <p id={categoriesErrorId} className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
                    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                    {errors.categories}
                  </p>
                )}
              </fieldset>
            </CardContent>

            <CardFooter className="justify-end gap-3">
              <Button type="button" variant="ghost" onClick={resetForm} disabled={isSending}>
                Clear form
              </Button>
              <Button type="submit" disabled={isSending}>
                <Send />
                {isSending ? "Sending invitation…" : "Send invitation"}
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>

      <Toaster position="bottom-right" />
    </main>
  )
}
