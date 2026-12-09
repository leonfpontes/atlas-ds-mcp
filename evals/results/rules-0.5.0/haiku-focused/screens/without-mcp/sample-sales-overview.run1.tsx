import {
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  Info,
  Receipt,
  ShoppingBag,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type KpiFormat = "currency" | "currency-precise" | "number";

type KpiDefinition = {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  format: KpiFormat;
  value: number;
  /** Percentage change versus the previous period. */
  change: number;
};

const SAMPLE_PERIOD = "Last 30 days";

const SAMPLE_TOTAL_SALES = 48250;
const SAMPLE_ORDER_COUNT = 1126;

const SAMPLE_KPIS: KpiDefinition[] = [
  {
    id: "total-sales",
    label: "Total sales",
    description: "Gross sales across all channels",
    icon: DollarSign,
    format: "currency",
    value: SAMPLE_TOTAL_SALES,
    change: 12.4,
  },
  {
    id: "orders",
    label: "Orders",
    description: "Completed orders in the period",
    icon: ShoppingBag,
    format: "number",
    value: SAMPLE_ORDER_COUNT,
    change: 8.1,
  },
  {
    id: "average-order-value",
    label: "Average order value",
    description: "Total sales divided by orders",
    icon: Receipt,
    format: "currency-precise",
    value: SAMPLE_TOTAL_SALES / SAMPLE_ORDER_COUNT,
    change: -2.3,
  },
  {
    id: "active-customers",
    label: "Active customers",
    description: "Customers who placed at least one order",
    icon: Users,
    format: "number",
    value: 2314,
    change: 5.7,
  },
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const currencyPreciseFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-US");

function formatKpiValue(value: number, format: KpiFormat): string {
  switch (format) {
    case "currency":
      return currencyFormatter.format(value);
    case "currency-precise":
      return currencyPreciseFormatter.format(value);
    case "number":
      return numberFormatter.format(value);
  }
}

function formatChange(change: number): string {
  const sign = change > 0 ? "+" : change < 0 ? "−" : "";
  return `${sign}${Math.abs(change).toFixed(1)}%`;
}

function KpiCard({ kpi }: { kpi: KpiDefinition }) {
  const Icon = kpi.icon;
  const isUp = kpi.change >= 0;
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <Card className="gap-4">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="space-y-1">
          <CardDescription className="text-sm font-medium text-muted-foreground">
            {kpi.label}
          </CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums">
            {formatKpiValue(kpi.value, kpi.format)}
          </CardTitle>
        </div>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
          <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm">
          <span
            className={
              isUp
                ? "inline-flex items-center gap-0.5 font-medium text-emerald-600 dark:text-emerald-400"
                : "inline-flex items-center gap-0.5 font-medium text-red-600 dark:text-red-400"
            }
          >
            <TrendIcon className="size-4" aria-hidden="true" />
            {formatChange(kpi.change)}
          </span>
          <span className="text-muted-foreground">vs. previous period</span>
        </div>
        <p className="text-xs text-muted-foreground">{kpi.description}</p>
      </CardContent>
    </Card>
  );
}

export default function SalesOverviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Sales overview</h1>
            <Badge variant="secondary">Sample data</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Fernhill Market · {SAMPLE_PERIOD}
          </p>
        </div>
      </header>

      <div
        role="note"
        className="flex items-start gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
      >
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          These figures are placeholder sample data. They are not connected to
          Fernhill Market’s live sales records and should not be used for
          reporting or decisions.
        </p>
      </div>

      <section
        aria-label="Key performance indicators (sample data)"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {SAMPLE_KPIS.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} />
        ))}
      </section>
    </main>
  );
}
