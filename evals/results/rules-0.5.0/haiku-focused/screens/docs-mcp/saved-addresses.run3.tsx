import { useState, type ChangeEvent, type FormEvent } from "react"
import { Check, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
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
import { Toaster } from "@/components/ui/sonner"

type Address = {
  id: string
  label: string
  name: string
  line1: string
  line2: string
  city: string
  postcode: string
  country: string
  isDefault: boolean
}

type AddressFields = Omit<Address, "id" | "isDefault">

const EMPTY_ADDRESS: Address = {
  id: "",
  label: "",
  name: "",
  line1: "",
  line2: "",
  city: "",
  postcode: "",
  country: "United Kingdom",
  isDefault: false,
}

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-home",
    label: "Home",
    name: "Amara Okafor",
    line1: "14 Larch Close",
    line2: "Flat 2",
    city: "Bristol",
    postcode: "BS7 9QT",
    country: "United Kingdom",
    isDefault: true,
  },
  {
    id: "addr-work",
    label: "Work",
    name: "Amara Okafor",
    line1: "Unit 6, Canal Wharf",
    line2: "",
    city: "Bristol",
    postcode: "BS1 6XB",
    country: "United Kingdom",
    isDefault: false,
  },
  {
    id: "addr-parents",
    label: "Parents",
    name: "Grace Okafor",
    line1: "3 Orchard Way",
    line2: "",
    city: "Taunton",
    postcode: "TA1 4LP",
    country: "United Kingdom",
    isDefault: false,
  },
]

type AddressFormProps = {
  initial: Address
  onSave: (draft: Address) => void
  onCancel: () => void
}

