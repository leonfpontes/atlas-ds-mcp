import { useState, type FormEvent } from "react";
import {
  Briefcase,
  Home,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Star,
  StickyNote,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Toaster } from "@/components/ui/sonner";

type Address = {
  id: string;
  name: string;
  recipient: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
  notes: string;
  isDefault: boolean;
};

type FormValues = Omit<Address, "id">;
type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    name: "Home",
    recipient: "Maya Thornton",
    line1: "418 Larkspur Lane",
    line2: "Apt 3B",
    city: "Portland",
    state: "OR",
    postalCode: "97214",
    phone: "(503) 555-0142",
    notes: "Buzzer 3B. Leave by the inner door if no answer.",
    isDefault: true,
  },
  {
    id: "addr-2",
    name: "Office",
    recipient: "Maya Thornton",
    line1: "1200 NW Everett Street",
    line2: "Suite 540",
    city: "Portland",
    state: "OR",
    postalCode: "97209",
    phone: "(503) 555-0187",
    notes: "Deliver to front desk, weekdays 9am–5pm.",
    isDefault: false,
  },
  {
    id: "addr-3",
    name: "Mum's place",
    recipient: "Linda Thornton",
    line1: "77 Cedar Hollow Road",
    line2: "",
    city: "Beaverton",
    state: "OR",
    postalCode: "97005",
    phone: "(971) 555-0113",
    notes: "",
    isDefault: false,
  },
];

const EMPTY_FORM: FormValues = {
  name: "",
  recipient: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  phone: "",
  notes: "",
  isDefault: false,
};

function iconFor(name: string) {
  const n = name.toLowerCase();
  if (n.includes("home")) return Home;
  if (n.includes("work") || n.includes("office")) return Briefcase;
  return MapPin;
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.name.trim()) errors.name = "Give this address a name.";
  if (!values.recipient.trim()) errors.recipient = "Enter the recipient's full name.";
  if (!values.line1.trim()) errors.line1 = "Enter a street address.";
  if (!values.city.trim()) errors.city = "Enter a city.";
  if (!/^[A-Za-z]{2}$/.test(values.state.trim()))
    errors.state = "Use a 2-letter state code.";
  if (!/^\d{5}(-\d{4})?$/.test(values.postalCode.trim()))
    errors.postalCode = "Enter a valid ZIP code.";
  if (values.phone.replace(/\D/g, "").length < 10)
    errors.phone = "Enter a 10-digit phone number.";
  return errors;
}

