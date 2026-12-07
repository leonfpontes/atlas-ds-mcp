import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  FlaskConical,
  Plug,
  Repeat,
  ShoppingBag,
  Receipt,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type PeriodKey = "7d" | "30d" | "90d";

type PeriodData = {
  label: string;
  comparisonLabel: string;
  grossSales: number;
  prevGrossSales: number;
  orders: number;
  prevOrders: number;
  returningRate: number;
  prevReturningRate: number;
  salesTrend: number[];
  ordersTrend: number[];
  aovTrend: number[];
  returningTrend: number[];
};

// Illustrative numbers only — replace with real store data once connected.
const SAMPLE_DATA: Record<PeriodKey, PeriodData> = {
  "7d": {
    label: "Last 7 days",
    comparisonLabel: "vs. previous 7 days",
    grossSales: 18420.5,
    prevGrossSales: 16950,
    orders: 312,
    prevOrders: 298,
    returningRate: 38.4,
    prevReturningRate: 35.1,
    salesTrend: [2310, 2480, 2190, 2760, 2905, 3020, 2755],
    ordersTrend: [41, 44, 39, 46, 48, 50, 44],
    aovTrend: [56.3, 56.4, 56.2, 60.0, 60.5, 60.4, 62.6],
    returningTrend: [35.2, 36.0, 36.8, 37.1, 37.6, 38.0, 38.4],
  },
  "30d": {
    label: "Last 30 days",
    comparisonLabel: "vs. previous 30 days",
    grossSales: 76240,
    prevGrossSales: 71880,
    orders: 1284,
    prevOrders: 1310,
    returningRate: 36.2,
    prevReturningRate: 36.9,
    salesTrend: [16800, 18950, 19210, 21280],
    ordersTrend: [318, 329, 311, 326],
    aovTrend: [52.8, 57.6, 61.8, 65.3],
    returningTrend: [37.0, 36.7, 36.4, 36.2],
  },
  "90d": {
    label: "Last 90 days",
    comparisonLabel: "vs. previous 90 days",
    grossSales: 221930,
    prevGrossSales: 204400,
    orders: 3902,
    prevOrders: 3655,
    returningRate: 34.8,
    prevReturningRate: 33.0,
    salesTrend: [68400, 74120, 79410],
    ordersTrend: [1240, 1318, 1344],
    aovTrend: [55.2, 56.2, 59.1],
    returningTrend: [33.4, 34.1, 34.8],
  },
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const currencyPrecise = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const integer = new Intl.NumberFormat("en-US");

type Kpi = {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  delta: number;
  deltaLabel: string;
  trend: number[];
};

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const coords = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * 100;
      const y = 28 - ((p - min) / range) * 24;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className="h-10 w-full text-muted-foreground/60"
      aria-hidden="true"
    >
      <polyline
        points={coords}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeDasharray="4 3"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function KpiCard({ kpi, comparisonLabel }: { kpi: Kpi; comparisonLabel: string }) {
  const Icon = kpi.icon;
  const isUp = kpi.delta >= 0;
  const DeltaIcon = isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <Card className="border-dashed">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
        <div className="space-y-1">
          <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
          <CardDescription className="text-xs">{kpi.description}</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
            Sample
          </Badge>
          <span className="flex size-8 items-center justify-center rounded-md bg-muted">
            <Icon className="size-4 text-muted-foreground" />
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-3xl font-semibold tabular-nums tracking-tight">{kpi.value}</p>
        <Sparkline points={kpi.trend} />
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        <span
          className={`mr-1 inline-flex items-center gap-0.5 font-medium ${
            isUp ? "text-primary" : "text-destructive"
          }`}
        >
          <DeltaIcon className="size-3.5" aria-hidden="true" />
          <span className="sr-only">{isUp ? "Up" : "Down"}</span>
          {kpi.deltaLabel}
        </span>
        {comparisonLabel}
      </CardFooter>
    </Card>
  );
}

