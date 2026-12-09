import { useState } from "react"
import { toast } from "sonner"
import { Briefcase, Home, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Address = {
  id: string
  label: string
  recipient: string
  line1: string
  line2: string
  city: string
  region: string
  postalCode: string
  country: string
  phone: string
  isDefault: boolean
}

type AddressDraft = Omit<Address, "id" | "isDefault">

type DraftErrors = Partial<Record<keyof AddressDraft, string>>

const EMPTY_DRAFT: AddressDraft = {
  label: "",
  recipient: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "",
  phone: "",
}

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    label: "Home",
    recipient: "Maya Thornton",
    line1: "42 Birch Lane",
    line2: "Apartment 3B",
    city: "Portland",
    region: "OR",
    postalCode: "97209",
    country: "United States",
    phone: "+1 503 555 0142",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Work",
    recipient: "Maya Thornton",
    line1: "900 Harbor Street",
    line2: "Suite 210",
    city: "Portland",
    region: "OR",
    postalCode: "97201",
    country: "United States",
    phone: "+1 503 555 0199",
    isDefault: false,
  },
  {
    id: "addr-3",
    label: "Parents",
    recipient: "Daniel Thornton",
    line1: "17 Willow Court",
    line2: "",
    city: "Salem",
    region: "OR",
    postalCode: "97301",
    country: "United States",
    phone: "+1 503 555 0118",
    isDefault: false,
  },
]

function validate(draft: AddressDraft): DraftErrors {
  const errors: DraftErrors = {}
  if (!draft.label.trim()) errors.label = "Give this address a label."
  if (!draft.recipient.trim()) errors.recipient = "Recipient name is required."
  if (!draft.line1.trim()) errors.line1 = "Street address is required."
  if (!draft.city.trim()) errors.city = "City is required."
  if (!draft.postalCode.trim()) errors.postalCode = "Postal code is required."
  if (!draft.country.trim()) errors.country = "Country is required."
  if (!draft.phone.trim()) errors.phone = "Phone number is required."
  return errors
}

function labelIcon(label: string) {
  const key = label.toLowerCase()
  if (key.includes("work")) return Briefcase
  if (key.includes("home")) return Home
  return MapPin
}

type FieldProps = {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
  autoComplete?: string
  className?: string
}

