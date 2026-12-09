import { useId, useState, type FormEvent } from "react"
import { CircleCheck, Pencil, Plus, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Toaster } from "@/components/ui/sonner"

type Address = {
  id: string
  fullName: string
  line1: string
  line2: string
  city: string
  postcode: string
  phone: string
  isDefault: boolean
}

type AddressValues = Omit<Address, "id" | "isDefault">

type FormErrors = Partial<Record<keyof AddressValues, string>>

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    fullName: "Maya Chen",
    line1: "42 Birch Lane",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS1 4DJ",
    phone: "+44 117 496 0120",
    isDefault: true,
  },
  {
    id: "addr-2",
    fullName: "Maya Chen",
    line1: "18 Mill Road",
    line2: "",
    city: "Bath",
    postcode: "BA1 2AB",
    phone: "+44 1225 555 019",
    isDefault: false,
  },
  {
    id: "addr-3",
    fullName: "Maya Chen",
    line1: "7 Harbour Court",
    line2: "Unit 2B",
    city: "Cardiff",
    postcode: "CF10 1BH",
    phone: "",
    isDefault: false,
  },
]

const FORM_ID = "address-form"

const FIELDS: {
  key: keyof AddressValues
  label: string
  required: boolean
  autoComplete: string
  type?: string
}[] = [
  { key: "fullName", label: "Full name", required: true, autoComplete: "name" },
  { key: "line1", label: "Address line 1", required: true, autoComplete: "address-line1" },
  { key: "line2", label: "Address line 2 (optional)", required: false, autoComplete: "address-line2" },
  { key: "city", label: "City", required: true, autoComplete: "address-level2" },
  { key: "postcode", label: "Postcode", required: true, autoComplete: "postal-code" },
  { key: "phone", label: "Phone (optional)", required: false, autoComplete: "tel", type: "tel" },
]

function AddressForm({
  initial,
  onSave,
}: {
  initial?: Address
  onSave: (values: AddressValues) => void
}) {
  const uid = useId()
  const [values, setValues] = useState<AddressValues>({
    fullName: initial?.fullName ?? "",
    line1: initial?.line1 ?? "",
    line2: initial?.line2 ?? "",
    city: initial?.city ?? "",
    postcode: initial?.postcode ?? "",
    phone: initial?.phone ?? "",
  })
  const [errors, setErrors] = useState<FormErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next: FormErrors = {}
    for (const field of FIELDS) {
      if (field.required && !values[field.key].trim()) {
        next[field.key] = `Enter your ${field.label.toLowerCase()}.`
      }
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return

    onSave({
      fullName: values.fullName.trim(),
      line1: values.line1.trim(),
      line2: values.line2.trim(),
      city: values.city.trim(),
      postcode: values.postcode.trim(),
      phone: values.phone.trim(),
    })
  }

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {FIELDS.map((field) => {
        const inputId = `${uid}-${field.key}`
        const errorId = `${inputId}-error`
        const error = errors[field.key]
        return (
          <div key={field.key} className="flex flex-col gap-2">
            <label htmlFor={inputId} className="text-sm font-medium text-foreground">
              {field.label}
            </label>
            <Input
              id={inputId}
              name={field.key}
              type={field.type ?? "text"}
              autoComplete={field.autoComplete}
              value={values[field.key]}
              onChange={(event) => setValues((prev) => ({ ...prev, [field.key]: event.target.value }))}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
            />
            {error && (
              <p id={errorId} className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
        )
      })}
    </form>
  )
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES)
  const [editing, setEditing] = useState<Address | "new" | null>(null)
  const [removing, setRemoving] = useState<Address | null>(null)

  function saveAddress(values: AddressValues) {
    if (editing === "new") {
      setAddresses((prev) => [
        ...prev,
        { ...values, id: `addr-${Date.now()}`, isDefault: prev.length === 0 },
      ])
      toast.success("Address added")
    } else if (editing) {
      const id = editing.id
      setAddresses((prev) => prev.map((a) => (a.id === id ? { ...a, ...values } : a)))
      toast.success("Address saved")
    }
    setEditing(null)
  }

  function setDefault(id: string) {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })))
    toast.success("Default address updated")
  }

  function removeAddress() {
    if (!removing) return
    const id = removing.id
    setAddresses((prev) => prev.filter((a) => a.id !== id))
    setRemoving(null)
    toast.success("Address removed")
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background px-4 py-8 text-foreground">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Saved addresses</h1>
          <p className="text-sm text-muted-foreground">
            Choose where your orders are delivered by default.
          </p>
        </div>
        <Button onClick={() => setEditing("new")}>
          <Plus />
          Add address
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {addresses.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">You have no saved addresses yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {addresses.map((address) => {
                const cityLine = [address.city, address.postcode].filter(Boolean).join(" ")
                const streetLine = [address.line1, address.line2].filter(Boolean).join(", ")
                return (
                  <li
                    key={address.id}
                    className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-foreground">{address.fullName}</p>
                        {address.isDefault && (
                          <Badge variant="success">
                            <CircleCheck />
                            Default
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{streetLine}</p>
                      <p className="text-sm text-muted-foreground">{cityLine}</p>
                      {address.phone && (
                        <p className="text-sm text-muted-foreground">{address.phone}</p>
                      )}
                    </div>

                    <div className="flex flex-col items-start gap-2 sm:items-end">
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => setEditing(address)}>
                          <Pencil />
                          Edit
                          <span className="sr-only"> address for {streetLine}</span>
                        </Button>
                        {!address.isDefault && (
                          <Button variant="outline" onClick={() => setDefault(address.id)}>
                            <Star />
                            Set as default
                            <span className="sr-only"> for {streetLine}</span>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          disabled={address.isDefault}
                          aria-describedby={address.isDefault ? `${address.id}-remove-hint` : undefined}
                          onClick={() => setRemoving(address)}
                        >
                          <Trash2 />
                          Remove
                          <span className="sr-only"> address for {streetLine}</span>
                        </Button>
                      </div>
                      {address.isDefault && (
                        <p id={`${address.id}-remove-hint`} className="text-sm text-muted-foreground">
                          Set another address as default to remove this one.
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Sheet
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
      >
        <SheetContent side="right" className="flex flex-col gap-6">
          <SheetHeader>
            <SheetTitle>{editing === "new" ? "Add address" : "Edit address"}</SheetTitle>
            <SheetDescription>Check the details before you save.</SheetDescription>
          </SheetHeader>
          {editing !== null && (
            <div className="flex-1 overflow-y-auto px-4">
              <AddressForm
                key={editing === "new" ? "new" : editing.id}
                initial={editing === "new" ? undefined : editing}
                onSave={saveAddress}
              />
            </div>
          )}
          <SheetFooter>
            <SheetClose asChild>
              <Button variant="outline">Cancel</Button>
            </SheetClose>
            <Button type="submit" form={FORM_ID}>
              {editing === "new" ? "Add address" : "Save address"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove this address?</DialogTitle>
            <DialogDescription>
              It will no longer appear in your saved addresses. This can't be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep address</Button>
            </DialogClose>
            <Button variant="destructive" onClick={removeAddress}>
              Remove address
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  )
}
