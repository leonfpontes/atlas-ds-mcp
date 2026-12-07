import { useState, type FormEvent } from "react"
import { CircleCheck, MapPin, Pencil, Plus, Star, Trash2, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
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
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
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
  isDefault: boolean
}

type AddressDraft = Omit<Address, "id">

type DraftErrors = Partial<Record<"name" | "line1" | "city" | "postcode" | "country", string>>

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    label: "Home",
    name: "Eleanor Hartley",
    line1: "14 Fernhill Road",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS6 5QD",
    country: "United Kingdom",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Work",
    name: "Eleanor Hartley",
    line1: "Unit 7, Canal Wharf",
    line2: "",
    city: "Bristol",
    postcode: "BS1 6XN",
    country: "United Kingdom",
    isDefault: false,
  },
  {
    id: "addr-3",
    label: "Parents",
    name: "Margaret Hartley",
    line1: "2 Orchard Close",
    line2: "",
    city: "Taunton",
    postcode: "TA1 4LP",
    country: "United Kingdom",
    isDefault: false,
  },
]

const EMPTY_DRAFT: AddressDraft = {
  label: "",
  name: "",
  line1: "",
  line2: "",
  city: "",
  postcode: "",
  country: "United Kingdom",
  isDefault: false,
}

function validate(draft: AddressDraft): DraftErrors {
  const errors: DraftErrors = {}
  if (!draft.name.trim()) errors.name = "Enter the name for this delivery."
  if (!draft.line1.trim()) errors.line1 = "Enter the street address."
  if (!draft.city.trim()) errors.city = "Enter the town or city."
  if (!draft.postcode.trim()) errors.postcode = "Enter the postcode."
  if (!draft.country.trim()) errors.country = "Enter the country."
  return errors
}

type FormFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  required?: boolean
  autoComplete?: string
  placeholder?: string
}

