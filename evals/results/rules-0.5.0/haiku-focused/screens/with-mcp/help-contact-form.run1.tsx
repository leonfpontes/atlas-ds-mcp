import { useState, type FormEvent } from "react"
import { CircleAlert, LifeBuoy, Send } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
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
const MESSAGE_MIN_LENGTH = 20
const MESSAGE_MAX_LENGTH = 2000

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

  if (values.message.trim().length < MESSAGE_MIN_LENGTH) {
    errors.message = `Write at least ${MESSAGE_MIN_LENGTH} characters so we can help.`
  } else if (values.message.length > MESSAGE_MAX_LENGTH) {
    errors.message = `Keep your message under ${MESSAGE_MAX_LENGTH} characters.`
  }

  return errors
}

export default function ContactPage() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const hasErrors = Object.keys(errors).length > 0

  function updateField<K extends keyof FormValues>(field: K, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[field]
        return next
      })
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

    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      setValues(EMPTY_VALUES)
      toast.success("Message sent. We reply within one business day.")
    }, 600)
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <Toaster position="bottom-right" />

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LifeBuoy className="size-4" aria-hidden="true" />
          <span>Help center</span>
        </div>
        <h1 className="text-2xl font-semibold text-foreground">Contact Fernhill Market</h1>
        <p className="text-sm text-muted-foreground">
          Tell us what you need. Add your order number if the question is about an order.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Send us a message</CardTitle>
          <CardDescription>Fields marked “required” must be filled in before you send.</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="flex flex-col gap-5">
            {hasErrors && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-destructive bg-destructive-subtle p-3 text-sm text-destructive"
              >
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p>Fix the highlighted fields, then send your message again.</p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-name" className="text-sm font-medium text-foreground">
                Name <span className="text-muted-foreground">(required)</span>
              </label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                placeholder="Jordan Lee"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
              />
              {errors.name && (
                <p id="contact-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
                Email <span className="text-muted-foreground">(required)</span>
              </label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "contact-email-error" : "contact-email-hint"}
              />
              {errors.email ? (
                <p id="contact-email-error" className="text-sm text-destructive">
                  {errors.email}
                </p>
              ) : (
                <p id="contact-email-hint" className="text-sm text-muted-foreground">
                  We reply to this address.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-order" className="text-sm font-medium text-foreground">
                Order number <span className="text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="contact-order"
                name="orderNumber"
                placeholder="FM-104233"
                value={values.orderNumber}
                onChange={(event) => updateField("orderNumber", event.target.value)}
                aria-describedby="contact-order-hint"
              />
              <p id="contact-order-hint" className="text-sm text-muted-foreground">
                Find it in your order confirmation email.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-message" className="text-sm font-medium text-foreground">
                Message <span className="text-muted-foreground">(required)</span>
              </label>
              <Textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="Describe what happened and what you expected."
                value={values.message}
                onChange={(event) => updateField("message", event.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : "contact-message-hint"}
              />
              {errors.message ? (
                <p id="contact-message-error" className="text-sm text-destructive">
                  {errors.message}
                </p>
              ) : (
                <p id="contact-message-hint" className="text-sm text-muted-foreground">
                  At least {MESSAGE_MIN_LENGTH} characters. {values.message.length}/{MESSAGE_MAX_LENGTH}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="justify-end">
            <Button type="submit" disabled={submitting} aria-busy={submitting}>
              <Send aria-hidden="true" />
              {submitting ? "Sending message…" : "Send message"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  )
}
