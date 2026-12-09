import { useState, type FormEvent } from "react"
import { CircleCheck, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react"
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
  label: string
  name: string
  line1: string
  line2: string
  city: string
  postcode: string
  country: string
  phone: string
}

type Draft = Omit<Address, "id">

type FieldErrors = Partial<Record<keyof Draft, string>>

type SheetState = { mode: "add" } | { mode: "edit"; id: string } | null

const EMPTY_DRAFT: Draft = {
  label: "",
  name: "",
  line1: "",
  line2: "",
  city: "",
  postcode: "",
  country: "",
  phone: "",
}

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-home",
    label: "Home",
    name: "Eleanor Hart",
    line1: "14 Orchard Lane",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS6 7QT",
    country: "United Kingdom",
    phone: "+44 117 496 0182",
  },
  {
    id: "addr-office",
    label: "Office",
    name: "Eleanor Hart",
    line1: "2 Canal Wharf",
    line2: "Level 4",
    city: "Bristol",
    postcode: "BS1 5AH",
    country: "United Kingdom",
    phone: "+44 117 496 0200",
  },
  {
    id: "addr-parents",
    label: "Parents",
    name: "Margaret Hart",
    line1: "7 Mill Road",
    line2: "",
    city: "Cheltenham",
    postcode: "GL50 3PJ",
    country: "United Kingdom",
    phone: "",
  },
]

const INITIAL_DEFAULT_ID = "addr-home"

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES)
  const [defaultId, setDefaultId] = useState<string | null>(INITIAL_DEFAULT_ID)
  const [sheet, setSheet] = useState<SheetState>(null)
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [removeTarget, setRemoveTarget] = useState<Address | null>(null)

  const updateDraft = (key: keyof Draft) => (value: string) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const openAdd = () => {
    setDraft(EMPTY_DRAFT)
    setErrors({})
    setSheet({ mode: "add" })
  }

  const openEdit = (address: Address) => {
    const { id, ...rest } = address
    setDraft(rest)
    setErrors({})
    setSheet({ mode: "edit", id })
  }

  const saveDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const current = sheet
    if (!current) return

    const nextErrors: FieldErrors = {}
    if (!draft.name.trim()) nextErrors.name = "Enter the recipient's name."
    if (!draft.line1.trim()) nextErrors.line1 = "Enter the street address."
    if (!draft.city.trim()) nextErrors.city = "Enter the town or city."
    if (!draft.postcode.trim()) nextErrors.postcode = "Enter the postcode."

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    if (current.mode === "add") {
      const id = `addr-${Date.now()}`
      setAddresses((prev) => [...prev, { id, ...draft }])
      if (defaultId === null) setDefaultId(id)
      toast.success("Address added")
    } else {
      setAddresses((prev) =>
        prev.map((address) =>
          address.id === current.id ? { ...address, ...draft } : address
        )
      )
      toast.success("Address saved")
    }

    setSheet(null)
  }

  const makeDefault = (address: Address) => {
    setDefaultId(address.id)
    toast.success(`${address.label || "Address"} is now your default address`)
  }

  const confirmRemove = () => {
    if (!removeTarget) return
    const removed = removeTarget
    setAddresses((prev) => prev.filter((address) => address.id !== removed.id))
    setRemoveTarget(null)
    toast.success(`${removed.label || "Address"} removed`)
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-foreground">Saved addresses</h1>
          <p className="text-sm text-muted-foreground">
            Your default address is selected first at checkout.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus />
          Add address
        </Button>
      </header>

      {addresses.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="font-medium text-foreground">No saved addresses</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add an address to speed up checkout.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {addresses.map((address) => {
                const isDefault = address.id === defaultId
                const lines = [
                  address.name,
                  address.line1,
                  address.line2,
                  `${address.city} ${address.postcode}`.trim(),
                  address.country,
                  address.phone,
                ].filter((line) => line && line.trim() !== "")

                return (
                  <li
                    key={address.id}
                    className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
                        <h2 className="font-medium text-foreground">
                          {address.label || "Address"}
                        </h2>
                        {isDefault && (
                          <Badge variant="success">
                            <CircleCheck />
                            Default address
                          </Badge>
                        )}
                      </div>
                      <address className="not-italic space-y-0.5 text-sm text-muted-foreground">
                        {lines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </address>
                      {isDefault && (
                        <p className="text-sm text-muted-foreground">
                          Set another address as default to remove this one.
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 sm:shrink-0">
                      <Button variant="outline" onClick={() => openEdit(address)}>
                        <Pencil />
                        Edit
                      </Button>
                      {!isDefault && (
                        <Button variant="secondary" onClick={() => makeDefault(address)}>
                          <Star />
                          Set as default
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        onClick={() => setRemoveTarget(address)}
                        disabled={isDefault}
                      >
                        <Trash2 />
                        Remove
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      )}

      <Sheet
        open={sheet !== null}
        onOpenChange={(open) => {
          if (!open) setSheet(null)
        }}
      >
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>
              {sheet?.mode === "edit" ? "Edit address" : "Add address"}
            </SheetTitle>
            <SheetDescription>
              Fields marked as required must be filled in before you save.
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={saveDraft}
            noValidate
            className="flex flex-1 flex-col gap-4 overflow-y-auto px-4"
          >
            <Field
              id="address-label"
              label="Label"
              value={draft.label}
              onChange={updateDraft("label")}
              placeholder="Home, Office"
            />
            <Field
              id="address-name"
              label="Full name *"
              value={draft.name}
              onChange={updateDraft("name")}
              error={errors.name}
              autoComplete="name"
            />
            <Field
              id="address-line1"
              label="Address line 1 *"
              value={draft.line1}
              onChange={updateDraft("line1")}
              error={errors.line1}
              autoComplete="address-line1"
            />
            <Field
              id="address-line2"
              label="Address line 2"
              value={draft.line2}
              onChange={updateDraft("line2")}
              autoComplete="address-line2"
            />
            <Field
              id="address-city"
              label="Town or city *"
              value={draft.city}
              onChange={updateDraft("city")}
              error={errors.city}
              autoComplete="address-level2"
            />
            <Field
              id="address-postcode"
              label="Postcode *"
              value={draft.postcode}
              onChange={updateDraft("postcode")}
              error={errors.postcode}
              autoComplete="postal-code"
            />
            <Field
              id="address-country"
              label="Country"
              value={draft.country}
              onChange={updateDraft("country")}
              autoComplete="country-name"
            />
            <Field
              id="address-phone"
              label="Phone"
              value={draft.phone}
              onChange={updateDraft("phone")}
              autoComplete="tel"
              type="tel"
            />

            <SheetFooter className="mt-auto flex-row justify-end gap-2 px-0">
              <SheetClose asChild>
                <Button variant="outline" type="button">
                  Cancel
                </Button>
              </SheetClose>
              <Button type="submit">
                {sheet?.mode === "edit" ? "Save address" : "Add address"}
              </Button>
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
            <DialogTitle>Remove {removeTarget?.label || "this address"}?</DialogTitle>
            <DialogDescription>
              The address is deleted from your account. You can add it again later.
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

      <Toaster />
    </main>
  )
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  type = "text",
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  placeholder?: string
  autoComplete?: string
  type?: string
}) {
  const errorId = `${id}-error`
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