function AddressForm({ initial, onSave, onCancel }: AddressFormProps) {
  const [draft, setDraft] = useState<Address>(initial)

  const update =
    (field: keyof AddressFields) => (event: ChangeEvent<HTMLInputElement>) =>
      setDraft((current) => ({ ...current, [field]: event.target.value }))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave(draft)
  }

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>{initial.id ? "Edit address" : "Add address"}</SheetTitle>
        <SheetDescription>
          Check the details before saving. The default address is set from the list.
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
        <div className="grid gap-2">
          <label htmlFor="address-label" className="text-sm font-medium">
            Address name
          </label>
          <Input
            id="address-label"
            placeholder="Home, Work, Parents"
            value={draft.label}
            onChange={update("label")}
            required
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="address-name" className="text-sm font-medium">
            Full name
          </label>
          <Input
            id="address-name"
            autoComplete="name"
            value={draft.name}
            onChange={update("name")}
            required
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="address-line1" className="text-sm font-medium">
            Address line 1
          </label>
          <Input
            id="address-line1"
            autoComplete="address-line1"
            value={draft.line1}
            onChange={update("line1")}
            required
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="address-line2" className="text-sm font-medium">
            Address line 2{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <Input
            id="address-line2"
            autoComplete="address-line2"
            value={draft.line2}
            onChange={update("line2")}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <label htmlFor="address-city" className="text-sm font-medium">
              City
            </label>
            <Input
              id="address-city"
              autoComplete="address-level2"
              value={draft.city}
              onChange={update("city")}
              required
            />
          </div>
          <div className="grid gap-2">
            <label htmlFor="address-postcode" className="text-sm font-medium">
              Postcode
            </label>
            <Input
              id="address-postcode"
              autoComplete="postal-code"
              value={draft.postcode}
              onChange={update("postcode")}
              required
            />
          </div>
        </div>

        <div className="grid gap-2">
          <label htmlFor="address-country" className="text-sm font-medium">
            Country
          </label>
          <Input
            id="address-country"
            autoComplete="country-name"
            value={draft.country}
            onChange={update("country")}
            required
          />
        </div>
      </div>

      <SheetFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save address</Button>
      </SheetFooter>
    </form>
  )
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES)
  // "new" opens the form empty, an Address opens it for editing, null keeps it closed.
  const [formTarget, setFormTarget] = useState<Address | "new" | null>(null)
  const [removeTarget, setRemoveTarget] = useState<Address | null>(null)

  const formInitial: Address =
    formTarget === "new" || formTarget === null ? EMPTY_ADDRESS : formTarget
  const formKey = formTarget === "new" ? "new" : formTarget?.id ?? "closed"

  const handleSave = (draft: Address) => {
    if (formTarget === "new") {
      const created: Address = {
        ...draft,
        id: `addr-${Date.now()}`,
        isDefault: addresses.length === 0,
      }
      setAddresses((current) => [...current, created])
      toast.success("Address added")
    } else {
      setAddresses((current) =>
        current.map((address) =>
          address.id === draft.id
            ? { ...draft, isDefault: address.isDefault }
            : address
        )
      )
      toast.success("Address saved")
    }
    setFormTarget(null)
  }

  const handleSetDefault = (id: string) => {
    setAddresses((current) =>
      current.map((address) => ({ ...address, isDefault: address.id === id }))
    )
    toast.success("Default address updated")
  }

  const handleRemove = () => {
    if (!removeTarget) return
    const removedLabel = removeTarget.label
    setAddresses((current) =>
      current.filter((address) => address.id !== removeTarget.id)
    )
    setRemoveTarget(null)
    toast.success(`${removedLabel} address removed`)
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-6 text-foreground">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Saved addresses</h1>
        <p className="text-sm text-muted-foreground">
          Addresses used for delivery at checkout. Your default address is selected first.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your addresses</CardTitle>
          <CardDescription>
            {addresses.length === 0
              ? "No saved addresses"
              : `${addresses.length} saved ${addresses.length === 1 ? "address" : "addresses"}`}
          </CardDescription>
          <CardAction>
            <Button onClick={() => setFormTarget("new")}>
              <Plus />
              Add address
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent>
          {addresses.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              You have no saved addresses yet. Add one to speed up checkout.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {addresses.map((address) => (
                <li
                  key={address.id}
                  className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex gap-3">
                    <MapPin
                      aria-hidden="true"
                      className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{address.label}</p>
                        {address.isDefault && (
                          <Badge variant="secondary">
                            <Check />
                            Default
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm">{address.name}</p>
                      <address className="text-sm not-italic text-muted-foreground">
                        {address.line1}
                        {address.line2 && (
                          <>
                            <br />
                            {address.line2}
                          </>
                        )}
                        <br />
                        {address.city} {address.postcode}
                        <br />
                        {address.country}
                      </address>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setFormTarget(address)}
                        aria-label={`Edit ${address.label} address`}
                      >
                        <Pencil />
                        Edit
                      </Button>
                      {!address.isDefault && (
                        <Button
                          variant="outline"
                          onClick={() => handleSetDefault(address.id)}
                          aria-label={`Set ${address.label} address as default`}
                        >
                          <Star />
                          Set as default
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        disabled={address.isDefault}
                        onClick={() => setRemoveTarget(address)}
                        aria-label={`Remove ${address.label} address`}
                      >
                        <Trash2 />
                        Remove
                      </Button>
                    </div>
                    {address.isDefault && (
                      <p className="text-xs text-muted-foreground">
                        Set another address as default before you remove this one.
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Sheet
        open={formTarget !== null}
        onOpenChange={(open) => {
          if (!open) setFormTarget(null)
        }}
      >
        <SheetContent side="right">
          {formTarget !== null && (
            <AddressForm
              key={formKey}
              initial={formInitial}
              onSave={handleSave}
              onCancel={() => setFormTarget(null)}
            />
          )}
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
            <DialogTitle>Remove {removeTarget?.label ?? ""} address?</DialogTitle>
            <DialogDescription>
              {removeTarget?.line1}, {removeTarget?.city} {removeTarget?.postcode} will be removed
              from your account. You can add it again later.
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
    </main>
  )
}
