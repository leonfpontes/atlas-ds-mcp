import { useState, type FormEvent } from "react"
import { CircleAlert } from "lucide-react"
import { toast } from "sonner"
import {
  Alert,
  AlertTitle,
  AlertDescription,
} from "@/components/ui/alert"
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

const REPLY_WINDOW = "one business day"
const MESSAGE_MIN = 20
const MESSAGE_MAX = 2000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ORDER_PATTERN = /^[A-Za-z0-9-]{4,20}$/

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

const FIELD_ORDER: (keyof FormValues)[] = [
  "name",
  "email",
  "orderNumber",
  "message",
]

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

  const order = values.orderNumber.trim()
  if (order && !ORDER_PATTERN.test(order)) {
    errors.orderNumber =
      "Order numbers use 4 to 20 letters, digits or hyphens. Check your confirmation email."
  }

  const message = values.message.trim()
  if (!message) {
    errors.message = "Describe what you need help with."
  } else if (message.length < MESSAGE_MIN) {
    errors.message = `Add a few more details. The message needs at least ${MESSAGE_MIN} characters.`
  } else if (message.length > MESSAGE_MAX) {
    errors.message = `Shorten the message to ${MESSAGE_MAX} characters or fewer.`
  }

  return errors
}

export default function ContactHelpPage() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [showSummary, setShowSummary] = useState(false)

  const errorCount = Object.keys(errors).length

  function updateField(field: keyof FormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    const invalid = FIELD_ORDER.find((field) => nextErrors[field])
    if (invalid) {
      setShowSummary(true)
      document.getElementById(`contact-${invalid}`)?.focus()
      return
    }

    setShowSummary(false)
    toast.success(`Message sent. We reply within ${REPLY_WINDOW}.`)
    setValues(EMPTY_VALUES)
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-foreground">Contact support</h1>
        <p className="text-sm text-muted-foreground">
          Tell us what happened and we will reply within {REPLY_WINDOW}.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Send a message</CardTitle>
          <CardDescription>
            Fields marked required must be filled in before you send.
          </CardDescription>
        </CardHeader>

        <form noValidate onSubmit={handleSubmit}>
          <CardContent className="flex flex-col gap-5">
            {showSummary && errorCount > 0 && (
              <Alert variant="destructive" role="alert">
                <CircleAlert />
                <AlertTitle>Your message was not sent</AlertTitle>
                <AlertDescription>
                  {errorCount === 1
                    ? "Fix the field marked below."
                    : `Fix the ${errorCount} fields marked below.`}
                </AlertDescription>
              </Alert>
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
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                onChange={(event) => updateField("name", event.target.value)}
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
                placeholder="name@example.com"
                value={values.email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email
                    ? "contact-email-error"
                    : "contact-email-hint"
                }
                onChange={(event) => updateField("email", event.target.value)}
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
              <label htmlFor="contact-orderNumber" className="text-sm font-medium text-foreground">
                Order number <span className="text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="contact-orderNumber"
                name="orderNumber"
                placeholder="FM-204518"
                value={values.orderNumber}
                aria-invalid={Boolean(errors.orderNumber)}
                aria-describedby={
                  errors.orderNumber
                    ? "contact-orderNumber-error"
                    : "contact-orderNumber-hint"
                }
                onChange={(event) => updateField("orderNumber", event.target.value)}
              />
              {errors.orderNumber ? (
                <p id="contact-orderNumber-error" className="text-sm text-destructive">
                  {errors.orderNumber}
                </p>
              ) : (
                <p id="contact-orderNumber-hint" className="text-sm text-muted-foreground">
                  Leave this empty if your question is not about an order.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-message" className="text-sm font-medium text-foreground">
                Message <span className="text-muted-foreground">(required)</span>
              </label>
              <Textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="Tell us what you need help with"
                value={values.message}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message
                    ? "contact-message-error"
                    : "contact-message-hint"
                }
                onChange={(event) => updateField("message", event.target.value)}
              />
              {errors.message ? (
                <p id="contact-message-error" className="text-sm text-destructive">
                  {errors.message}
                </p>
              ) : (
                <p id="contact-message-hint" className="text-sm text-muted-foreground">
                  At least {MESSAGE_MIN} characters. Up to {MESSAGE_MAX}.
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="justify-end">
            <Button type="submit">Send message</Button>
          </CardFooter>
        </form>
      </Card>

      <Toaster />
    </main>
  )
}
