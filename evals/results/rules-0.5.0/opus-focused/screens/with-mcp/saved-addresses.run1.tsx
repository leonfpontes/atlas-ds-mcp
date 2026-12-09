import { useState, type FormEvent } from "react";
import { CircleCheck, MapPin, Pencil, Phone, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";

type Address = {
  id: string;
  label: string;
  fullName: string;
  line1: string;
  line2: string;
  city: string;
  postcode: string;
  phone: string;
};

type AddressDraft = Omit<Address, "id">;
type FieldErrors = Partial<Record<keyof AddressDraft, string>>;

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    label: "Home",
    fullName: "Maya Okafor",
    line1: "14 Willow Lane",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS6 5RT",
    phone: "07700 900123",
  },
  {
    id: "addr-2",
    label: "Work",
    fullName: "Maya Okafor",
    line1: "Harbourside Studios, 2 Canon's Road",
    line2: "Reception, 4th floor",
    city: "Bristol",
    postcode: "BS1 5UH",
    phone: "07700 900123",
  },
  {
    id: "addr-3",
    label: "Mum's house",
    fullName: "Grace Okafor",
    line1: "88 Fernhill Road",
    line2: "",
    city: "Bath",
    postcode: "BA1 2QE",
    phone: "07700 900456",
  },
];

const INITIAL_DEFAULT_ID = "addr-1";

const EMPTY_DRAFT: AddressDraft = {
  label: "",
  fullName: "",
  line1: "",
  line2: "",
  city: "",
  postcode: "",
  phone: "",
};

const REQUIRED_FIELDS: { key: keyof AddressDraft; message: string }[] = [
  { key: "label", message: "Give this address a name, such as Home." },
  { key: "fullName", message: "Enter the name of the person receiving the delivery." },
  { key: "line1", message: "Enter the street address." },
  { key: "city", message: "Enter the town or city." },
  { key: "postcode", message: "Enter the postcode." },
  { key: "phone", message: "Enter a phone number so the driver can reach you." },
];

function validate(draft: AddressDraft): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of REQUIRED_FIELDS) {
    if (!draft[field.key].trim()) errors[field.key] = field.message;
  }
  return errors;
}

type FieldProps = {
  id: keyof AddressDraft;
  label: string;
  value: string;
  error?: string;
  optional?: boolean;
  type?: "text" | "tel";
  placeholder?: string;
  autoComplete?: string;
  onChange: (value: string) => void;
};

