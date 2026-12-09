import { useState, type ChangeEvent, type FormEvent } from "react"
import { MapPin, Pencil, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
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
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

type Address = {
  id: string
  label: string
  fullName: string
  line1: string
  line2: string
  city: string
  postcode: string
  country: string
  phone: string
  isDefault: boolean
}

type AddressErrors = Partial<Record<"label" | "fullName" | "line1" | "city" | "postcode", string>>

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    label: "Home",
    fullName: "Maya Chen",
    line1: "14 Fernhill Road",
    line2: "Flat 3",
    city: "Bristol",
    postcode: "BS6 5QT",
    country: "United Kingdom",
    phone: "+44 117 496 0182",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Office",
    fullName: "Maya Chen",
    line1: "22 Harbour Street",
    line2: "",
    city: "Bristol",
    postcode: "BS1 4DJ",
    country: "United Kingdom",
    phone: "",
    isDefault: false,
  },
  {
    id: "addr-3",
    label: "Parents",
    fullName: "Lin Chen",
    line1: "7 Willow Gardens",
    line2: "",
    city: "Reading",
    postcode: "RG1 2AB",
    country: "United Kingdom",
    phone: "+44 118 555 0140",
    isDefault: false,
  },
]

function formatLines(address: Address): string[] {
  const cityLine = [address.city, address.postcode].filter(Boolean).join(" ")
  return [address.line1, address.line2, cityLine, address.country].filter(Boolean)
}

function validate(draft: Address): AddressErrors {
  const errors: AddressErrors = {}
  if (!draft.label.trim()) errors.label = "Enter a name for this address."
  if (!draft.fullName.trim()) errors.fullName = "Enter the recipient's name."
  if (!draft.line1.trim()) errors.line1 = "Enter the street address."
  if (!draft.city.trim()) errors.city = "Enter the town or city."
  if (!draft.postcode.trim()) errors.postcode = "Enter the postcode."
  return errors
}

type AddressFormProps = {
  address: Address
  onSave: (address: Address) => void
}

