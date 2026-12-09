import { useEffect, useMemo, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Package,
  Save,
  ShoppingBasket,
  Store,
  TriangleAlert,
} from "lucide-react";

type Product = {
  name: string;
  price: string;
  unit: string;
  stock: string;
  description: string;
};

type Destination = {
  id: string;
  label: string;
};

const SAVED_PRODUCT: Product = {
  name: "Heirloom Tomatoes",
  price: "4.50",
  unit: "per lb",
  stock: "38",
  description:
    "Mixed Brandywine, Cherokee Purple and Green Zebra tomatoes from Alder Creek Farm. Picked the morning of delivery.",
};

const FIELD_LABELS: Record<keyof Product, string> = {
  name: "Product name",
  price: "Price",
  unit: "Unit",
  stock: "Stock on hand",
  description: "Description",
};

const DESTINATIONS: Destination[] = [
  { id: "products", label: "All products" },
  { id: "orders", label: "Orders" },
  { id: "suppliers", label: "Suppliers" },
];

const MAX_LISTED_CHANGES = 4;

function formatValue(field: keyof Product, value: string) {
  if (value.trim() === "") return "(empty)";
  if (field === "price") return `$${value}`;
  if (field === "description" && value.length > 40) return `${value.slice(0, 40)}…`;
  return value;
}

