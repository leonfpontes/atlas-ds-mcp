import { useState, type FormEvent } from "react"
import { CircleCheck, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

type Address = {
  id: string
  label: string
  recipient: string
  line1: string
  line2: string
  city: string
  postcode: string
  country: string
  phone: string
  isDefault: boolean
}

type AddressDraft = Omit<Address, "id" | "isDefault">

type FieldKey = keyof AddressDraft

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    label: "Home",
    recipient: "Amara Okafor",
    line1: "14 Fernhill Road",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS6 5RA",
    country: "United Kingdom",
    phone: "+44 117 496 0182",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Office",
    recipient: "Amara Okafor",
    line1: "Unit 7, Harbour Yard",
    line2: "",
    city: "Bristol",
    postcode: "BS1 4DJ",
    country: "United Kingdom",
    phone: "+44 117 496 0200",
    isDefault: false,
  },
  {
    id: "addr-3",
    label: "Parents",
    recipient: "Joseph Okafor",
    line1: "8 Millbrook Close",
    line2: "",
    city: "Reading",
    postcode: "RG1 3QT",
    country: "United Kingdom",
    phone: "",
    isDefault: false,
  },
]

const EMPTY_DRAFT: AddressDraft = {
  label: "",
  recipient: "",
  line1: "",
  line2: "",
  city: "",
  postcode: "",
  country: "",
  phone: "",
}

const FORM_FIELDS: {
  key: FieldKey
  label: string
  required: boolean
  autoComplete: string
}[] = [
  { key: "label", label: "Address name", required: true, autoComplete: "off" },
  { key: "recipient", label: "Full name", required: true, autoComplete: "name" },
  { key: "line1", label: "Address line 1", required: true, autoComplete: "address-line1" },
  { key: "line2", label: "Address line 2 (optional)", required: false, autoComplete: "address-line2" },
  { key: "city", label: "City", required: true, autoComplete: "address-level2" },
  { key: "postcode", label: "Postcode", required: true, autoComplete: "postal-code" },
  { key: "country", label: "Country", required: true, autoComplete: "country-name" },
  { key: "phone", label: "Phone (optional)", required: false, autoComplete: "tel" },
]

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES)

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<AddressDraft>(EMPTY_DRAFT)
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})

  const [removeTarget, setRemoveTarget] = useState<Address | null>(null)

  function openAdd() {
    setEditingId(null)
    setDraft(EMPTY_DRAFT)
    setErrors({})
    setSheetOpen(true)
  }

  function openEdit(address: Address) {
    setEditingId(address.id)
    setDraft({
      label: address.label,
      recipient: address.recipient,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      postcode: address.postcode,
      country: address.country,
      phone: address.phone,
    })
    setErrors({})
    setSheetOpen(true)
  }

  function updateDraft(key: FieldKey, value: string) {
    setDraft((current) => ({ ...current, [key]: value }))
    if (errors[key]) {
      setErrors((current) => ({ ...current, [key]: undefined }))
    }
  }

  function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: Partial<Record<FieldKey, string>> = {}
    for (const field of FORM_FIELDS) {
      if (field.required && draft[field.key].trim() === "") {
        nextErrors[field.key] = `${field.label} is required.`
      }
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const cleaned: AddressDraft = {
      label: draft.label.trim(),
      recipient: draft.recipient.trim(),
      line1: draft.line1.trim(),
      line2: draft.line2.trim(),
      city: draft.city.trim(),
      postcode: draft.postcode.trim(),
      country: draft.country.trim(),
      phone: draft.phone.trim(),
    }

    if (editingId) {
      setAddresses((current) =>
        current.map((address) =>
          address.id === editingId ? { ...address, ...cleaned } : address,
        ),
      )
      toast.success("Address saved")
    } else {
      const newAddress: Address = {
        id: `addr-${Date.now()}`,
        ...cleaned,
        isDefault: addresses.length === 0,
      }
      setAddresses((current) => [...current, newAddress])
      toast.success("Address added")
    }

    setSheetOpen(false)
  }

  function setDefault(id: string) {
    setAddresses((current) =>
      current.map((address) => ({ ...address, isDefault: address.id === id })),
    )
    toast.success("Default address updated")
  }

  function confirmRemove() {
    if (!removeTarget) return
    const removed = removeTarget
    setAddresses((current) => current.filter((address) => address.id !== removed.id))
    setRemoveTarget(null)
    toast.success(`${removed.label} address removed`)
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Saved addresses</h1>
          <p className="text-sm text-muted-foreground">
            Your default address is used at checkout unless you choose another.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus />
          Add address
        </Button>
      </header>

      {addresses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-2">
            <p className="font-medium">No saved addresses yet</p>
            <p className="text-sm text-muted-foreground">
              Add an address to make checkout faster.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center gap-2">
                    <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
                    {address.label}
                  </CardTitle>
                  <CardDescription>{address.recipient}</CardDescription>
                  {address.isDefault ? (
                    <CardAction>
                      <Badge variant="success">
                        <CircleCheck />
                        Default
                      </Badge>
                    </CardAction>
                  ) : null}
                </CardHeader>

                <CardContent className="flex flex-col gap-1 text-sm">
                  <p>{address.line1}</p>
                  {address.line2 ? <p>{address.line2}</p> : null}
                  <p>
                    {address.city} {address.postcode}
                  </p>
                  <p>{address.country}</p>
                  {address.phone ? (
                    <p className="text-muted-foreground">{address.phone}</p>
                  ) : null}
                </CardContent>

                <CardFooter className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => openEdit(address)}>
                    <Pencil />
                    Edit {address.label} address
                  </Button>
                  {address.isDefault ? (
                    <p className="text-sm text-muted-foreground">
                      This is your default address.
                    </p>
                  ) : (
                    <Button variant="secondary" onClick={() => setDefault(address.id)}>
                      <Star />
                      Set as default
                    </Button>
                  )}
                  {address.isDefault ? (
                    <p className="w-full text-sm text-muted-foreground">
                      Set another address as default before you remove this one.
                    </p>
                  ) : (
                    <Button
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setRemoveTarget(address)}
                    >
                      <Trash2 />
                      Remove {address.label} address
                    </Button>
                  )}
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right">
          <form onSubmit={saveAddress} noValidate className="flex h-full flex-col">
            <SheetHeader>
              <SheetTitle>{editingId ? "Edit address" : "Add address"}</SheetTitle>
              <SheetDescription>
                Fields marked as required must be filled in before you save.
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
              {FORM_FIELDS.map((field) => {
                const errorId = `address-${field.key}-error`
                const error = errors[field.key]
                return (
                  <div key={field.key} className="flex flex-col gap-2">
                    <label htmlFor={`address-${field.key}`} className="text-sm font-medium">
                      {field.label}
                    </label>
                    <Input
                      id={`address-${field.key}`}
                      name={field.key}
                      autoComplete={field.autoComplete}
                      value={draft[field.key]}
                      onChange={(event) => updateDraft(field.key, event.target.value)}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                      aria-required={field.required}
                    />
                    {error ? (
                      <p id={errorId} className="text-sm text-destructive">
                        {error}
                      </p>
                    ) : null}
                  </div>
                )
              })}
            </div>

            <SheetFooter>
              <Button type="submit">Save address</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <Dialog
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {removeTarget?.label} address?</DialogTitle>
            <DialogDescription>
              {removeTarget?.line1}, {removeTarget?.city} {removeTarget?.postcode} will be deleted
              from your account. This can't be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep address</Button>
            </DialogClose>
            <Button variant="destructive" onClick={confirmRemove}>
              Remove address
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