function sortDefaultFirst(list: Address[]) {
  return [...list].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [pendingRemove, setPendingRemove] = useState<Address | null>(null);

  const editingAddress = addresses.find((a) => a.id === editingId) ?? null;
  const isEditingDefault = editingAddress?.isDefault ?? false;
  const mustBeDefault = !editingId && addresses.length === 0;

  function openAdd() {
    setEditingId(null);
    setValues({ ...EMPTY_FORM, isDefault: addresses.length === 0 });
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(address: Address) {
    const { id, ...rest } = address;
    setEditingId(id);
    setValues(rest);
    setErrors({});
    setFormOpen(true);
  }

  function updateField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const firstKey = Object.keys(found)[0];
      document.getElementById(`address-${firstKey}`)?.focus();
      return;
    }

    const cleaned: FormValues = {
      ...values,
      name: values.name.trim(),
      recipient: values.recipient.trim(),
      line1: values.line1.trim(),
      line2: values.line2.trim(),
      city: values.city.trim(),
      state: values.state.trim().toUpperCase(),
      postalCode: values.postalCode.trim(),
      phone: values.phone.trim(),
      notes: values.notes.trim(),
      isDefault: values.isDefault || mustBeDefault || isEditingDefault,
    };

    if (editingId) {
      setAddresses((prev) =>
        prev.map((a) =>
          a.id === editingId
            ? { ...cleaned, id: a.id }
            : cleaned.isDefault
              ? { ...a, isDefault: false }
              : a,
        ),
      );
      toast.success(`${cleaned.name} address updated`);
    } else {
      const newAddress: Address = { ...cleaned, id: `addr-${Date.now()}` };
      setAddresses((prev) => [
        ...prev.map((a) => (cleaned.isDefault ? { ...a, isDefault: false } : a)),
        newAddress,
      ]);
      toast.success(`${cleaned.name} address saved`);
    }
    setFormOpen(false);
  }

  function setAsDefault(address: Address) {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === address.id })));
    toast.success(`${address.name} is now your default address`, {
      description: "New orders will be delivered here unless you choose otherwise at checkout.",
    });
  }

  function confirmRemove() {
    if (!pendingRemove) return;
    const removed = pendingRemove;
    const snapshot = addresses;
    const remaining = addresses.filter((a) => a.id !== removed.id);
    let promoted: Address | undefined;
    if (removed.isDefault && remaining.length > 0) {
      promoted = sortDefaultFirst(remaining)[0];
    }
    setAddresses(
      remaining.map((a) => (promoted && a.id === promoted.id ? { ...a, isDefault: true } : a)),
    );
    setPendingRemove(null);
    toast(`${removed.name} address removed`, {
      description: promoted ? `${promoted.name} is now your default address.` : undefined,
      action: {
        label: "Undo",
        onClick: () => setAddresses(snapshot),
      },
    });
  }

  const sorted = sortDefaultFirst(addresses);
  const nextDefaultName =
    pendingRemove?.isDefault
      ? sortDefaultFirst(addresses.filter((a) => a.id !== pendingRemove.id))[0]?.name
      : undefined;

  return (
    <div className="bg-background min-h-screen">
      <Toaster />
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="text-muted-foreground text-sm font-medium">Your account</p>
            <h1 className="text-foreground text-3xl font-semibold tracking-tight">
              Saved addresses
            </h1>
            <p className="text-muted-foreground max-w-prose text-sm">
              Manage where your Fernhill Market groceries are delivered. Your default address is
              pre-selected at checkout.
            </p>
          </div>
          {addresses.length > 0 && (
            <Button onClick={openAdd} className="self-start sm:self-auto">
              <Plus aria-hidden="true" />
              Add address
            </Button>
          )}
        </header>

        <Separator className="my-8" />

        {addresses.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <div className="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-full">
                <MapPin className="size-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-foreground text-lg font-semibold">No saved addresses</h2>
                <p className="text-muted-foreground max-w-sm text-sm">
                  Add a delivery address to speed through checkout on your next order.
                </p>
              </div>
              <Button onClick={openAdd}>
                <Plus aria-hidden="true" />
                Add your first address
              </Button>
            </CardContent>
          </Card>
        ) : (
          <section aria-label="Saved addresses">
            <p className="text-muted-foreground mb-4 text-sm" aria-live="polite">
              {addresses.length} saved {addresses.length === 1 ? "address" : "addresses"}
            </p>
            <ul className="grid gap-4 md:grid-cols-2">
              {sorted.map((address) => {
                const Icon = iconFor(address.name);
                return (
                  <li key={address.id}>
                    <Card
                      className={
                        address.isDefault ? "border-primary h-full ring-1 ring-primary" : "h-full"
                      }
                    >
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <Icon className="text-muted-foreground size-4" aria-hidden="true" />
                          {address.name}
                        </CardTitle>
                        <CardDescription>{address.recipient}</CardDescription>
                        {address.isDefault && (
                          <CardAction>
                            <Badge>
                              <Star aria-hidden="true" />
                              Default
                            </Badge>
                          </CardAction>
                        )}
                      </CardHeader>
                      <CardContent className="flex-1 space-y-3 text-sm">
                        <address className="text-foreground not-italic leading-relaxed">
                          {address.line1}
                          {address.line2 && (
                            <>
                              <br />
                              {address.line2}
                            </>
                          )}
                          <br />
                          {address.city}, {address.state} {address.postalCode}
                        </address>
                        <p className="text-muted-foreground flex items-center gap-2">
                          <Phone className="size-4 shrink-0" aria-hidden="true" />
                          <span className="sr-only">Phone: </span>
                          {address.phone}
                        </p>
                        {address.notes && (
                          <p className="text-muted-foreground flex items-start gap-2">
                            <StickyNote className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                            <span>
                              <span className="sr-only">Delivery notes: </span>
                              {address.notes}
                            </span>
                          </p>
                        )}
                      </CardContent>
                      <CardFooter className="flex flex-wrap gap-2 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(address)}
                          aria-label={`Edit ${address.name} address`}
                        >
                          <Pencil aria-hidden="true" />
                          Edit
                        </Button>
                        {!address.isDefault && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setAsDefault(address)}
                            aria-label={`Set ${address.name} as default address`}
                          >
                            <Star aria-hidden="true" />
                            Set as default
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive ml-auto"
                          onClick={() => setPendingRemove(address)}
                          aria-label={`Remove ${address.name} address`}
                        >
                          <Trash2 aria-hidden="true" />
                          Remove
                        </Button>
                      </CardFooter>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit address" : "Add a new address"}</DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update the details for this delivery address."
                : "We'll deliver your groceries to this address."}
            </DialogDescription>
          </DialogHeader>

          <form id="address-form" onSubmit={handleSubmit} noValidate className="grid gap-4">
            <Field
              id="address-name"
              label="Address name"
              error={errors.name}
            >
              <Input
                id="address-name"
                placeholder="e.g. Home, Office"
                value={values.name}
                onChange={(e) => updateField("name", e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "address-name-error" : undefined}
              />
            </Field>

            <Field id="address-recipient" label="Recipient's full name" error={errors.recipient}>
              <Input
                id="address-recipient"
                autoComplete="name"
                value={values.recipient}
                onChange={(e) => updateField("recipient", e.target.value)}
                aria-invalid={!!errors.recipient}
                aria-describedby={errors.recipient ? "address-recipient-error" : undefined}
              />
            </Field>

            <Field id="address-line1" label="Street address" error={errors.line1}>
              <Input
                id="address-line1"
                autoComplete="address-line1"
                value={values.line1}
                onChange={(e) => updateField("line1", e.target.value)}
                aria-invalid={!!errors.line1}
                aria-describedby={errors.line1 ? "address-line1-error" : undefined}
              />
            </Field>

            <Field id="address-line2" label="Apartment, suite, etc. (optional)">
              <Input
                id="address-line2"
                autoComplete="address-line2"
                value={values.line2}
                onChange={(e) => updateField("line2", e.target.value)}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
              <Field id="address-city" label="City" error={errors.city}>
                <Input
                  id="address-city"
                  autoComplete="address-level2"
                  value={values.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  aria-invalid={!!errors.city}
                  aria-describedby={errors.city ? "address-city-error" : undefined}
                />
              </Field>
              <Field id="address-state" label="State" error={errors.state}>
                <Input
                  id="address-state"
                  autoComplete="address-level1"
                  maxLength={2}
                  placeholder="OR"
                  value={values.state}
                  onChange={(e) => updateField("state", e.target.value.toUpperCase())}
                  aria-invalid={!!errors.state}
                  aria-describedby={errors.state ? "address-state-error" : undefined}
                />
              </Field>
              <Field id="address-postalCode" label="ZIP code" error={errors.postalCode}>
                <Input
                  id="address-postalCode"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  value={values.postalCode}
                  onChange={(e) => updateField("postalCode", e.target.value)}
                  aria-invalid={!!errors.postalCode}
                  aria-describedby={errors.postalCode ? "address-postalCode-error" : undefined}
                />
              </Field>
            </div>

            <Field id="address-phone" label="Phone number" error={errors.phone}>
              <Input
                id="address-phone"
                type="tel"
                autoComplete="tel"
                placeholder="(503) 555-0100"
                value={values.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "address-phone-error" : "address-phone-hint"}
              />
              {!errors.phone && (
                <p id="address-phone-hint" className="text-muted-foreground text-xs">
                  Our driver will text this number if they can't find you.
                </p>
              )}
            </Field>

            <Field id="address-notes" label="Delivery notes (optional)">
              <Textarea
                id="address-notes"
                rows={3}
                placeholder="Gate codes, where to leave bags, etc."
                value={values.notes}
                onChange={(e) => updateField("notes", e.target.value)}
              />
            </Field>

            <div className="flex items-start gap-3">
              <Checkbox
                id="address-isDefault"
                checked={values.isDefault || mustBeDefault || isEditingDefault}
                disabled={mustBeDefault || isEditingDefault}
                onCheckedChange={(checked) => updateField("isDefault", checked === true)}
                aria-describedby={
                  mustBeDefault || isEditingDefault ? "address-isDefault-hint" : undefined
                }
              />
              <div className="grid gap-1">
                <Label htmlFor="address-isDefault">Set as default address</Label>
                {(mustBeDefault || isEditingDefault) && (
                  <p id="address-isDefault-hint" className="text-muted-foreground text-xs">
                    {mustBeDefault
                      ? "Your first address becomes your default."
                      : "To change your default, set another address as default."}
                  </p>
                )}
              </div>
            </div>
          </form>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="address-form">
              {editingId ? "Save changes" : "Save address"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingRemove !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemove(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {pendingRemove?.name} address?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingRemove && (
                <>
                  {pendingRemove.line1}
                  {pendingRemove.line2 ? `, ${pendingRemove.line2}` : ""}, {pendingRemove.city},{" "}
                  {pendingRemove.state} {pendingRemove.postalCode} will be removed from your saved
                  addresses.
                  {pendingRemove.isDefault &&
                    (nextDefaultName
                      ? ` ${nextDefaultName} will become your default address.`
                      : " You won't have a default address until you add a new one.")}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep address</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemove}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove address
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-destructive text-xs" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