export default function ProductEditorLeaveGuard() {
  const [saved, setSaved] = useState<Product>(SAVED_PRODUCT);
  const [draft, setDraft] = useState<Product>({
    ...SAVED_PRODUCT,
    price: "4.95",
    stock: "24",
  });
  const [pendingDestination, setPendingDestination] = useState<Destination | null>(null);
  const [currentPage, setCurrentPage] = useState<Destination | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const changedFields = useMemo(
    () => (Object.keys(draft) as (keyof Product)[]).filter((key) => draft[key] !== saved[key]),
    [draft, saved],
  );
  const isDirty = changedFields.length > 0;

  useEffect(() => {
    if (!isDirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const updateField = (field: keyof Product) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setDraft((prev) => ({ ...prev, [field]: event.target.value }));

  const requestNavigation = (destination: Destination) => {
    if (isDirty) {
      setPendingDestination(destination);
    } else {
      setCurrentPage(destination);
    }
  };

  const handleDiscard = () => {
    if (!pendingDestination) return;
    const count = changedFields.length;
    setDraft(saved);
    setCurrentPage(pendingDestination);
    setPendingDestination(null);
    toast(`Discarded ${count} unsaved ${count === 1 ? "change" : "changes"}`, {
      description: `${saved.name} was left as it was.`,
    });
  };

  const handleSaveAndLeave = async () => {
    if (!pendingDestination) return;
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setSaved(draft);
    setIsSaving(false);
    setCurrentPage(pendingDestination);
    setPendingDestination(null);
    toast.success("Product saved", {
      description: `${draft.name} is updated in the store.`,
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setSaved(draft);
    setIsSaving(false);
    toast.success("Product saved", { description: `${draft.name} is updated in the store.` });
  };

  const listedChanges = changedFields.slice(0, MAX_LISTED_CHANGES);
  const hiddenChangeCount = changedFields.length - listedChanges.length;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster />

      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-4xl items-center gap-6 px-4 py-3">
          <div className="flex items-center gap-2 font-semibold">
            <Store className="size-5 text-primary" aria-hidden />
            Fernhill Market
          </div>
          <nav aria-label="Main" className="flex gap-1">
            {DESTINATIONS.map((destination) => (
              <Button
                key={destination.id}
                variant="ghost"
                size="sm"
                onClick={() => requestNavigation(destination)}
              >
                {destination.label}
              </Button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        {currentPage ? (
          <Card>
            <CardHeader>
              <CardTitle>{currentPage.label}</CardTitle>
              <CardDescription>
                You left the product editor. This page is a stand-in for the real {currentPage.label.toLowerCase()} screen.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button variant="outline" onClick={() => setCurrentPage(null)}>
                <ArrowLeft aria-hidden />
                Back to {saved.name}
              </Button>
            </CardFooter>
          </Card>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <Button
                  variant="link"
                  className="h-auto px-0 text-muted-foreground"
                  onClick={() => requestNavigation(DESTINATIONS[0])}
                >
                  <ArrowLeft aria-hidden />
                  Products
                </Button>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-semibold tracking-tight">{saved.name}</h1>
                  {isDirty ? (
                    <Badge variant="secondary">
                      {changedFields.length} unsaved {changedFields.length === 1 ? "change" : "changes"}
                    </Badge>
                  ) : (
                    <Badge variant="outline">Saved</Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" disabled={!isDirty || isSaving} onClick={() => setDraft(saved)}>
                  Reset
                </Button>
                <Button disabled={!isDirty || isSaving} onClick={handleSave}>
                  {isSaving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
                  Save product
                </Button>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="size-5" aria-hidden />
                  Product details
                </CardTitle>
                <CardDescription>Shown to shoppers on the storefront and in-store labels.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="name">{FIELD_LABELS.name}</Label>
                  <Input id="name" value={draft.name} onChange={updateField("name")} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="price">{FIELD_LABELS.price} (USD)</Label>
                  <Input id="price" inputMode="decimal" value={draft.price} onChange={updateField("price")} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="unit">{FIELD_LABELS.unit}</Label>
                  <Input id="unit" value={draft.unit} onChange={updateField("unit")} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="stock">{FIELD_LABELS.stock}</Label>
                  <Input id="stock" inputMode="numeric" value={draft.stock} onChange={updateField("stock")} />
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="description">{FIELD_LABELS.description}</Label>
                  <Textarea
                    id="description"
                    rows={4}
                    value={draft.description}
                    onChange={updateField("description")}
                  />
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </main>

      <AlertDialog
        open={pendingDestination !== null}
        onOpenChange={(open) => {
          if (!open && !isSaving) setPendingDestination(null);
        }}
      >
        <AlertDialogContent className="sm:max-w-lg">
          <AlertDialogHeader>
            <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-destructive/10">
              <TriangleAlert className="size-5 text-destructive" aria-hidden />
            </div>
            <AlertDialogTitle>Save changes to {saved.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              You have {changedFields.length} unsaved{" "}
              {changedFields.length === 1 ? "change" : "changes"}. If you go to{" "}
              <span className="font-medium text-foreground">{pendingDestination?.label}</span> without
              saving, they’ll be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="rounded-md border bg-muted/40">
            <ul className="divide-y text-sm" aria-label="Unsaved changes">
              {listedChanges.map((field) => (
                <li key={field} className="grid gap-1 px-3 py-2">
                  <span className="font-medium">{FIELD_LABELS[field]}</span>
                  <span className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
                    <span className="line-through">{formatValue(field, saved[field])}</span>
                    <ArrowRight className="size-3.5" aria-label="changed to" />
                    <span className="text-foreground">{formatValue(field, draft[field])}</span>
                  </span>
                </li>
              ))}
            </ul>
            {hiddenChangeCount > 0 && (
              <>
                <Separator />
                <p className="px-3 py-2 text-sm text-muted-foreground">
                  and {hiddenChangeCount} more {hiddenChangeCount === 1 ? "change" : "changes"}
                </p>
              </>
            )}
          </div>

          <AlertDialogFooter className="gap-2 sm:justify-between">
            <AlertDialogCancel disabled={isSaving}>Keep editing</AlertDialogCancel>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
                disabled={isSaving}
                onClick={handleDiscard}
              >
                Discard changes
              </Button>
              <Button disabled={isSaving} onClick={handleSaveAndLeave}>
                {isSaving ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden />
                    Saving…
                  </>
                ) : (
                  <>
                    <ShoppingBasket aria-hidden />
                    Save and leave
                  </>
                )}
              </Button>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
