import { useState, type ChangeEvent, type FormEvent } from "react";
import { CheckCircle2, Clock, Loader2, Mail, Send } from "lucide-react";
import { toast } from "sonner";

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

const SUPPORT_EMAIL = "help@fernhillmarket.com";
const RESPONSE_TIME = "We usually reply within one business day.";
const MIN_MESSAGE_LENGTH = 10;
const MAX_MESSAGE_LENGTH = 1000;
const ORDER_NUMBER_PATTERN = /^[A-Za-z0-9-]{4,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FormValues = {
  name: string;
  email: string;
  orderNumber: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const EMPTY_FORM: FormValues = {
  name: "",
  email: "",
  orderNumber: "",
  message: "",
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, like name@example.com.";
  }

  const orderNumber = values.orderNumber.trim();
  if (orderNumber && !ORDER_NUMBER_PATTERN.test(orderNumber)) {
    errors.orderNumber =
      "Order numbers use 4 to 20 letters, numbers or dashes.";
  }

  const message = values.message.trim();
  if (message.length < MIN_MESSAGE_LENGTH) {
    errors.message = `Message must be at least ${MIN_MESSAGE_LENGTH} characters.`;
  }

  return errors;
}

function sendContactRequest(values: FormValues): Promise<void> {
  // Placeholder transport: replace with the real help-desk API call.
  return new Promise((resolve) => {
    setTimeout(() => {
      console.info("Contact request submitted", values);
      resolve();
    }, 900);
  });
}

export default function HelpContactPage() {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    const field = name as keyof FormValues;

    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      await sendContactRequest({
        name: values.name.trim(),
        email: values.email.trim(),
        orderNumber: values.orderNumber.trim(),
        message: values.message.trim(),
      });
      setIsSent(true);
      setValues(EMPTY_FORM);
      toast.success("Your message has been sent.");
    } catch {
      toast.error("We couldn't send your message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSent(false);
    setErrors({});
  };

  const messageLength = values.message.length;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Contact Fernhill Market support
        </h1>
        <p className="text-muted-foreground">
          Tell us what you need and we'll get back to you by email. You can also
          write to{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="size-4" aria-hidden="true" />
          {RESPONSE_TIME}
        </p>
      </header>

      {isSent ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <CheckCircle2 className="size-12 text-primary" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold">Thanks, we've got it</h2>
              <p className="text-muted-foreground">
                A member of the support team will reply to your email address.
              </p>
            </div>
            <Button variant="outline" onClick={handleReset}>
              Send another message
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="size-5" aria-hidden="true" />
              Send us a message
            </CardTitle>
            <CardDescription>
              Fields marked as required must be completed before sending.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="flex flex-col gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="name">
                    Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    autoComplete="name"
                    value={values.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    disabled={isSubmitting}
                  />
                  {errors.name && (
                    <p id="name-error" role="alert" className="text-sm text-destructive">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="email">
                    Email <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    disabled={isSubmitting}
                  />
                  {errors.email && (
                    <p id="email-error" role="alert" className="text-sm text-destructive">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="orderNumber">
                  Order number{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="orderNumber"
                  name="orderNumber"
                  placeholder="for example FM-204815"
                  value={values.orderNumber}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.orderNumber)}
                  aria-describedby={
                    errors.orderNumber
                      ? "orderNumber-error orderNumber-hint"
                      : "orderNumber-hint"
                  }
                  disabled={isSubmitting}
                />
                <p id="orderNumber-hint" className="text-sm text-muted-foreground">
                  You'll find it in your order confirmation email.
                </p>
                {errors.orderNumber && (
                  <p id="orderNumber-error" role="alert" className="text-sm text-destructive">
                    {errors.orderNumber}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="message">
                  Message <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="message"
                  name="message"
                  rows={6}
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={values.message}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "message-error message-count" : "message-count"
                  }
                  disabled={isSubmitting}
                />
                <div className="flex items-start justify-between gap-4">
                  {errors.message ? (
                    <p id="message-error" role="alert" className="text-sm text-destructive">
                      {errors.message}
                    </p>
                  ) : (
                    <span />
                  )}
                  <p
                    id="message-count"
                    className="shrink-0 text-sm tabular-nums text-muted-foreground"
                  >
                    {messageLength}/{MAX_MESSAGE_LENGTH}
                  </p>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex justify-end gap-3">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Sending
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
