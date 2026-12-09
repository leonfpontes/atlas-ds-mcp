import { useState, type FormEvent } from "react";
import { CalendarClock, CircleCheck, CircleSlash, Plus } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type PromotionStatus = "active" | "scheduled" | "ended";

type Promotion = {
  id: string;
  name: string;
  code: string;
  discount: string;
  start: string;
  end: string;
  status: PromotionStatus;
};

const PROMOTIONS: Promotion[] = [
  { id: "p1", name: "Spring produce week", code: "SPRINGPRODUCE", discount: "20% off", start: "Mar 1, 2025", end: "Mar 31, 2025", status: "active" },
  { id: "p2", name: "Bakery bundle", code: "BAKERY3", discount: "$3 off", start: "Mar 10, 2025", end: "Apr 10, 2025", status: "active" },
  { id: "p3", name: "Member double points", code: "MEMBER2X", discount: "2x points", start: "Feb 14, 2025", end: "Mar 14, 2025", status: "active" },
  { id: "p4", name: "Easter brunch", code: "EASTER15", discount: "15% off", start: "Apr 14, 2025", end: "Apr 21, 2025", status: "scheduled" },
  { id: "p5", name: "Summer grilling", code: "GRILL10", discount: "10% off", start: "May 24, 2025", end: "Jun 1, 2025", status: "scheduled" },
  { id: "p6", name: "Winter wine tasting", code: "WINE25", discount: "25% off", start: "Dec 5, 2024", end: "Dec 24, 2024", status: "ended" },
  { id: "p7", name: "Back to school", code: "SCHOOL5", discount: "$5 off", start: "Aug 18, 2024", end: "Sep 8, 2024", status: "ended" },
];

const STATUS_CONFIG: Record<
  PromotionStatus,
  { label: string; variant: "success" | "info" | "secondary"; icon: typeof CircleCheck }
> = {
  active: { label: "Active", variant: "success", icon: CircleCheck },
  scheduled: { label: "Scheduled", variant: "info", icon: CalendarClock },
  ended: { label: "Ended", variant: "secondary", icon: CircleSlash },
};

function PromotionsTable({ items, emptyText }: { items: Promotion[]; emptyText: string }) {
  if (items.length === 0) {
    return <p className="py-10 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Promotion</TableHead>
          <TableHead>Code</TableHead>
          <TableHead>Discount</TableHead>
          <TableHead>Dates</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((promotion) => {
          const config = STATUS_CONFIG[promotion.status];
          const StatusIcon = config.icon;
          return (
            <TableRow key={promotion.id}>
              <TableCell className="font-medium text-foreground">{promotion.name}</TableCell>
              <TableCell className="font-mono text-muted-foreground">{promotion.code}</TableCell>
              <TableCell>{promotion.discount}</TableCell>
              <TableCell className="text-muted-foreground">
                {promotion.start} – {promotion.end}
              </TableCell>
              <TableCell>
                <Badge variant={config.variant}>
                  <StatusIcon />
                  {config.label}
                </Badge>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export default function PromotionsPage() {
  const [open, setOpen] = useState(false);

  const active = PROMOTIONS.filter((p) => p.status === "active");
  const scheduled = PROMOTIONS.filter((p) => p.status === "scheduled");
  const ended = PROMOTIONS.filter((p) => p.status === "ended");

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value.trim();
    toast.success(name ? `Promotion "${name}" created` : "Promotion created");
    form.reset();
    setOpen(false);
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Promotions</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market discounts, from running to ended.</p>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button>
              <Plus />
              Create promotion
            </Button>
          </SheetTrigger>
          <SheetContent>
            <form onSubmit={handleCreate} className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>Create promotion</SheetTitle>
                <SheetDescription>Set the discount and the dates it runs.</SheetDescription>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="promo-name" className="text-sm font-medium text-foreground">
                    Promotion name
                  </label>
                  <Input id="promo-name" name="name" required placeholder="Summer grilling" />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="promo-code" className="text-sm font-medium text-foreground">
                    Code
                  </label>
                  <Input id="promo-code" name="code" placeholder="GRILL10" />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="promo-discount" className="text-sm font-medium text-foreground">
                    Discount
                  </label>
                  <Input id="promo-discount" name="discount" required placeholder="10% off" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="promo-start" className="text-sm font-medium text-foreground">
                      Start date
                    </label>
                    <Input id="promo-start" name="start" type="date" required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="promo-end" className="text-sm font-medium text-foreground">
                      End date
                    </label>
                    <Input id="promo-end" name="end" type="date" required />
                  </div>
                </div>
              </div>

              <SheetFooter>
                <SheetClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </SheetClose>
                <Button type="submit">Save promotion</Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>All promotions</CardTitle>
          <CardDescription>
            {active.length} active, {scheduled.length} scheduled, {ended.length} ended
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="active">
            <TabsList>
              <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
              <TabsTrigger value="scheduled">Scheduled ({scheduled.length})</TabsTrigger>
              <TabsTrigger value="ended">Ended ({ended.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="active">
              <PromotionsTable items={active} emptyText="No promotions are running right now." />
            </TabsContent>
            <TabsContent value="scheduled">
              <PromotionsTable items={scheduled} emptyText="No promotions are scheduled." />
            </TabsContent>
            <TabsContent value="ended">
              <PromotionsTable items={ended} emptyText="No promotions have ended yet." />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Toaster />
    </main>
  );
}