function FormField({
  id,
  label,
  value,
  onChange,
  error,
  required,
  autoComplete,
  placeholder,
}: FormFieldProps) {
  const errorId = `${id}-error`
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {!required && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}
      </label>
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<AddressDraft>(EMPTY_DRAFT)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [pendingRemove, setPendingRemove] = useState<Address | null>(null)

  const editingIsDefault =
    editingId !== null && addresses.find((address) => address.id === editingId)?.isDefault === true

  function updateDraft<K extends keyof AddressDraft>(key: K, value: AddressDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function openAdd() {
    setEditingId(null)
    setDraft({ ...EMPTY_DRAFT, isDefault: addresses.length === 0 })
    setErrors({})
    setFormOpen(true)
  }

  function openEdit(address: Address) {
    setEditingId(address.id)
    setDraft({
      label: address.label,
      name: address.name,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      postcode: address.postcode,
      country: address.country,
      isDefault: address.isDefault,
    })
    setErrors({})
    setFormOpen(true)
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const id = editingId ?? crypto.randomUUID()
    const saved: Address = {
      id,
      label: draft.label.trim(),
      name: draft.name.trim(),
      line1: draft.line1.trim(),
      line2: draft.line2.trim(),
      city: draft.city.trim(),
      postcode: draft.postcode.trim(),
      country: draft.country.trim(),
      isDefault: draft.isDefault,
    }

    setAddresses((current) => {
      const next =
        editingId !== null
          ? current.map((address) => (address.id === editingId ? saved : address))
          : [...current, saved]
      return saved.isDefault
        ? next.map((address) => ({ ...address, isDefault: address.id === id }))
        : next
    })

    toast.success(editingId !== null ? "Address saved" : "Address added")
    setFormOpen(false)
  }

  function setDefault(id: string) {
    setAddresses((current) =>
      current.map((address) => ({ ...address, isDefault: address.id === id })),
    )
    toast.success("Default address updated")
  }

  function confirmRemove() {
    if (!pendingRemove) return
    const removedId = pendingRemove.id
    setAddresses((current) => current.filter((address) => address.id !== removedId))
    setPendingRemove(null)
    toast.success("Address removed")
  }

  return (
    <>
      <main className="mx-auto grid w-full max-w-4xl gap-6 bg-background p-6 text-foreground">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Account</BreadcrumbLink>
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
              Your default address is used for delivery unless you choose another at checkout.
            </p>
          </div>
          <Button onClick={openAdd}>
            <Plus />
            Add address
          </Button>
        </header>

        {addresses.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No saved addresses</CardTitle>
              <CardDescription>
                Add an address to speed up checkout on your next order.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button onClick={openAdd}>
                <Plus />
                Add address
              </Button>
            </CardFooter>
          </Card>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {addresses.map((address) => (
              <li key={address.id}>
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
                      {address.label || "Address"}
                    </CardTitle>
                    {address.isDefault && (
                      <CardAction>
                        <Badge variant="success">
                          <CircleCheck aria-hidden="true" />
                          Default
                        </Badge>
                      </CardAction>
                    )}
                    <CardDescription>{address.name}</CardDescription>
                  </CardHeader>

                  <CardContent>
                    <address className="text-sm not-italic leading-6">
                      {address.line1}
                      <br />
                      {address.line2 && (
                        <>
                          {address.line2}
                          <br />
                        </>
                      )}
                      {address.city}
                      <br />
                      {address.postcode}
                      <br />
                      {address.country}
                    </address>
                  </CardContent>

                  <CardFooter className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEdit(address)}>
                      <Pencil />
                      Edit
                      <span className="sr-only">{address.label} address</span>
                    </Button>

                    {!address.isDefault && (
                      <Button variant="ghost" size="sm" onClick={() => setDefault(address.id)}>
                        <Star />
                        Set as default
                        <span className="sr-only">{address.label} address</span>
                      </Button>
                    )}

                    {address.isDefault ? (
                      <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
                        Set another address as default before removing this one.
                      </p>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setPendingRemove(address)}
                      >
                        <Trash2 />
                        Remove
                        <span className="sr-only">{address.label} address</span>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </main>

      <Sheet open={formOpen} onOpenChange={setFormOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{editingId !== null ? "Edit address" : "Add address"}</SheetTitle>
            <SheetDescription>
              Fields marked as required must be filled in before you save.
            </SheetDescription>
          </SheetHeader>

          <form id="address-form" onSubmit={handleSave} noValidate className="grid gap-5 px-4">
            <FormField
              id="address-label"
              label="Label"
              value={draft.label}
              onChange={(value) => updateDraft("label", value)}
              placeholder="Home, Work, Parents"
            />
            <FormField
              id="address-name"
              label="Full name"
              value={draft.name}
              onChange={(value) => updateDraft("name", value)}
              error={errors.name}
              required
              autoComplete="name"
            />
            <FormField
              id="address-line1"
              label="Address line 1"
              value={draft.line1}
              onChange={(value) => updateDraft("line1", value)}
              error={errors.line1}
              required
              autoComplete="address-line1"
            />
            <FormField
              id="address-line2"
              label="Address line 2"
              value={draft.line2}
              onChange={(value) => updateDraft("line2", value)}
              autoComplete="address-line2"
            />
            <FormField
              id="address-city"
              label="Town or city"
              value={draft.city}
              onChange={(value) => updateDraft("city", value)}
              error={errors.city}
              required
              autoComplete="address-level2"
            />
            <FormField
              id="address-postcode"
              label="Postcode"
              value={draft.postcode}
              onChange={(value) => updateDraft("postcode", value)}
              error={errors.postcode}
              required
              autoComplete="postal-code"
            />
            <FormField
              id="address-country"
              label="Country"
              value={draft.country}
              onChange={(value) => updateDraft("country", value)}
              error={errors.country}
              required
              autoComplete="country-name"
            />

            <div className="grid gap-2">
              <label className="flex min-h-10 items-center gap-3 text-sm">
                <Checkbox
                  checked={draft.isDefault}
                  disabled={editingIsDefault}
                  onCheckedChange={(checked) => updateDraft("isDefault", checked === true)}
                />
                Use as my default address
              </label>
              {editingIsDefault && (
                <p className="text-sm text-muted-foreground">
                  This is your default address. To change it, set another address as default
                  from the list.
                </p>
              )}
            </div>
          </form>

          <SheetFooter>
            <Button type="submit" form="address-form">
              Save address
            </Button>
            <SheetClose asChild>
              <Button variant="outline">Cancel</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog
        open={pendingRemove !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemove(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {pendingRemove?.label.toLowerCase() ?? "this"} address?</DialogTitle>
            <DialogDescription>
              {pendingRemove
                ? `${pendingRemove.line1}, ${pendingRemove.city} ${pendingRemove.postcode} will be removed from your account. You can add it again later.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingRemove(null)}>
              Keep address
            </Button>
            <Button variant="destructive" onClick={confirmRemove}>
              Remove address
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </>
  )
}
