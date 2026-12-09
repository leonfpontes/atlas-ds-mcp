import { useMemo } from "react";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Clock, Copy, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type RefundMethodKind = "card" | "paypal" | "store_credit";

const STORE_NAME = "Fernhill Market";

const REFUND = {
  id: "RF-20418",
  orderId: "FM-10392",
  orderHref: "/admin/orders/FM-10392",
  customerName: "Amara Okafor",
  customerEmail: "amara.okafor@example.com",
  amountMinor: 4850,
  currency: "GBP",
  reason: "Item arrived damaged",
  processedAt: "2025-06-12T14:32:00Z",
  method: {
    kind: "card" as RefundMethodKind,
    label: "Visa ending 4242",
  },
};

// Business-day window before the refund appears on the customer's statement.
const METHOD_TIMING: Record<RefundMethodKind, { minDays: number; maxDays: number }> = {
  card: { minDays: 5, maxDays: 10 },
  paypal: { minDays: 3, maxDays: 5 },
  store_credit: { minDays: 0, maxDays: 0 },
};

const moneyFormatter = (currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency });

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function addBusinessDays(start: Date, days: number): Date {
  const result = new Date(start);
  let remaining = days;
  while (remaining > 0) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) remaining -= 1;
  }
  return result;
}

export default function RefundConfirmationScreen() {
  const formatMoney = useMemo(() => moneyFormatter(REFUND.currency), []);

  const processed = useMemo(() => new Date(REFUND.processedAt), []);

  const visibility = useMemo(() => {
    const timing = METHOD_TIMING[REFUND.method.kind];
    if (timing.maxDays === 0) {
      return {
        immediate: true,
        text: "Immediately. Store credit is available as soon as the refund is processed.",
      };
    }
    const earliest = addBusinessDays(processed, timing.minDays);
    const latest = addBusinessDays(processed, timing.maxDays);
    return {
      immediate: false,
      text: `Between ${dateFormatter.format(earliest)} and ${dateFormatter.format(
        latest,
      )}, depending on ${REFUND.method.label}'s processing time.`,
    };
  }, [processed]);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(REFUND.id);
      toast.success("Refund ID copied");
    } catch {
      toast.error("Could not copy the refund ID");
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <Card>
        <CardHeader className="gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-5 text-emerald-600" aria-hidden="true" />
            <Badge variant="secondary">Refund issued</Badge>
          </div>
          <CardTitle className="text-2xl">
            {formatMoney.format(REFUND.amountMinor / 100)} refunded
          </CardTitle>
          <CardDescription>
            {STORE_NAME} has refunded order {REFUND.orderId} to {REFUND.customerName}.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Amount</dt>
              <dd className="font-medium">
                {formatMoney.format(REFUND.amountMinor / 100)}
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Method</dt>
              <dd className="flex items-center gap-2 font-medium">
                <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                {REFUND.method.label}
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Reason</dt>
              <dd className="font-medium">{REFUND.reason}</dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Processed</dt>
              <dd className="font-medium">
                <time dateTime={REFUND.processedAt}>
                  {dateFormatter.format(processed)}
                </time>
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Refund ID</dt>
              <dd className="font-mono text-sm font-medium">{REFUND.id}</dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">Customer</dt>
              <dd className="font-medium">
                {REFUND.customerName}
                <span className="block text-sm font-normal text-muted-foreground">
                  {REFUND.customerEmail}
                </span>
              </dd>
            </div>
          </dl>

          <Separator />

          <section aria-labelledby="visibility-heading" className="flex gap-3">
            <Clock className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h2 id="visibility-heading" className="font-medium">
                When the customer will see it
              </h2>
              <p className="text-sm text-muted-foreground">{visibility.text}</p>
            </div>
          </section>
        </CardContent>

        <CardFooter className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button variant="outline" onClick={handleCopyId}>
            <Copy className="size-4" aria-hidden="true" />
            Copy refund ID
          </Button>
          <Button asChild>
            <a href={REFUND.orderHref}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to order {REFUND.orderId}
            </a>
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
