import { useState } from "react";
import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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

type Address = {
  id: string;
  label: string;
  fullName: string;
  line1: string;
  line2: string;
  city: string;
  postcode: string;
  country: string;
  phone: string;
  isDefault: boolean;
};

type AddressForm = Omit<Address, "id" | "isDefault">;
type FormErrors = Partial<Record<keyof AddressForm, string>>;

const REQUIRED_FIELDS: (keyof AddressForm)[] = [
  "label",
  "fullName",
  "line1",
  "city",
  "postcode",
  "country",
  "phone",
];

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    label: "Home",
    fullName: "Amara Okafor",
    line1: "14 Fernhill Terrace",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS8 1QT",
    country: "United Kingdom",
    phone: "+44 117 496 0182",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Office",
    fullName: "Amara Okafor",
    line1: "Unit 7, Harbour Works",
    line2: "",
    city: "Bristol",
    postcode: "BS1 4DJ",
    country: "United Kingdom",
    phone: "+44 117 496 2210",
    isDefault: false,
  },
  {
    id: "addr-3",
    label: "Parents",
    fullName: "Chidi Okafor",
    line1: "88 Mill Lane",
    line2: "",
    city: "Reading",
    postcode: "RG1 7PB",
    country: "United Kingdom",
    phone: "+44 118 555 0147",
    isDefault: false,
  },
];

const EMPTY_FORM: AddressForm = {
  label: "",
  fullName: "",
  line1: "",
  line2: "",
  city: "",
  postcode: "",
  country: "United Kingdom",
  phone: "",
};

const FIELD_LABELS: Record<keyof AddressForm, string> = {
  label: "Address label",
  fullName: "Full name",
  line1: "Address line 1",
  line2: "Address line 2",
  city: "City",
  postcode: "Postcode",
  country: "Country",
  phone: "Phone number",
};

function validate(form: AddressForm): FormErrors {
  const errors: FormErrors = {};
  for (const key of REQUIRED_FIELDS) {
    if (!form[key].trim()) {
      errors[key] = `${FIELD_LABELS[key]} is required.`;
    }
  }
  return errors;
}

type FormFieldProps = {
  name: keyof AddressForm;
  form: AddressForm;
  errors: FormErrors;
  onChange: (name: keyof AddressForm, value: string) => void;
};

function FormField({ name, form, errors, onChange }: FormFieldProps) {
  const id = `address-${name}`;
  const error = errors[name];
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>
        {FIELD_LABELS[name]}
        {!REQUIRED_FIELDS.includes(name) && (
          <span className="text-muted-foreground font-normal"> (optional)</span>
        )}
      </Label>
      <Input
        id={id}
        value={form[name]}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(name, e.target.value)}
      />
      {error && (
        <p id={`${id}-error`} className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  );
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [pendingRemove, setPendingRemove] = useState<Address | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setDialogOpen(true);
  };

  const openEdit = (address: Address) => {
    const { id, isDefault, ...rest } = address;
    setEditingId(id);
    setForm(rest);
    setFormErrors({});
    setDialogOpen(true);
  };

  const handleFieldChange = (name: keyof AddressForm, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const trimmed: AddressForm = {
      label: form.label.trim(),
      fullName: form.fullName.trim(),
      line1: form.line1.trim(),
      line2: form.line2.trim(),
      city: form.city.trim(),
      postcode: form.postcode.trim().toUpperCase(),
      country: form.country.trim(),
      phone: form.phone.trim(),
    };

    if (editingId) {
      setAddresses((prev) =>
        prev.map((a) => (a.id === editingId ? { ...a, ...trimmed } : a)),
      );
      toast.success("Address updated.");
    } else {
      const newAddress: Address = {
        id: `addr-${Date.now()}`,
        ...trimmed,
        isDefault: addresses.length === 0,
      };
      setAddresses((prev) => [...prev, newAddress]);
      toast.success("Address added.");
    }

    setDialogOpen(false);
  };

  const setDefault = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    toast.success("Default address updated.");
  };

  const confirmRemove = () => {
    if (!pendingRemove) return;
    const removed = pendingRemove;

    setAddresses((prev) => {
      const remaining = prev.filter((a) => a.id !== removed.id);
      if (removed.isDefault && remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });

    setPendingRemove(null);
    toast.success(`"${removed.label}" address removed.`);
  };

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Saved addresses</h1>
          <p className="text-muted-foreground text-sm">
            Manage the delivery addresses used at checkout.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="size-4" />
          Add address
        </Button>
      </header>

      {addresses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <MapPin className="text-muted-foreground size-10" />
            <p className="font-medium">No saved addresses yet</p>
            <p className="text-muted-foreground text-sm">
              Add an address to speed up your next checkout.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id}>
              <Card className="h-full">
                <CardHeader className="flex flex-row items-start justify-between gap-2">
                  <div className="space-y-1">
                    <CardTitle className="text-base">{address.label}</CardTitle>
                    <CardDescription>{address.fullName}</CardDescription>
                  </div>
                  {address.isDefault && (
                    <Badge variant="secondary" className="gap-1">
                      <Star className="size-3" />
                      Default
                    </Badge>
                  )}
                </CardHeader>

                <CardContent className="text-sm leading-relaxed">
                  <address className="not-italic">
                    <p>{address.line1}</p>
                    {address.line2 && <p>{address.line2}</p>}
                    <p>{address.city}</p>
                    <p>{address.postcode}</p>
                    <p>{address.country}</p>
                  </address>
                  <p className="text-muted-foreground mt-2">{address.phone}</p>
                </CardContent>

                <CardFooter className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(address)}
                  >
                    <Pencil className="size-4" />
                    Edit
                  </Button>
                  {!address.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDefault(address.id)}
                    >
                      <Star className="size-4" />
                      Set as default
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setPendingRemove(address)}
                  >
                    <Trash2 className="size-4" />
                    Remove
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit address" : "Add address"}</DialogTitle>
            <DialogDescription>
              Fields marked as required must be completed before saving.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} noValidate className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField name="label" form={form} errors={formErrors} onChange={handleFieldChange} />
              <FormField name="fullName" form={form} errors={formErrors} onChange={handleFieldChange} />
            </div>
            <FormField name="line1" form={form} errors={formErrors} onChange={handleFieldChange} />
            <FormField name="line2" form={form} errors={formErrors} onChange={handleFieldChange} />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField name="city" form={form} errors={formErrors} onChange={handleFieldChange} />
              <FormField name="postcode" form={form} errors={formErrors} onChange={handleFieldChange} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField name="country" form={form} errors={formErrors} onChange={handleFieldChange} />
              <FormField name="phone" form={form} errors={formErrors} onChange={handleFieldChange} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save address</Button>
            </DialogFooter>
          </form>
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
            <AlertDialogTitle>Remove this address?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingRemove
                ? `"${pendingRemove.label}" will be removed from your saved addresses.${
                    pendingRemove.isDefault
                      ? " Another saved address will become your default."
                      : ""
                  }`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemove}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