function Field({ id, label, value, error, optional, type = "text", placeholder, autoComplete, onChange }: FieldProps) {
  const inputId = `address-${id}`;
  const errorId = `${inputId}-error`;
  return (
    <div className="grid gap-2">
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
        {optional && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}
      </label>
      <Input
        id={inputId}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [defaultId, setDefaultId] = useState<string | null>(INITIAL_DEFAULT_ID);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AddressDraft>(EMPTY_DRAFT);
  const [makeDefault, setMakeDefault] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const [removeTarget, setRemoveTarget] = useState<Address | null>(null);

  const sortedAddresses = [...addresses].sort((a, b) => {
    if (a.id === defaultId) return -1;
    if (b.id === defaultId) return 1;
    return 0;
  });

  function openAdd() {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setMakeDefault(addresses.length === 0);
    setErrors({});
    setSheetOpen(true);
  }

  function openEdit(address: Address) {
    const { id, ...rest } = address;
    setEditingId(id);
    setDraft(rest);
    setMakeDefault(id === defaultId);
    setErrors({});
    setSheetOpen(true);
  }

  function updateField(key: keyof AddressDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    if (errors[key]) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(draft);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const cleaned: AddressDraft = {
      label: draft.label.trim(),
      fullName: draft.fullName.trim(),
      line1: draft.line1.trim(),
      line2: draft.line2.trim(),
      city: draft.city.trim(),
      postcode: draft.postcode.trim().toUpperCase(),
      phone: draft.phone.trim(),
    };

    if (editingId) {
      setAddresses((current) =>
        current.map((address) => (address.id === editingId ? { id: editingId, ...cleaned } : address)),
      );
      if (makeDefault) setDefaultId(editingId);
      toast.success(`${cleaned.label} address saved`);
    } else {
      const id = `addr-${Date.now()}`;
      setAddresses((current) => [...current, { id, ...cleaned }]);
      if (makeDefault || addresses.length === 0) setDefaultId(id);
      toast.success(`${cleaned.label} address added`);
    }
    setSheetOpen(false);
  }

  function handleSetDefault(address: Address) {
    setDefaultId(address.id);
    toast.success(`${address.label} is now your default address`);
  }

  function handleRemove() {
    if (!removeTarget) return;
    const remaining = addresses.filter((address) => address.id !== removeTarget.id);
    setAddresses(remaining);
    if (removeTarget.id === defaultId) {
      setDefaultId(remaining[0]?.id ?? null);
    }
    toast.success(`${removeTarget.label} address removed`);
    setRemoveTarget(null);
  }

  const removingDefault = removeTarget?.id === defaultId;
  const nextDefault = removingDefault ? addresses.find((address) => address.id !== removeTarget?.id) : undefined;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto grid max-w-3xl gap-6 px-4 py-8 sm:px-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Fernhill Market</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/account">My account</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Saved addresses</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">Saved addresses</h1>
            <p className="text-sm text-muted-foreground">
              Your default address is selected first at checkout. You can still pick another one for each order.
            </p>
          </div>
          <Button onClick={openAdd}>
            <Plus aria-hidden="true" />
            Add address
          </Button>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Delivery addresses</CardTitle>
            <CardDescription>
              {addresses.length === 1 ? "1 saved address" : `${addresses.length} saved addresses`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sortedAddresses.length === 0 ? (
              <div className="grid justify-items-center gap-3 rounded-md border border-dashed border-border px-6 py-10 text-center">
                <MapPin className="size-6 text-muted-foreground" aria-hidden="true" />
                <div className="grid gap-1">
                  <p className="font-medium">No saved addresses yet</p>
                  <p className="text-sm text-muted-foreground">
                    Add an address to get your groceries delivered faster.
                  </p>
                </div>
                <Button variant="outline" onClick={openAdd}>
                  <Plus aria-hidden="true" />
                  Add your first address
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {sortedAddresses.map((address) => {
                  const isDefault = address.id === defaultId;
                  return (
                    <li
                      key={address.id}
                      className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="grid gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-semibold">{address.label}</h2>
                          {isDefault && (
                            <Badge variant="info">
                              <CircleCheck aria-hidden="true" />
                              Default
                            </Badge>
                          )}
                        </div>
                        <address className="grid gap-0.5 text-sm not-italic">
                          <span>{address.fullName}</span>
                          <span className="text-muted-foreground">
                            {address.line1}
                            {address.line2 ? `, ${address.line2}` : ""}
                          </span>
                          <span className="text-muted-foreground">
                            {address.city} {address.postcode}
                          </span>
                          <span className="mt-1 flex items-center gap-1.5 text-muted-foreground">
                            <Phone className="size-3.5" aria-hidden="true" />
                            {address.phone}
                          </span>
                        </address>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        {!isDefault && (
                          <Button variant="outline" onClick={() => handleSetDefault(address)}>
                            <Star aria-hidden="true" />
                            Set as default
                          </Button>
                        )}
                        <Button variant="ghost" onClick={() => openEdit(address)} aria-label={`Edit ${address.label} address`}>
                          <Pencil aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setRemoveTarget(address)}
                          aria-label={`Remove ${address.label} address`}
                        >
                          <Trash2 aria-hidden="true" />
                          Remove
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </main>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <form onSubmit={handleSave} noValidate className="flex h-full flex-col">
            <SheetHeader>
              <SheetTitle>{editingId ? "Edit address" : "Add address"}</SheetTitle>
              <SheetDescription>
                We deliver across Bristol, Bath and the surrounding villages.
              </SheetDescription>
            </SheetHeader>

            <div className="grid gap-4 px-4 py-2">
              <Field
                id="label"
                label="Address name"
                value={draft.label}
                error={errors.label}
                placeholder="Home, Work…"
                onChange={(value) => updateField("label", value)}
              />
              <Field
                id="fullName"
                label="Full name"
                value={draft.fullName}
                error={errors.fullName}
                autoComplete="name"
                onChange={(value) => updateField("fullName", value)}
              />
              <Field
                id="line1"
                label="Street address"
                value={draft.line1}
                error={errors.line1}
                autoComplete="address-line1"
                placeholder="14 Willow Lane"
                onChange={(value) => updateField("line1", value)}
              />
              <Field
                id="line2"
                label="Flat, floor or building"
                value={draft.line2}
                optional
                autoComplete="address-line2"
                onChange={(value) => updateField("line2", value)}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="city"
                  label="Town or city"
                  value={draft.city}
                  error={errors.city}
                  autoComplete="address-level2"
                  onChange={(value) => updateField("city", value)}
                />
                <Field
                  id="postcode"
                  label="Postcode"
                  value={draft.postcode}
                  error={errors.postcode}
                  autoComplete="postal-code"
                  placeholder="BS6 5RT"
                  onChange={(value) => updateField("postcode", value)}
                />
              </div>
              <Field
                id="phone"
                label="Phone number"
                type="tel"
                value={draft.phone}
                error={errors.phone}
                autoComplete="tel"
                onChange={(value) => updateField("phone", value)}
              />

              <label className="flex min-h-10 items-center gap-3 text-sm">
                <Checkbox
                  checked={makeDefault}
                  onCheckedChange={(checked) => setMakeDefault(checked === true)}
                  disabled={editingId !== null && editingId === defaultId}
                />
                Use as my default address
              </label>
              {editingId !== null && editingId === defaultId && (
                <p className="-mt-2 text-sm text-muted-foreground">
                  This is already your default. To change it, set another address as default.
                </p>
              )}
            </div>

            <SheetFooter className="mt-auto">
              <Button type="submit">{editingId ? "Save address" : "Add address"}</Button>
              <SheetClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </SheetClose>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <Dialog open={removeTarget !== null} onOpenChange={(open) => !open && setRemoveTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {removeTarget?.label} address?</DialogTitle>
            <DialogDescription>
              {removeTarget
                ? `${removeTarget.line1}, ${removeTarget.city} ${removeTarget.postcode} will be removed from your account. Orders already placed still go to this address.`
                : ""}
              {removingDefault && nextDefault && ` ${nextDefault.label} will become your default address.`}
              {removingDefault && !nextDefault && " You will have no default address until you add a new one."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep address</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleRemove}>
              Remove address
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}