function pctChange(current: number, previous: number) {
  return previous === 0 ? 0 : ((current - previous) / previous) * 100;
}

function formatPct(value: number) {
  return `${Math.abs(value).toFixed(1)}%`;
}

export default function SalesOverview() {
  const [period, setPeriod] = useState<PeriodKey>("30d");
  const data = SAMPLE_DATA[period];

  const aov = data.grossSales / data.orders;
  const prevAov = data.prevGrossSales / data.prevOrders;
  const salesDelta = pctChange(data.grossSales, data.prevGrossSales);
  const ordersDelta = pctChange(data.orders, data.prevOrders);
  const aovDelta = pctChange(aov, prevAov);
  const returningDelta = data.returningRate - data.prevReturningRate;

  const kpis: Kpi[] = [
    {
      id: "gross-sales",
      title: "Gross sales",
      description: "Total before refunds and fees",
      icon: DollarSign,
      value: currency.format(data.grossSales),
      delta: salesDelta,
      deltaLabel: formatPct(salesDelta),
      trend: data.salesTrend,
    },
    {
      id: "orders",
      title: "Orders",
      description: "Completed checkouts",
      icon: ShoppingBag,
      value: integer.format(data.orders),
      delta: ordersDelta,
      deltaLabel: formatPct(ordersDelta),
      trend: data.ordersTrend,
    },
    {
      id: "aov",
      title: "Average order value",
      description: "Gross sales ÷ orders",
      icon: Receipt,
      value: currencyPrecise.format(aov),
      delta: aovDelta,
      deltaLabel: formatPct(aovDelta),
      trend: data.aovTrend,
    },
    {
      id: "returning",
      title: "Returning customers",
      description: "Share of orders from repeat buyers",
      icon: Repeat,
      value: `${data.returningRate.toFixed(1)}%`,
      delta: returningDelta,
      deltaLabel: `${Math.abs(returningDelta).toFixed(1)} pts`,
      trend: data.returningTrend,
    },
  ];

  const handleConnect = () => {
    toast.info("Store connection coming soon", {
      description:
        "Once Fernhill Market is connected, these cards will show live sales data.",
    });
  };

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Sales overview</h1>
            <Badge variant="secondary" className="gap-1">
              <FlaskConical className="size-3" aria-hidden="true" />
              Sample data
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Fernhill Market · {data.label}
          </p>
        </div>

        <ToggleGroup
          type="single"
          variant="outline"
          value={period}
          onValueChange={(value) => {
            if (value) setPeriod(value as PeriodKey);
          }}
          aria-label="Reporting period"
        >
          <ToggleGroupItem value="7d" aria-label="Last 7 days">
            7 days
          </ToggleGroupItem>
          <ToggleGroupItem value="30d" aria-label="Last 30 days">
            30 days
          </ToggleGroupItem>
          <ToggleGroupItem value="90d" aria-label="Last 90 days">
            90 days
          </ToggleGroupItem>
        </ToggleGroup>
      </header>

      <Alert>
        <FlaskConical className="size-4" aria-hidden="true" />
        <AlertTitle>You're looking at sample numbers</AlertTitle>
        <AlertDescription>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Your store isn't connected yet, so these figures are illustrative and don't
              reflect real Fernhill Market sales.
            </p>
            <Button size="sm" onClick={handleConnect} className="shrink-0">
              <Plug className="size-4" aria-hidden="true" />
              Connect store
            </Button>
          </div>
        </AlertDescription>
      </Alert>

      <section aria-label="Key metrics (sample data)">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <KpiCard key={kpi.id} kpi={kpi} comparisonLabel={data.comparisonLabel} />
          ))}
        </div>
      </section>

      <p className="text-xs text-muted-foreground">
        Dashed outlines and trend lines indicate placeholder data. They'll switch to solid
        once live data is available.
      </p>
    </main>
  );
}
