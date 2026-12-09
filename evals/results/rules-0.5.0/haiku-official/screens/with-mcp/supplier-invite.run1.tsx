import { useState, type FormEvent } from "react"
import { CircleAlert, CircleCheck, Send } from "lucide-react"
import { toast } from "sonner"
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
  "Produce",
  "Dairy",
  "Bakery",
  "Meat and fish",
  "Frozen",
  "Dry goods",
  "Beverages",
  "Household",
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FormErrors = {
  email?: string
  company?: string
  categories?: string
}

export default function InviteSupplierScreen() {
  const [email, setEmail] = useState("")
  const [company, setCompany] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [sentTo, setSentTo] = useState<string | null>(null)

  function validate(): FormErrors {
    const next: FormErrors = {}
    if (!email.trim()) {
      next.email = "Enter the supplier's email address."
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      next.email = "Enter an email address like name@supplier.com."
    }
    if (!company.trim()) {
      next.company = "Enter the supplier's company name."
    }
    if (selected.length === 0) {
      next.categories = "Choose at least one category the supplier provides."
    }
    return next
  }

  function toggleCategory(category: string, checked: boolean) {
    setSelected((current) =>
      checked
        ? [...current, category]
        : current.filter((item) => item !== category),
    )
    if (errors.categories) {
      setErrors((current) => ({ ...current, categories: undefined }))
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }
    const address = email.trim()
    setSentTo(address)
    toast.success(`Invite sent to ${address}`)
  }

  function resetForm() {
    setEmail("")
    setCompany("")
    setSelected([])
    setErrors({})
    setSentTo(null)
  }

  return (
    <main className="mx-auto w-full max-w-xl p-6">
      {sentTo ? (
        <Card>
          <CardHeader>
            <CardTitle>Invite sent</CardTitle>
            <CardDescription>
              The supplier can now join Fernhill Market from the link in the email.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p role="status" className="flex items-start gap-3 text-sm">
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              <span>
                <span className="font-medium">{company.trim()}</span> was invited at{" "}
                <span className="font-medium">{sentTo}</span> for {selected.length}{" "}
                {selected.length === 1 ? "category" : "categories"}:{" "}
                {selected.join(", ")}.
              </span>
            </p>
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
              We will email the supplier a link to join Fernhill Market.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="grid gap-6">
              <div className="grid gap-2">
                <label htmlFor="invite-email" className="text-sm font-medium">
                  Email address
                </label>
                <Input
                  id="invite-email"
                  type="email"
                  autoComplete="off"
                  placeholder="name@supplier.com"
                  value={email}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "invite-email-error" : undefined}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (errors.email) setErrors((c) => ({ ...c, email: undefined }))
                  }}
                />
                {errors.email && (
                  <p id="invite-email-error" className="flex items-center gap-2 text-sm text-destructive">
                    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label htmlFor="invite-company" className="text-sm font-medium">
                  Company name
                </label>
                <Input
                  id="invite-company"
                  type="text"
                  placeholder="Hollow Creek Farms"
                  value={company}
                  aria-invalid={Boolean(errors.company)}
                  aria-describedby={errors.company ? "invite-company-error" : undefined}
                  onChange={(event) => {
                    setCompany(event.target.value)
                    if (errors.company) setErrors((c) => ({ ...c, company: undefined }))
                  }}
                />
                {errors.company && (
                  <p id="invite-company-error" className="flex items-center gap-2 text-sm text-destructive">
                    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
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
                  <label key={category} className="flex min-h-10 items-center gap-3 text-sm">
                    <Checkbox
                      checked={selected.includes(category)}
                      onCheckedChange={(checked) => toggleCategory(category, checked === true)}
                    />
                    {category}
                  </label>
                ))}
                {errors.categories && (
                  <p id="invite-categories-error" className="mt-2 flex items-center gap-2 text-sm text-destructive">
                    <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                    {errors.categories}
                  </p>
                )}
              </fieldset>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button type="button" variant="ghost" onClick={resetForm}>
                Clear form
              </Button>
              <Button type="submit">
                <Send aria-hidden="true" />
                Send invite
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}
      <Toaster position="bottom-right" />
    </main>
  )
}
