import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CheckCircle2, Clock, Loader2, Mail, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const STORE_NAME = "Fernhill Market";
const SUPPORT_EMAIL = "help@fernhillmarket.com";
const RESPONSE_TIME = "within 1 business day";
const SUPPORT_HOURS = "Mon–Sat, 8am–6pm";
const ORDER_NUMBER_EXAMPLE = "FM-284913";
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

type FieldName = "name" | "email" | "orderNumber" | "message";
type FormValues = Record<FieldName, string>;
type FormErrors = Partial<Record<FieldName, string>>;

const EMPTY_VALUES: FormValues = {
  name: "",
  email: "",
  orderNumber: "",
  message: "",
};

const FIELD_ORDER: FieldName[] = ["name", "email", "orderNumber", "message"];

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const orderNumber = values.orderNumber.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = "Enter your name.";
  }

  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter an email address like name@example.com.";
  }

  if (orderNumber && !/^[A-Za-z0-9-]{4,20}$/.test(orderNumber)) {
    errors.orderNumber = `Use letters, numbers and dashes only, like ${ORDER_NUMBER_EXAMPLE}.`;
  }

  if (!message) {
    errors.message = "Enter a message so we know how to help.";
  } else if (message.length < MESSAGE_MIN) {
    errors.message = `Add a little more detail (at least ${MESSAGE_MIN} characters).`;
  } else if (message.length > MESSAGE_MAX) {
    errors.message = `Keep your message under ${MESSAGE_MAX} characters.`;
  }

  return errors;
}

function sendMessage(_values: FormValues): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 1200));
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

export default function HelpContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<FormValues | null>(null);

  const fieldRefs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    orderNumber: useRef<HTMLInputElement>(null),
    message: useRef<HTMLTextAreaElement>(null),
  };

  function updateField(field: FieldName, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (attempted) {
      setErrors(validate(next));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setAttempted(true);
    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const payload: FormValues = {
        name: values.name.trim(),
        email: values.email.trim(),
        orderNumber: values.orderNumber.trim().toUpperCase(),
        message: values.message.trim(),
      };
      await sendMessage(payload);
      setSubmitted(payload);
      toast.success("Message sent", {
        description: `We'll reply to ${payload.email} ${RESPONSE_TIME}.`,
      });
    } catch {
      toast.error("We couldn't send your message", {
        description: `Please try again, or email us at ${SUPPORT_EMAIL}.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setValues(EMPTY_VALUES);
    setErrors({});
    setAttempted(false);
    setSubmitted(null);
  }

  const messageLength = values.message.length;
  const messageOverLimit = messageLength > MESSAGE_MAX;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-16">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Contact us</h1>
        <p className="text-muted-foreground">
          Questions about an order, a product or your account? Send the{" "}
          {STORE_NAME} team a message and we'll get back to you.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <Clock className="size-4" aria-hidden="true" />
            Replies {RESPONSE_TIME} · {SUPPORT_HOURS}
          </span>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="inline-flex items-center gap-2 underline-offset-4 hover:text-foreground hover:underline"
          >
            <Mail className="size-4" aria-hidden="true" />
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>

      {submitted ? (
        <Card>
          <CardHeader className="items-start">
            <CheckCircle2 className="mb-2 size-8 text-primary" aria-hidden="true" />
            <CardTitle>Thanks, {submitted.name}. Your message is on its way.</CardTitle>
            <CardDescription>
              We'll reply to <span className="font-medium text-foreground">{submitted.email}</span>{" "}
              {RESPONSE_TIME}
              {submitted.orderNumber ? (
                <>
                  {" "}about order{" "}
                  <span className="font-medium text-foreground">{submitted.orderNumber}</span>
                </>
              ) : null}
              .
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="outline" onClick={resetForm}>
              Send another message
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Send us a message</CardTitle>
            <CardDescription>All fields are required unless marked optional.</CardDescription>
          </CardHeader>
          <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
            <CardContent className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Name</Label>
                  <Input
                    ref={fieldRefs.name}
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    value={values.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    disabled={submitting}
                  />
                  <FieldError id="contact-name-error" message={errors.name} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input
                    ref={fieldRefs.email}
                    id="contact-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    spellCheck={false}
                    value={values.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    disabled={submitting}
                  />
                  <FieldError id="contact-email-error" message={errors.email} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-order">
                  Order number <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  ref={fieldRefs.orderNumber}
                  id="contact-order"
                  name="orderNumber"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={ORDER_NUMBER_EXAMPLE}
                  value={values.orderNumber}
                  onChange={(e) => updateField("orderNumber", e.target.value)}
                  aria-invalid={errors.orderNumber ? true : undefined}
                  aria-describedby={
                    errors.orderNumber
                      ? "contact-order-hint contact-order-error"
                      : "contact-order-hint"
                  }
                  disabled={submitting}
                  className="sm:max-w-xs"
                />
                <p id="contact-order-hint" className="text-sm text-muted-foreground">
                  You'll find it in your order confirmation email.
                </p>
                <FieldError id="contact-order-error" message={errors.orderNumber} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea
                  ref={fieldRefs.message}
                  id="contact-message"
                  name="message"
                  rows={6}
                  value={values.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={
                    errors.message
                      ? "contact-message-count contact-message-error"
                      : "contact-message-count"
                  }
                  disabled={submitting}
                  className="min-h-36 resize-y"
                />
                <div className="flex items-start justify-between gap-4">
                  <FieldError id="contact-message-error" message={errors.message} />
                  <p
                    id="contact-message-count"
                    className={`ml-auto shrink-0 text-sm tabular-nums ${
                      messageOverLimit ? "text-destructive" : "text-muted-foreground"
                    }`}
                  >
                    {messageLength}/{MESSAGE_MAX}
                  </p>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col-reverse items-stretch gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                We only use your details to reply to this message.
              </p>
              <Button type="submit" disabled={submitting} className="sm:w-auto">
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send className="size-4" aria-hidden="true" />
                    Send message
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}
    </main>
  );
}
