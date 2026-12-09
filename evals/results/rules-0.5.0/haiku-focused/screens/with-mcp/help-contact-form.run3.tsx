import { useState, type FormEvent, type ReactNode } from "react"
import { CircleAlert } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"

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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (!values.name.trim()) {
    errors.name = "Enter your name."
  }
  if (!values.email.trim()) {
    errors.email = "Enter the email address we can reply to."
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter an email address like name@example.com."
  }
  if (!values.message.trim()) {
    errors.message = "Tell us how we can help."
  }
  return errors
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-sm text-destructive">
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default function ContactPage() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  function updateField(field: keyof FormValues, value: string) {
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
      const firstInvalid = (Object.keys(nextErrors) as (keyof FormValues)[])[0]
      document.getElementById(`contact-${firstInvalid}`)?.focus()
      return
    }

    setSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setSubmitting(false)
    setValues(EMPTY_VALUES)
    toast.success("Message sent. We reply within one business day.")
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle>Contact us</CardTitle>
          <CardDescription>
            Tell us what you need and we will reply by email.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="flex flex-col gap-5">
            <Field id="contact-name" label="Name" error={errors.name}>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                value={values.name}
                onChange={(e) => updateField("name", e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
              />
            </Field>

            <Field
              id="contact-email"
              label="Email"
              hint="We use this address to reply."
              error={errors.email}
            >
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => updateField("email", e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "contact-email-error" : "contact-email-hint"
                }
              />
            </Field>

            <Field
              id="contact-orderNumber"
              label="Order number (optional)"
              hint="Find it in your confirmation email, for example FM-10482."
            >
              <Input
                id="contact-orderNumber"
                name="orderNumber"
                autoComplete="off"
                value={values.orderNumber}
                onChange={(e) => updateField("orderNumber", e.target.value)}
                aria-describedby="contact-orderNumber-hint"
              />
            </Field>

            <Field id="contact-message" label="Message" error={errors.message}>
              <Textarea
                id="contact-message"
                name="message"
                rows={5}
                value={values.message}
                onChange={(e) => updateField("message", e.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
              />
            </Field>
          </CardContent>
          <CardFooter className="justify-end">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Sending message…" : "Send message"}
            </Button>
          </CardFooter>
        </form>
      </Card>
      <Toaster />
    </main>
  )
}
