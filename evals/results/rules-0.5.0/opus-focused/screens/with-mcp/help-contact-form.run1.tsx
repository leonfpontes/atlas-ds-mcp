import { useRef, useState, type FormEvent } from "react";
import { CircleAlert, Clock, Mail, Send } from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toaster } from "@/components/ui/sonner";

const SUPPORT_EMAIL = "help@fernhillmarket.com";
const REPLY_TIME = "within one working day";
const ORDER_NUMBER_EXAMPLE = "FM-204817";
const ORDER_NUMBER_PATTERN = /^FM-\d{6}$/i;
const MESSAGE_MIN = 20;
const MESSAGE_MAX = 2000;

type FieldName = "name" | "email" | "orderNumber" | "message";
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;

const EMPTY: Values = { name: "", email: "", orderNumber: "", message: "" };

const FIELD_LABELS: Record<FieldName, string> = {
  name: "Your name",
  email: "Email",
  orderNumber: "Order number",
  message: "Message",
};

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter your name.";
  const email = values.email.trim();
  if (!email) errors.email = "Enter your email so we can reply.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter an email like name@example.com.";
  const order = values.orderNumber.trim();
  if (order && !ORDER_NUMBER_PATTERN.test(order))
    errors.orderNumber = `Order numbers look like ${ORDER_NUMBER_EXAMPLE}. Leave it empty if your question isn't about an order.`;
  const message = values.message.trim();
  if (!message) errors.message = "Tell us how we can help.";
  else if (message.length < MESSAGE_MIN)
    errors.message = `Add a little more detail (at least ${MESSAGE_MIN} characters).`;
  else if (message.length > MESSAGE_MAX)
    errors.message = `Shorten your message to ${MESSAGE_MAX} characters or fewer.`;
  return errors;
}

const ORDER: FieldName[] = ["name", "email", "orderNumber", "message"];

export default function HelpContactForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);

  const errorFields = ORDER.filter((f) => errors[f]);

  function update(field: FieldName, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (submitted) setErrors(validate(next));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setSending(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    setSending(false);
    toast.success("Message sent", {
      description: `We'll reply to ${values.email.trim()} ${REPLY_TIME}.`,
    });
    setValues(EMPTY);
    setErrors({});
    setSubmitted(false);
  }

  function describedBy(field: FieldName, hint?: boolean) {
    const ids = [hint ? `${field}-hint` : "", errors[field] ? `${field}-error` : ""].filter(Boolean);
    return ids.length ? ids.join(" ") : undefined;
  }

  const messageLength = values.message.trim().length;

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground">
      <div className="mx-auto max-w-xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold">Contact Fernhill Market</h1>
          <p className="text-muted-foreground">
            Questions about an order, a delivery or your account? Send us a message and a member of our team will
            get back to you.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Clock className="size-4" aria-hidden="true" />
              We reply {REPLY_TIME}
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4" aria-hidden="true" />
              <a className="text-primary underline underline-offset-4" href={`mailto:${SUPPORT_EMAIL}`}>
                {SUPPORT_EMAIL}
              </a>
            </li>
          </ul>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>
              <h2>Send us a message</h2>
            </CardTitle>
            <CardDescription>All fields are required unless marked optional.</CardDescription>
          </CardHeader>

          <form noValidate onSubmit={handleSubmit} aria-label="Contact form">
            <CardContent className="space-y-5">
              {errorFields.length > 0 && (
                <div ref={summaryRef} tabIndex={-1} className="outline-none">
                  <Alert variant="destructive">
                    <CircleAlert />
                    <AlertTitle>
                      {errorFields.length === 1
                        ? "1 field needs your attention"
                        : `${errorFields.length} fields need your attention`}
                    </AlertTitle>
                    <AlertDescription>
                      <ul className="list-disc space-y-1 pl-5">
                        {errorFields.map((field) => (
                          <li key={field}>
                            <a className="underline underline-offset-4" href={`#${field}`}>
                              {FIELD_LABELS[field]}: {errors[field]}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  {FIELD_LABELS.name}
                </label>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  required
                  value={values.name}
                  onChange={(e) => update("name", e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={describedBy("name")}
                />
                {errors.name && (
                  <p id="name-error" className="text-sm text-destructive">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  {FIELD_LABELS.email}
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="name@example.com"
                  value={values.email}
                  onChange={(e) => update("email", e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={describedBy("email", true)}
                />
                <p id="email-hint" className="text-sm text-muted-foreground">
                  We only use it to reply to this message.
                </p>
                {errors.email && (
                  <p id="email-error" className="text-sm text-destructive">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="orderNumber" className="text-sm font-medium">
                  {FIELD_LABELS.orderNumber} <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <Input
                  id="orderNumber"
                  name="orderNumber"
                  autoComplete="off"
                  placeholder={ORDER_NUMBER_EXAMPLE}
                  value={values.orderNumber}
                  onChange={(e) => update("orderNumber", e.target.value.toUpperCase())}
                  aria-invalid={Boolean(errors.orderNumber)}
                  aria-describedby={describedBy("orderNumber", true)}
                />
                <p id="orderNumber-hint" className="text-sm text-muted-foreground">
                  You'll find it in your confirmation email, for example {ORDER_NUMBER_EXAMPLE}.
                </p>
                {errors.orderNumber && (
                  <p id="orderNumber-error" className="text-sm text-destructive">
                    {errors.orderNumber}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="message" className="text-sm font-medium">
                  {FIELD_LABELS.message}
                </label>
                <Textarea
                  id="message"
                  name="message"
                  rows={6}
                  required
                  maxLength={MESSAGE_MAX}
                  placeholder="For example: one jar of honey in my delivery arrived broken."
                  value={values.message}
                  onChange={(e) => update("message", e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={describedBy("message", true)}
                />
                <p id="message-hint" className="text-sm text-muted-foreground">
                  {messageLength} / {MESSAGE_MAX} characters
                </p>
                {errors.message && (
                  <p id="message-error" className="text-sm text-destructive">
                    {errors.message}
                  </p>
                )}
              </div>
            </CardContent>

            <CardFooter className="mt-6 flex justify-end">
              <Button type="submit" disabled={sending}>
                <Send aria-hidden="true" />
                {sending ? "Sending message…" : "Send message"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
      <Toaster />
    </main>
  );
}