function Field({ id, label, value, error, onChange, autoComplete, className }: FieldProps) {
  const errorId = `${id}-error`
  return (
    <div className={`grid gap-2 ${className ?? ""}`}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES)
  const [editing, setEditing] = useState<{ id: string | null; draft: AddressDraft } | null>(null)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [pendingDelete, setPendingDelete] = useState<Address | null>(null)

  const isNew = editing?.id === null

  function openNew() {
    setErrors({})
    setEditing({ id: null, draft: { ...EMPTY_DRAFT } })
  }

  function openEdit(address: Address) {
    const { id, isDefault: _isDefault, ...draft } = address
    setErrors({})
    setEditing({ id, draft })
  }

  function closeForm() {
    setEditing(null)
    setErrors({})
  }

  function updateDraft<K extends keyof AddressDraft>(key: K, value: AddressDraft[K]) {
    setEditing((current) => (current ? { ...current, draft: { ...current.draft, [key]: value } } : current))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return

    const nextErrors = validate(editing.draft)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    if (editing.id) {
      const id = editing.id
      setAddresses((current) =>
        current.map((address) => (address.id === id ? { ...address, ...editing.draft } : address)),
      )
      toast.success("Address updated")
    } else {
      const created: Address = {
        id: crypto.randomUUID(),
        ...editing.draft,
        isDefault: addresses.length === 0,
      }
      setAddresses((current) => [...current, created])
      toast.success("Address added")
    }

    closeForm()
  }

  function setDefault(id: string) {
    setAddresses((current) => current.map((address) => ({ ...address, isDefault: address.id === id })))
    toast.success("Default address updated")
  }

  function confirmDelete() {
    if (!pendingDelete) return
    const removed = pendingDelete
    setAddresses((current) => current.filter((address) => address.id !== removed.id))
    setPendingDelete(null)
    toast.success(`Removed "${removed.label}" address`)
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Saved addresses</h1>
          <p className="text-sm text-muted-foreground">
            Manage where your Fernhill Market orders are delivered.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus aria-hidden="true" className="size-4" />
          Add address
        </Button>
      </header>

      {addresses.length === 0 ? (
        <Card className="items-center py-12 text-center">
          <CardContent className="flex flex-col items-center gap-3">
            <MapPin aria-hidden="true" className="size-8 text-muted-foreground" />
            <p className="font-medium">No saved addresses yet</p>
            <p className="text-sm text-muted-foreground">Add an address to speed up checkout.</p>
            <Button variant="outline" onClick={openNew}>
              <Plus aria-hidden="true" className="size-4" />
              Add your first address
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => {
            const Icon = labelIcon(address.label)
            return (
              <li key={address.id}>
                <Card className="h-full justify-between">
                  <CardHeader className="flex flex-row items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
                      <CardTitle className="text-base">{address.label}</CardTitle>
                    </div>
                    {address.isDefault ? (
                      <Badge>
                        <Star aria-hidden="true" className="size-3" />
                        Default
                      </Badge>
                    ) : null}
                  </CardHeader>

                  <CardContent className="space-y-1 text-sm">
                    <p className="font-medium">{address.recipient}</p>
                    <p>{address.line1}</p>
                    {address.line2 ? <p>{address.line2}</p> : null}
                    <p>
                      {address.city}, {address.region} {address.postalCode}
                    </p>
                    <p>{address.country}</p>
                    <p className="pt-2 text-muted-foreground">{address.phone}</p>
                  </CardContent>

                  <CardFooter className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEdit(address)}>
                      <Pencil aria-hidden="true" className="size-4" />
                      Edit
                    </Button>
                    {!address.isDefault ? (
                      <Button variant="outline" size="sm" onClick={() => setDefault(address.id)}>
                        <Star aria-hidden="true" className="size-4" />
                        Set as default
                      </Button>
                    ) : null}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      disabled={address.isDefault}
                      title={
                        address.isDefault
                          ? "Choose another default address before removing this one."
                          : undefined
                      }
                      onClick={() => setPendingDelete(address)}
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      Remove
                    </Button>
                  </CardFooter>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && closeForm()}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleSave} noValidate className="space-y-6">
            <DialogHeader>
              <DialogTitle>{isNew ? "Add address" : "Edit address"}</DialogTitle>
              <DialogDescription>
                Addresses are used for delivery and can be changed at any time.
              </DialogDescription>
            </DialogHeader>

            {editing ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="address-label"
                  label="Label"
                  value={editing.draft.label}
                  error={errors.label}
                  onChange={(value) => updateDraft("label", value)}
                  className="sm:col-span-2"
                />
                <Field
                  id="address-recipient"
                  label="Recipient"
                  value={editing.draft.recipient}
                  error={errors.recipient}
                  autoComplete="name"
                  onChange={(value) => updateDraft("recipient", value)}
                  className="sm:col-span-2"
                />
                <Field
                  id="address-line1"
                  label="Street address"
                  value={editing.draft.line1}
                  error={errors.line1}
                  autoComplete="address-line1"
                  onChange={(value) => updateDraft("line1", value)}
                  className="sm:col-span-2"
                />
                <Field
                  id="address-line2"
                  label="Apartment, suite, etc. (optional)"
                  value={editing.draft.line2}
                  autoComplete="address-line2"
                  onChange={(value) => updateDraft("line2", value)}
                  className="sm:col-span-2"
                />
                <Field
                  id="address-city"
                  label="City"
                  value={editing.draft.city}
                  error={errors.city}
                  autoComplete="address-level2"
                  onChange={(value) => updateDraft("city", value)}
                />
                <Field
                  id="address-region"
                  label="State / region"
                  value={editing.draft.region}
                  autoComplete="address-level1"
                  onChange={(value) => updateDraft("region", value)}
                />
                <Field
                  id="address-postal"
                  label="Postal code"
                  value={editing.draft.postalCode}
                  error={errors.postalCode}
                  autoComplete="postal-code"
                  onChange={(value) => updateDraft("postalCode", value)}
                />
                <Field
                  id="address-country"
                  label="Country"
                  value={editing.draft.country}
                  error={errors.country}
                  autoComplete="country-name"
                  onChange={(value) => updateDraft("country", value)}
                />
                <Field
                  id="address-phone"
                  label="Phone"
                  value={editing.draft.phone}
                  error={errors.phone}
                  autoComplete="tel"
                  onChange={(value) => updateDraft("phone", value)}
                  className="sm:col-span-2"
                />
              </div>
            ) : null}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeForm}>
                Cancel
              </Button>
              <Button type="submit">{isNew ? "Add address" : "Save changes"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this address?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `"${pendingDelete.label}" (${pendingDelete.line1}, ${pendingDelete.city}) will be removed from your account.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep address</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={confirmDelete}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