function AddressForm({ address, onSave }: AddressFormProps) {
  const [draft, setDraft] = useState<Address>(address)
  const [errors, setErrors] = useState<AddressErrors>({})

  const update = (field: keyof Address) => (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setDraft((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSave(draft)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="address-label" className="text-sm font-medium">
          Address name
        </label>
        <Input
          id="address-label"
          value={draft.label}
          onChange={update("label")}
          aria-invalid={Boolean(errors.label)}
          aria-describedby={errors.label ? "address-label-error" : undefined}
        />
        {errors.label && (
          <p id="address-label-error" className="text-sm text-destructive">
            {errors.label}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="address-full-name" className="text-sm font-medium">
          Full name
        </label>
        <Input
          id="address-full-name"
          autoComplete="name"
          value={draft.fullName}
          onChange={update("fullName")}
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? "address-full-name-error" : undefined}
        />
        {errors.fullName && (
          <p id="address-full-name-error" className="text-sm text-destructive">
            {errors.fullName}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="address-line1" className="text-sm font-medium">
          Street address
        </label>
        <Input
          id="address-line1"
          autoComplete="address-line1"
          value={draft.line1}
          onChange={update("line1")}
          aria-invalid={Boolean(errors.line1)}
          aria-describedby={errors.line1 ? "address-line1-error" : undefined}
        />
        {errors.line1 && (
          <p id="address-line1-error" className="text-sm text-destructive">
            {errors.line1}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="address-line2" className="text-sm font-medium">
          Apartment, suite or floor (optional)
        </label>
        <Input
          id="address-line2"
          autoComplete="address-line2"
          value={draft.line2}
          onChange={update("line2")}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="address-city" className="text-sm font-medium">
            Town or city
          </label>
          <Input
            id="address-city"
            autoComplete="address-level2"
            value={draft.city}
            onChange={update("city")}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? "address-city-error" : undefined}
          />
          {errors.city && (
            <p id="address-city-error" className="text-sm text-destructive">
              {errors.city}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="address-postcode" className="text-sm font-medium">
            Postcode
          </label>
          <Input
            id="address-postcode"
            autoComplete="postal-code"
            value={draft.postcode}
            onChange={update("postcode")}
            aria-invalid={Boolean(errors.postcode)}
            aria-describedby={errors.postcode ? "address-postcode-error" : undefined}
          />
          {errors.postcode && (
            <p id="address-postcode-error" className="text-sm text-destructive">
              {errors.postcode}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="address-phone" className="text-sm font-medium">
          Phone (optional)
        </label>
        <Input
          id="address-phone"
          type="tel"
          autoComplete="tel"
          value={draft.phone}
          onChange={update("phone")}
        />
      </div>

      <SheetFooter className="mt-auto flex-row justify-end gap-2 px-0">
        <SheetClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </SheetClose>
        <Button type="submit">Save address</Button>
      </SheetFooter>
    </form>
  )
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const editingAddress = addresses.find((address) => address.id === editingId) ?? null
  const removingAddress = addresses.find((address) => address.id === removingId) ?? null

  const handleSave = (updated: Address) => {
    setAddresses((current) =>
      current.map((address) => (address.id === updated.id ? updated : address)),
    )
    setEditingId(null)
    toast.success(`${updated.label} address saved`)
  }

  const handleSetDefault = (id: string) => {
    const target = addresses.find((address) => address.id === id)
    setAddresses((current) =>
      current.map((address) => ({ ...address, isDefault: address.id === id })),
    )
    if (target) toast.success(`${target.label} is now your default address`)
  }

  const handleRemove = () => {
    if (!removingAddress) return
    const removedLabel = removingAddress.label
    setAddresses((current) => current.filter((address) => address.id !== removingAddress.id))
    setRemovingId(null)
    toast.success(`${removedLabel} address removed`)
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Saved addresses</h1>
        <p className="text-sm text-muted-foreground">
          Edit, set as default or remove the addresses used at checkout.
        </p>
      </header>

      {addresses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <MapPin className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium text-foreground">No saved addresses</p>
            <p className="text-sm text-muted-foreground">
              Addresses you use at checkout appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="flex flex-col gap-4">
          {addresses.map((address) => (
            <li key={address.id}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center gap-2">
                    {address.label}
                    {address.isDefault && <Badge variant="info">Default</Badge>}
                  </CardTitle>
                  <CardDescription>{address.fullName}</CardDescription>
                </CardHeader>
                <CardContent>
                  <address className="not-italic text-sm text-foreground">
                    {formatLines(address).map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                    {address.phone && (
                      <span className="block text-muted-foreground">{address.phone}</span>
                    )}
                  </address>
                </CardContent>
                <CardFooter className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setEditingId(address.id)}>
                    <Pencil data-icon="inline-start" />
                    Edit
                  </Button>
                  {!address.isDefault && (
                    <Button variant="ghost" onClick={() => handleSetDefault(address.id)}>
                      <Star data-icon="inline-start" />
                      Set as default
                    </Button>
                  )}
                  <Button variant="ghost" onClick={() => setRemovingId(address.id)}>
                    <Trash2 data-icon="inline-start" />
                    Remove
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Sheet open={editingAddress !== null} onOpenChange={(open) => !open && setEditingId(null)}>
        <SheetContent side="right" className="flex flex-col gap-6 overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit address</SheetTitle>
            <SheetDescription>Changes apply to future orders only.</SheetDescription>
          </SheetHeader>
          {editingAddress && (
            <AddressForm key={editingAddress.id} address={editingAddress} onSave={handleSave} />
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={removingAddress !== null} onOpenChange={(open) => !open && setRemovingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {removingAddress?.label} address?</DialogTitle>
            <DialogDescription>
              {removingAddress
                ? `${formatLines(removingAddress).join(", ")} will be removed from your account. Past orders are not affected.`
                : ""}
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
    </main>
  )
}
