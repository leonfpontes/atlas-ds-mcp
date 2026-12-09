import { useId, useState, type FormEvent } from "react"
import { CircleAlert, CircleCheck, Send } from "lucide-react"
import { toast } from "sonner"
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

const CATEGORIES = [
  { id: "produce", label: "Fresh produce" },
  { id: "dairy", label: "Dairy and eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "meat", label: "Meat and poultry" },
  { id: "fish", label: "Fish and seafood" },
  { id: "dry", label: "Dry goods" },
  { id: "beverages", label: "Beverages" },
  { id: "frozen", label: "Frozen" },
  { id: "household", label: "Household" },
  { id: "wine", label: "Wine and spirits" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FormErrors = {
  email?: string
  company?: string
  categories?: string
}

export default function InviteSupplierPage() {
  const emailId = useId()
  const companyId = useId()
  const categoriesId = useId()

  const [email, setEmail] = useState("")
  const [company, setCompany] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [sent, setSent] = useState<{ email: string; company: string } | null>(null)

  function toggleCategory(id: string, checked: boolean) {
    setSelected((prev) =>
      checked ? [...prev.filter((x) => x !== id), id] : prev.filter((x) => x !== id)
    )
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedEmail = email.trim()
    const trimmedCompany = company.trim()
    const next: FormErrors = {}

    if (!trimmedEmail) {
      next.email = "Enter the supplier's work email."
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = "Enter an email like name@company.com."
    }
    if (!trimmedCompany) {
      next.company = "Enter the company name."
    }
    if (selected.length === 0) {
      next.categories = "Choose at least one category they supply."
    }

    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSent({ email: trimmedEmail, company: trimmedCompany })
    toast.success(`Invitation sent to ${trimmedEmail}`)
  }

  function resetForm() {
    setEmail("")
    setCompany("")
    setSelected([])
    setErrors({})
    setSent(null)
  }

  return (
    <div className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto max-w-2xl space-y-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Suppliers</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Invite a supplier</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {sent ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CircleCheck className="size-5 text-success" aria-hidden="true" />
                Invitation sent
              </CardTitle>
              <CardDescription>
                {sent.company} will receive an email at {sent.email} with a link to join Fernhill Market.
              </CardDescription>
            </CardHeader>
            <CardFooter className="gap-2">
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
                We will email the supplier a link to create their account and list their products.
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit} noValidate>
              <CardContent className="space-y-6">
                <div className="grid gap-2">
                  <label htmlFor={emailId} className="text-sm font-medium">
                    Work email
                  </label>
                  <Input
                    id={emailId}
                    type="email"
                    autoComplete="email"
                    placeholder="sales@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? `${emailId}-error` : undefined}
                  />
                  {errors.email && (
                    <p id={`${emailId}-error`} className="flex items-center gap-1.5 text-sm text-destructive">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="grid gap-2">
                  <label htmlFor={companyId} className="text-sm font-medium">
                    Company name
                  </label>
                  <Input
                    id={companyId}
                    autoComplete="organization"
                    placeholder="Example Farms Ltd"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    aria-invalid={errors.company ? true : undefined}
                    aria-describedby={errors.company ? `${companyId}-error` : undefined}
                  />
                  {errors.company && (
                    <p id={`${companyId}-error`} className="flex items-center gap-1.5 text-sm text-destructive">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {errors.company}
                    </p>
                  )}
                </div>

                <fieldset
                  className="grid gap-2"
                  aria-describedby={errors.categories ? `${categoriesId}-error` : undefined}
                >
                  <legend className="mb-2 text-sm font-medium">Categories they supply</legend>
                  <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                    {CATEGORIES.map((category) => (
                      <label key={category.id} className="flex min-h-10 items-center gap-3 text-sm">
                        <Checkbox
                          checked={selected.includes(category.id)}
                          onCheckedChange={(checked) => toggleCategory(category.id, checked === true)}
                        />
                        {category.label}
                      </label>
                    ))}
                  </div>
                  {errors.categories ? (
                    <p id={`${categoriesId}-error`} className="flex items-center gap-1.5 text-sm text-destructive">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {errors.categories}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">Pick every category that applies.</p>
                  )}
                </fieldset>
              </CardContent>

              <CardFooter className="justify-end gap-2">
                <Button type="button" variant="ghost" onClick={resetForm}>
                  Clear form
                </Button>
                <Button type="submit">
                  <Send aria-hidden="true" />
                  Send invitation
                </Button>
              </CardFooter>
            </form>
          </Card>
        )}
      </div>
    </div>
  )
}
