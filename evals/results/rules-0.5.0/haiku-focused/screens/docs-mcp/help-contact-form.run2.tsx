import { useState, type FormEvent } from "react"
import { CircleAlert } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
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

const SUPPORT_REPLY_TIME = "We usually reply within one business day."
const MESSAGE_MIN_LENGTH = 10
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
    errors.name = "Enter your name."
  }

  if (!values.email.trim()) {
    errors.email = "Enter your email address."
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter an email address like name@example.com."
  }

  const orderNumber = values.orderNumber.trim()
  if (orderNumber && !ORDER_NUMBER_PATTERN.test(orderNumber)) {
    errors.orderNumber =
      "Use 4 to 20 letters, numbers or dashes, or leave this empty."
  }

  const message = values.message.trim()
  if (!message) {
    errors.message = "Describe what you need help with."
  } else if (message.length < MESSAGE_MIN_LENGTH) {
    errors.message = `Write at least ${MESSAGE_MIN_LENGTH} characters so we can help.`
  }

  return errors
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})

  const errorCount = Object.keys(errors).length

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    toast.success("Message sent. We'll reply by email.")
    setValues(EMPTY_VALUES)
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle>Contact Fernhill Market support</CardTitle>
          <CardDescription>
            Tell us what happened and we will get back to you by email.
          </CardDescription>
        </CardHeader>

        <form noValidate onSubmit={handleSubmit}>
          <CardContent className="flex flex-col gap-5">
            {errorCount > 0 && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertTitle>
                  {errorCount === 1
                    ? "Fix 1 field before sending"
                    : `Fix ${errorCount} fields before sending`}
                </AlertTitle>
                <AlertDescription>
                  The fields with a red message below need your attention.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-2">
              <label htmlFor="contact-name" className="text-sm font-medium text-foreground">
                Name
              </label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                placeholder="For example: Maria Lopez"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
              />
              {errors.name && (
                <p id="contact-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-2">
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
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
              />
              {errors.email && (
                <p id="contact-email-error" className="text-sm text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label
                htmlFor="contact-order-number"
                className="flex items-baseline gap-2 text-sm font-medium text-foreground"
              >
                Order number
                <span className="text-sm font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>
              <Input
                id="contact-order-number"
                name="orderNumber"
                placeholder="For example: FM-20417"
                value={values.orderNumber}
                onChange={(event) => updateField("orderNumber", event.target.value)}
                aria-invalid={!!errors.orderNumber}
                aria-describedby={
                  errors.orderNumber
                    ? "contact-order-number-hint contact-order-number-error"
                    : "contact-order-number-hint"
                }
              />
              <p id="contact-order-number-hint" className="text-sm text-muted-foreground">
                Find it in your order confirmation email. Leave it empty if your
                question is not about an order.
              </p>
              {errors.orderNumber && (
                <p id="contact-order-number-error" className="text-sm text-destructive">
                  {errors.orderNumber}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor="contact-message" className="text-sm font-medium text-foreground">
                Message
              </label>
              <Textarea
                id="contact-message"
                name="message"
                placeholder="For example: My parcel arrived with a cracked jar."
                maxLength={MESSAGE_MAX_LENGTH}
                value={values.message}
                onChange={(event) => updateField("message", event.target.value)}
                aria-invalid={!!errors.message}
                aria-describedby={
                  errors.message
                    ? "contact-message-count contact-message-error"
                    : "contact-message-count"
                }
              />
              <div className="flex items-start justify-between gap-4">
                <div className="min-h-5">
                  {errors.message && (
                    <p id="contact-message-error" className="text-sm text-destructive">
                      {errors.message}
                    </p>
                  )}
                </div>
                <p
                  id="contact-message-count"
                  className="shrink-0 text-sm text-muted-foreground"
                >
                  {values.message.length}/{MESSAGE_MAX_LENGTH}
                </p>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">{SUPPORT_REPLY_TIME}</p>
            <Button type="submit">Send message</Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  )
}
