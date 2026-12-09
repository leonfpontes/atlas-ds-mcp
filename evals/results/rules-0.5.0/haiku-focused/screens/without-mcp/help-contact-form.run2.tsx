import { useState, type FormEvent } from "react"
import { Loader2, Mail, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const SUPPORT_HOURS = "Monday to Friday, 9:00–18:00 CET"
const SUPPORT_EMAIL = "help@fernhillmarket.com"
const MAX_MESSAGE_LENGTH = 1000
const SUBMIT_DELAY_MS = 800

type ContactFormState = {
  name: string
  email: string
  orderNumber: string
  message: string
}

type ContactFormErrors = Partial<Record<keyof ContactFormState, string>>

const EMPTY_FORM: ContactFormState = {
  name: "",
  email: "",
  orderNumber: "",
  message: "",
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ORDER_NUMBER_PATTERN = /^[A-Z0-9-]{4,20}$/i

function validate(values: ContactFormState): ContactFormErrors {
  const errors: ContactFormErrors = {}

  if (!values.name.trim()) {
    errors.name = "Please enter your name."
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address."
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address."
  }

  const orderNumber = values.orderNumber.trim()
  if (orderNumber && !ORDER_NUMBER_PATTERN.test(orderNumber)) {
    errors.orderNumber =
      "Order numbers are 4–20 letters, digits or dashes, e.g. FM-20391."
  }

  if (!values.message.trim()) {
    errors.message = "Please describe how we can help."
  } else if (values.message.length > MAX_MESSAGE_LENGTH) {
    errors.message = `Please keep your message under ${MAX_MESSAGE_LENGTH} characters.`
  }

  return errors
}

export default function ContactSupportPage() {
  const [values, setValues] = useState<ContactFormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<ContactFormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const updateField = (field: keyof ContactFormState, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors = validate(values)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      const firstInvalid = event.currentTarget.querySelector<HTMLElement>(
        "[aria-invalid='true']"
      )
      firstInvalid?.focus()
      return
    }

    setSubmitting(true)
    try {
      // Replace this delay with the real request to the support endpoint.
      await new Promise((resolve) => setTimeout(resolve, SUBMIT_DELAY_MS))
      toast.success("Message sent", {
        description: "We'll reply to your email within one business day.",
      })
      setValues(EMPTY_FORM)
      setErrors({})
    } catch {
      toast.error("Something went wrong", {
        description: `Your message wasn't sent. Please try again or email ${SUPPORT_EMAIL}.`,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Contact Fernhill Market support</CardTitle>
          <CardDescription>
            Tell us what you need and we&apos;ll get back to you. Support hours:{" "}
            {SUPPORT_HOURS}.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="contact-name">Name</Label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                value={values.name}
                onChange={(e) => updateField("name", e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                disabled={submitting}
              />
              {errors.name && (
                <p id="contact-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="contact-email">Email</Label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => updateField("email", e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                disabled={submitting}
              />
              {errors.email && (
                <p id="contact-email-error" className="text-sm text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="contact-order">
                Order number{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="contact-order"
                name="orderNumber"
                placeholder="FM-20391"
                value={values.orderNumber}
                onChange={(e) => updateField("orderNumber", e.target.value)}
                aria-invalid={!!errors.orderNumber}
                aria-describedby={
                  errors.orderNumber
                    ? "contact-order-error"
                    : "contact-order-hint"
                }
                disabled={submitting}
              />
              {errors.orderNumber ? (
                <p id="contact-order-error" className="text-sm text-destructive">
                  {errors.orderNumber}
                </p>
              ) : (
                <p id="contact-order-hint" className="text-sm text-muted-foreground">
                  You&apos;ll find it in your order confirmation email.
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="contact-message">Message</Label>
              <Textarea
                id="contact-message"
                name="message"
                rows={6}
                value={values.message}
                onChange={(e) => updateField("message", e.target.value)}
                aria-invalid={!!errors.message}
                aria-describedby={
                  errors.message ? "contact-message-error" : "contact-message-count"
                }
                disabled={submitting}
              />
              <div className="flex items-start justify-between gap-4">
                {errors.message ? (
                  <p id="contact-message-error" className="text-sm text-destructive">
                    {errors.message}
                  </p>
                ) : (
                  <span />
                )}
                <p
                  id="contact-message-count"
                  className="shrink-0 text-sm text-muted-foreground"
                >
                  {values.message.length}/{MAX_MESSAGE_LENGTH}
                </p>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-between">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="size-4" aria-hidden="true" />
              Or email{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-medium text-foreground underline underline-offset-4"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
            <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <Send aria-hidden="true" />
                  Send message
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  )
}
