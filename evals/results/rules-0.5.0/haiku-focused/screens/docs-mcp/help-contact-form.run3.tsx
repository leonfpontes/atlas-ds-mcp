import { useId, useState, type FormEvent } from "react"
import { CircleAlert, LoaderCircle, Send } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"

const SUPPORT_HOURS = "Monday to Friday, 8:00 to 18:00"
const RESPONSE_TIME = "We reply within one business day."
const ORDER_NUMBER_EXAMPLE = "FM-204817"
const MESSAGE_MIN_LENGTH = 10
const MESSAGE_MAX_LENGTH = 2000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type ContactValues = {
  name: string
  email: string
  orderNumber: string
  message: string
}

type ContactField = keyof ContactValues

const INITIAL_VALUES: ContactValues = {
  name: "",
  email: "",
  orderNumber: "",
  message: "",
}

function validate(values: ContactValues): Partial<Record<ContactField, string>> {
  const errors: Partial<Record<ContactField, string>> = {}

  if (!values.name.trim()) {
    errors.name = "Enter your name."
  }

  if (!values.email.trim()) {
    errors.email = "Enter your email address."
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter an email address like name@example.com."
  }

  const message = values.message.trim()
  if (!message) {
    errors.message = "Describe what you need help with."
  } else if (message.length < MESSAGE_MIN_LENGTH) {
    errors.message = `Write at least ${MESSAGE_MIN_LENGTH} characters so we can help.`
  } else if (message.length > MESSAGE_MAX_LENGTH) {
    errors.message = `Keep your message under ${MESSAGE_MAX_LENGTH} characters.`
  }

  return errors
}

export default function ContactSupportPage() {
  const id = useId()
  const fieldId = {
    name: `${id}-name`,
    email: `${id}-email`,
    orderNumber: `${id}-order-number`,
    message: `${id}-message`,
  }

  const [values, setValues] = useState<ContactValues>(INITIAL_VALUES)
  const [attempted, setAttempted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Errors are only shown after the first submit attempt, then update as the user types.
  const errors = attempted ? validate(values) : {}
  const errorCount = Object.keys(errors).length

  function updateField(field: ContactField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAttempted(true)

    if (Object.keys(validate(values)).length > 0) {
      return
    }

    setSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 800))
    setSubmitting(false)
    setValues(INITIAL_VALUES)
    setAttempted(false)
    toast.success("Message sent. We will reply by email.")
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      <Toaster />

      <Card>
        <CardHeader>
          <CardTitle>Contact support</CardTitle>
          <CardDescription>
            {SUPPORT_HOURS}. {RESPONSE_TIME}
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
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
                  The fields with errors are marked below.
                </AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-2">
              <label htmlFor={fieldId.name} className="text-sm font-medium">
                Name
              </label>
              <Input
                id={fieldId.name}
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Jane Doe"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${fieldId.name}-error` : undefined}
              />
              {errors.name && (
                <p id={`${fieldId.name}-error`} className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor={fieldId.email} className="text-sm font-medium">
                Email
              </label>
              <Input
                id={fieldId.email}
                name="email"
                type="email"
                autoComplete="email"
                placeholder="jane@example.com"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? `${fieldId.email}-error` : `${fieldId.email}-hint`
                }
              />
              {errors.email ? (
                <p id={`${fieldId.email}-error`} className="text-sm text-destructive">
                  {errors.email}
                </p>
              ) : (
                <p id={`${fieldId.email}-hint`} className="text-sm text-muted-foreground">
                  We reply to this address.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor={fieldId.orderNumber} className="text-sm font-medium">
                Order number <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id={fieldId.orderNumber}
                name="orderNumber"
                type="text"
                placeholder={ORDER_NUMBER_EXAMPLE}
                value={values.orderNumber}
                onChange={(event) => updateField("orderNumber", event.target.value)}
                aria-describedby={`${fieldId.orderNumber}-hint`}
              />
              <p id={`${fieldId.orderNumber}-hint`} className="text-sm text-muted-foreground">
                Find it in your order confirmation email, for example {ORDER_NUMBER_EXAMPLE}.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor={fieldId.message} className="text-sm font-medium">
                Message
              </label>
              <Textarea
                id={fieldId.message}
                name="message"
                rows={5}
                placeholder="Tell us what happened and what you expected."
                value={values.message}
                onChange={(event) => updateField("message", event.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message ? `${fieldId.message}-error` : `${fieldId.message}-hint`
                }
              />
              {errors.message ? (
                <p id={`${fieldId.message}-error`} className="text-sm text-destructive">
                  {errors.message}
                </p>
              ) : (
                <p id={`${fieldId.message}-hint`} className="text-sm text-muted-foreground">
                  {values.message.length}/{MESSAGE_MAX_LENGTH} characters
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="justify-end">
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Sending message
                </>
              ) : (
                <>
                  <Send />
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
