import { useState, type FormEvent } from "react";
import { CalendarDays, DollarSign, Percent, Plus, Tag } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

type PromotionStatus = "active" | "scheduled" | "ended";
type DiscountType = "percent" | "amount";

type Promotion = {
  id: string;
  name: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  startsOn: string; // YYYY-MM-DD
  endsOn: string; // YYYY-MM-DD
  status: PromotionStatus;
  scope: string;
  redemptions: number;
};

type NewPromotionInput = Omit<Promotion, "id" | "status" | "redemptions">;

const STORE_NAME = "Fernhill Market";

const INITIAL_PROMOTIONS: Promotion[] = [
  {
    id: "promo-001",
    name: "Spring Produce Week",
    code: "SPRINGFRESH",
    discountType: "percent",
    discountValue: 15,
    startsOn: "2025-03-10",
    endsOn: "2025-03-23",
    status: "active",
    scope: "Fruit & vegetables",
    redemptions: 1243,
  },
  {
    id: "promo-002",
    name: "Bakery Bundle",
    code: "BAKE2GO",
    discountType: "amount",
    discountValue: 2,
    startsOn: "2025-03-18",
    endsOn: "2025-03-31",
    status: "active",
    scope: "Bakery, 2+ items",
    redemptions: 388,
  },
  {
    id: "promo-003",
    name: "Easter Chocolate Sale",
    code: "EGGCITED",
    discountType: "percent",
    discountValue: 25,
    startsOn: "2025-04-14",
    endsOn: "2025-04-21",
    status: "scheduled",
    scope: "Confectionery",
    redemptions: 0,
  },
  {
    id: "promo-004",
    name: "Loyalty Members Double Week",
    code: "FERNPLUS",
    discountType: "amount",
    discountValue: 5,
    startsOn: "2025-05-05",
    endsOn: "2025-05-11",
    status: "scheduled",
    scope: "Orders over $40",
    redemptions: 0,
  },
  {
    id: "promo-005",
    name: "Winter Warmers",
    code: "HOTSOUP",
    discountType: "percent",
    discountValue: 10,
    startsOn: "2025-01-06",
    endsOn: "2025-02-14",
    status: "ended",
    scope: "Soups & ready meals",
    redemptions: 2011,
  },
  {
    id: "promo-006",
    name: "Back to School Snacks",
    code: "LUNCHBOX",
    discountType: "percent",
    discountValue: 20,
    startsOn: "2024-09-02",
    endsOn: "2024-09-15",
    status: "ended",
    scope: "Snacks & lunchbox items",
    redemptions: 764,
  },
];

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00`));
}

function formatRange(startsOn: string, endsOn: string): string {
  return `${formatDate(startsOn)} – ${formatDate(endsOn)}`;
}

function formatDiscount(type: DiscountType, value: number): string {
  return type === "percent" ? `${value}% off` : `$${value.toFixed(2)} off`;
}

function deriveStatus(startsOn: string, endsOn: string): PromotionStatus {
  const today = new Date().toISOString().slice(0, 10);
  if (endsOn < today) return "ended";
  if (startsOn > today) return "scheduled";
  return "active";
}

const STATUS_META: Record<
  PromotionStatus,
  { label: string; variant: "default" | "secondary" | "outline" }
> = {
  active: { label: "Active", variant: "default" },
  scheduled: { label: "Scheduled", variant: "secondary" },
  ended: { label: "Ended", variant: "outline" },
};

function PromotionCard({ promotion }: { promotion: Promotion }) {
  const meta = STATUS_META[promotion.status];
  const DiscountIcon = promotion.discountType === "percent" ? Percent : DollarSign;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <CardTitle className="text-base">{promotion.name}</CardTitle>
          <CardDescription>{promotion.scope}</CardDescription>
        </div>
        <Badge variant={meta.variant}>{meta.label}</Badge>
      </CardHeader>
      <CardContent className="grid gap-3 text-sm sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <DiscountIcon className="size-4 text-muted-foreground" aria-hidden="true" />
          <span className="font-medium">
            {formatDiscount(promotion.discountType, promotion.discountValue)}
          </span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
          <span>{formatRange(promotion.startsOn, promotion.endsOn)}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Tag className="size-4" aria-hidden="true" />
          <span className="font-mono">{promotion.code}</span>
          <span className="text-xs">· {promotion.redemptions.toLocaleString()} uses</span>
        </div>
      </CardContent>
    </Card>
  );
}

function CreatePromotionDialog({
  onCreate,
}: {
  onCreate: (input: NewPromotionInput) => void;
}) {
  const [open, setOpen] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const code = String(formData.get("code") ?? "").trim().toUpperCase();
    const discountType = formData.get("discountType") === "amount" ? "amount" : "percent";
    const discountValue = Number(formData.get("discountValue"));
    const startsOn = String(formData.get("startsOn") ?? "");
    const endsOn = String(formData.get("endsOn") ?? "");
    const scope = String(formData.get("scope") ?? "").trim();

    if (!name || !code || !startsOn || !endsOn) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      toast.error("Discount must be a positive number.");
      return;
    }
    if (discountType === "percent" && discountValue > 100) {
      toast.error("A percentage discount cannot exceed 100%.");
      return;
    }
    if (endsOn < startsOn) {
      toast.error("End date must be on or after the start date.");
      return;
    }

    onCreate({
      name,
      code,
      discountType,
      discountValue,
      startsOn,
      endsOn,
      scope: scope || "All products",
    });
    toast.success(`“${name}” created.`);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" aria-hidden="true" />
          New promotion
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create promotion</DialogTitle>
          <DialogDescription>
            Promotions starting in the future are scheduled automatically.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="promo-name">Name</Label>
            <Input id="promo-name" name="name" placeholder="Summer BBQ Savings" required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="promo-code">Code</Label>
              <Input id="promo-code" name="code" placeholder="BBQ15" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="promo-scope">Applies to</Label>
              <Input id="promo-scope" name="scope" placeholder="Meat & seafood" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="promo-type">Discount type</Label>
              <select
                id="promo-type"
                name="discountType"
                defaultValue="percent"
                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option value="percent">Percentage off</option>
                <option value="amount">Fixed amount off</option>
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="promo-value">Discount value</Label>
              <Input
                id="promo-value"
                name="discountValue"
                type="number"
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="promo-start">Starts on</Label>
              <Input id="promo-start" name="startsOn" type="date" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="promo-end">Ends on</Label>
              <Input id="promo-end" name="endsOn" type="date" required />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create promotion</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PromotionList({
  promotions,
  emptyMessage,
}: {
  promotions: Promotion[];
  emptyMessage: string;
}) {
  if (promotions.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="grid gap-4">
      {promotions.map((promotion) => (
        <PromotionCard key={promotion.id} promotion={promotion} />
      ))}
    </div>
  );
}

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>(INITIAL_PROMOTIONS);

  function handleCreate(input: NewPromotionInput) {
    const created: Promotion = {
      ...input,
      id: `promo-${crypto.randomUUID().slice(0, 8)}`,
      status: deriveStatus(input.startsOn, input.endsOn),
      redemptions: 0,
    };
    setPromotions((current) => [created, ...current]);
  }

  const active = promotions
    .filter((p) => p.status === "active")
    .sort((a, b) => a.endsOn.localeCompare(b.endsOn));
  const scheduled = promotions
    .filter((p) => p.status === "scheduled")
    .sort((a, b) => a.startsOn.localeCompare(b.startsOn));
  const ended = promotions
    .filter((p) => p.status === "ended")
    .sort((a, b) => b.endsOn.localeCompare(a.endsOn));

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
          <h1 className="text-2xl font-semibold tracking-tight">Promotions</h1>
        </div>
        <CreatePromotionDialog onCreate={handleCreate} />
      </header>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled ({scheduled.length})</TabsTrigger>
          <TabsTrigger value="ended">Ended ({ended.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <PromotionList
            promotions={active}
            emptyMessage="No promotions are running right now."
          />
        </TabsContent>
        <TabsContent value="scheduled">
          <PromotionList
            promotions={scheduled}
            emptyMessage="Nothing is scheduled. Create a promotion to get started."
          />
        </TabsContent>
        <TabsContent value="ended">
          <PromotionList
            promotions={ended}
            emptyMessage="No past promotions yet."
          />
        </TabsContent>
      </Tabs>
    </main>
  );
}
