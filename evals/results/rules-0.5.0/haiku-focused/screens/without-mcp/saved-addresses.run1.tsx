import { useState, type ChangeEvent, type FormEvent } from "react"
import { Home, Briefcase, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react"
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Address = {
  id: string
  label: string
  fullName: string
  line1: string
  line2: string
  city: string
  region: string
  postalCode: string
  country: string
  phone: string
  isDefault: boolean
}

type AddressDraft = Omit<Address, "id">

const EMPTY_DRAFT: AddressDraft = {
  label: "Home",
  fullName: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "",
  phone: "",
  isDefault: false,
}

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    label: "Home",
    fullName: "Amara Okafor",
    line1: "14 Fernhill Road",
    line2: "Flat 3B",
    city: "Bristol",
    region: "England",
    postalCode: "BS8 1AQ",
    country: "United Kingdom",
    phone: "+44 117 496 0021",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Work",
    fullName: "Amara Okafor",
    line1: "Unit 8, Harbour Works",
    line2: "",
    city: "Bristol",
    region: "England",
    postalCode: "BS1 4DJ",
    country: "United Kingdom",
    phone: "+44 117 496 0088",
    isDefault: false,
  },
  {
    id: "addr-3",
    label: "Parents",
    fullName: "Chidi Okafor",
    line1: "7 Mill Lane",
    line2: "",
    city: "Reading",
    region: "Berkshire",
    postalCode: "RG1 2LE",
    country: "United Kingdom",
    phone: "+44 118 555 0142",
    isDefault: false,
  },
]

const LABEL_ICONS: Record<string, typeof Home> = {
  Home,
  Work: Briefcase,
}

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES)

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<AddressDraft>(EMPTY_DRAFT)

  const [pendingRemove, setPendingRemove] = useState<Address | null>(null)

  const sortedAddresses = [...addresses].sort(
    (a, b) => Number(b.isDefault) - Number(a.isDefault)
  )

  const openCreate = () => {
    setEditingId(null)
    setDraft({ ...EMPTY_DRAFT, isDefault: addresses.length === 0 })
    setFormOpen(true)
  }

  const openEdit = (address: Address) => {
    const { id, ...rest } = address
    setEditingId(id)
    setDraft(rest)
    setFormOpen(true)
  }

  const updateField =
    (key: keyof AddressDraft) => (event: ChangeEvent<HTMLInputElement>) =>
      setDraft((current) => ({ ...current, [key]: event.target.value }))

  const saveAddress = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const required: (keyof AddressDraft)[] = [
      "fullName",
      "line1",
      "city",
      "postalCode",
      "country",
      "phone",
    ]
    const missing = required.some((key) => !String(draft[key]).trim())
    if (missing) {
      toast.error("Please complete all required fields.")
      return
    }

    const isDefault = draft.isDefault || addresses.length === 0
    const cleaned = { ...draft, isDefault }

    if (editingId) {
      setAddresses((current) =>
        current.map((address) => {
          if (address.id === editingId) return { ...address, ...cleaned }
          return isDefault ? { ...address, isDefault: false } : address
        })
      )
      toast.success("Address updated.")
    } else {
      const newAddress: Address = { id: `addr-${Date.now()}`, ...cleaned }
      setAddresses((current) => [
        newAddress,
        ...current.map((address) =>
          isDefault ? { ...address, isDefault: false } : address
        ),
      ])
      toast.success("Address added.")
    }

    setFormOpen(false)
  }

  const setDefault = (id: string) => {
    setAddresses((current) =>
      current.map((address) => ({ ...address, isDefault: address.id === id }))
    )
    toast.success("Default address updated.")
  }

  const confirmRemove = () => {
    if (!pendingRemove) return
    const removed = pendingRemove

    setAddresses((current) => {
      const remaining = current.filter((address) => address.id !== removed.id)
      if (removed.isDefault && remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        return remaining.map((address, index) => ({
          ...address,
          isDefault: index === 0,
        }))
      }
      return remaining
    })

    setPendingRemove(null)
    toast.success(`"${removed.label}" address removed.`)
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Saved addresses
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage where your Fernhill Market orders are delivered.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add address
        </Button>
      </header>

      {sortedAddresses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <MapPin className="size-8 text-muted-foreground" />
            <p className="font-medium text-foreground">No saved addresses yet</p>
            <p className="text-sm text-muted-foreground">
              Add an address to speed up checkout.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {sortedAddresses.map((address) => {
            const LabelIcon = LABEL_ICONS[address.label] ?? MapPin
            return (
              <li key={address.id}>
                <Card className="h-full">
                  <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
                    <div className="flex items-center gap-2">
                      <LabelIcon className="size-4 text-muted-foreground" />
                      <CardTitle className="text-base">{address.label}</CardTitle>
                    </div>
                    {address.isDefault && (
                      <Badge variant="secondary" className="gap-1">
                        <Star className="size-3" />
                        Default
                      </Badge>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-1 text-sm">
                    <p className="font-medium text-foreground">{address.fullName}</p>
                    <p className="text-muted-foreground">{address.line1}</p>
                    {address.line2 && (
                      <p className="text-muted-foreground">{address.line2}</p>
                    )}
                    <p className="text-muted-foreground">
                      {address.city}
                      {address.region ? `, ${address.region}` : ""} {address.postalCode}
                    </p>
                    <p className="text-muted-foreground">{address.country}</p>
                    <p className="pt-2 text-muted-foreground">{address.phone}</p>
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
            )
          })}
        </ul>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit address" : "Add address"}</DialogTitle>
            <DialogDescription>
              Required fields are marked with an asterisk.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={saveAddress} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="address-label">Label</Label>
                <Input
                  id="address-label"
                  value={draft.label}
                  onChange={updateField("label")}
                  placeholder="Home, Work…"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address-name">Full name *</Label>
                <Input
                  id="address-name"
                  autoComplete="name"
                  value={draft.fullName}
                  onChange={updateField("fullName")}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address-line1">Address line 1 *</Label>
              <Input
                id="address-line1"
                autoComplete="address-line1"
                value={draft.line1}
                onChange={updateField("line1")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address-line2">Address line 2</Label>
              <Input
                id="address-line2"
                autoComplete="address-line2"
                value={draft.line2}
                onChange={updateField("line2")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="address-city">City *</Label>
                <Input
                  id="address-city"
                  autoComplete="address-level2"
                  value={draft.city}
                  onChange={updateField("city")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address-region">County / region</Label>
                <Input
                  id="address-region"
                  autoComplete="address-level1"
                  value={draft.region}
                  onChange={updateField("region")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address-postal">Postcode *</Label>
                <Input
                  id="address-postal"
                  autoComplete="postal-code"
                  value={draft.postalCode}
                  onChange={updateField("postalCode")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address-country">Country *</Label>
                <Input
                  id="address-country"
                  autoComplete="country-name"
                  value={draft.country}
                  onChange={updateField("country")}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address-phone">Phone *</Label>
              <Input
                id="address-phone"
                type="tel"
                autoComplete="tel"
                value={draft.phone}
                onChange={updateField("phone")}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={draft.isDefault}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, isDefault: event.target.checked }))
                }
              />
              Use as my default delivery address
            </label>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingId ? "Save changes" : "Add address"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingRemove !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemove(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this address?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingRemove
                ? `"${pendingRemove.label}" (${pendingRemove.line1}, ${pendingRemove.city}) will be removed from your account.`
                : ""}
              {pendingRemove?.isDefault && addresses.length > 1
                ? " Another saved address will become your default."
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={confirmRemove}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
