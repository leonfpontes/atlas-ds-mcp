import { useState, type FormEvent } from "react"
import { Loader2, Send } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const SUPPORT_HOURS = "Mon–Fri, 8:00–18:00 (CET)"
const RESPONSE_TIME = "We usually reply within one business day."
const MESSAGE_MAX_LENGTH = 1000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ORDER_NUMBER_PATTERN = /^[A-Za-z0-9-]{4,20}$/

type FormValues = {
  name: string
  email: string
  orderNumber: string
  message: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const EMPTY_VALUES: FormValues = {
  name: "",
  email: "",
  orderNumber: "",
  message: "",
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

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
      "Order numbers are 4–20 letters, digits or hyphens. Check your confirmation email."
  }

  if (!values.message.trim()) {
    errors.message = "Please describe how we can help."
  } else if (values.message.trim().length > MESSAGE_MAX_LENGTH) {
    errors.message = `Please keep your message under ${MESSAGE_MAX_LENGTH} characters.`
  }

  return errors
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.")
      return
    }

    setIsSubmitting(true)
    try {
      // Placeholder for the real submission request.
      await new Promise((resolve) => setTimeout(resolve, 800))
      toast.success("Message sent. We'll be in touch soon.")
      setValues(EMPTY_VALUES)
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const messageCount = values.message.trim().length

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>Contact our support team</CardTitle>
        <CardDescription>
          {SUPPORT_HOURS}. {RESPONSE_TIME}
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
              placeholder="Jane Doe"
              value={values.name}
              onChange={(e) => updateField("name", e.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              disabled={isSubmitting}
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
              placeholder="jane@example.com"
              value={values.email}
              onChange={(e) => updateField("email", e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "contact-email-error" : undefined}
              disabled={isSubmitting}
            />
            {errors.email && (
              <p id="contact-email-error" className="text-sm text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="contact-order">
              Order number <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="contact-order"
              name="orderNumber"
              placeholder="FM-20931"
              value={values.orderNumber}
              onChange={(e) => updateField("orderNumber", e.target.value)}
              aria-invalid={Boolean(errors.orderNumber)}
              aria-describedby={
                errors.orderNumber ? "contact-order-error" : "contact-order-help"
              }
              disabled={isSubmitting}
            />
            {errors.orderNumber ? (
              <p id="contact-order-error" className="text-sm text-destructive">
                {errors.orderNumber}
              </p>
            ) : (
              <p id="contact-order-help" className="text-sm text-muted-foreground">
                Find it in your order confirmation email.
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="contact-message">Message</Label>
            <Textarea
              id="contact-message"
              name="message"
              rows={6}
              placeholder="Tell us what you need help with."
              value={values.message}
              onChange={(e) => updateField("message", e.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? "contact-message-error" : "contact-message-count"
              }
              disabled={isSubmitting}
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
                {messageCount}/{MESSAGE_MAX_LENGTH}
              </p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            {isSubmitting ? "Sending…" : "Send message"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
