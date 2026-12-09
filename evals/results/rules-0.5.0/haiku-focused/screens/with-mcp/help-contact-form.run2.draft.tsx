import { useState, type FormEvent } from "react"
import { CircleAlert, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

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
    errors.email = "Enter your email address."
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter an email address like name@example.com."
  }

  if (!values.message.trim()) {
    errors.message = "Write a message so we know how to help."
  }

  return errors
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="flex items-center gap-1.5 text-sm text-destructive">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  )
}

export default function ContactPage() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = event.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']")
      firstInvalid?.focus()
      return
    }

    setIsSubmitting(true)
    window.setTimeout(() => {
      setIsSubmitting(false)
      setValues(EMPTY_VALUES)
      toast.success("Message sent. We reply within one business day.")
    }, 600)
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Contact Fernhill Market</CardTitle>
          <CardDescription>
            Tell us what you need. We reply by email within one business day.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="contact-name" className="text-sm font-medium text-foreground">
                Name
              </label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                placeholder="For example: Jordan Lee"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
              />
              <FieldError id="contact-name-error" message={errors.name} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
              />
              <FieldError id="contact-email-error" message={errors.email} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-order" className="text-sm font-medium text-foreground">
                Order number{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="contact-order"
                name="orderNumber"
                placeholder="For example: FM-204815"
                value={values.orderNumber}
                onChange={(event) => updateField("orderNumber", event.target.value)}
                aria-describedby="contact-order-hint"
              />
              <p id="contact-order-hint" className="text-sm text-muted-foreground">
                Add it if your question is about an order. You find it in your confirmation email.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-message" className="text-sm font-medium text-foreground">
                Message
              </label>
              <Textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="Describe what happened and what you need from us."
                value={values.message}
                onChange={(event) => updateField("message", event.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
              />
              <FieldError id="contact-message-error" message={errors.message} />
            </div>
          </CardContent>

          <CardFooter className="justify-end">
            <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
              <Send aria-hidden="true" />
              {isSubmitting ? "Sending message…" : "Send message"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  )
}
