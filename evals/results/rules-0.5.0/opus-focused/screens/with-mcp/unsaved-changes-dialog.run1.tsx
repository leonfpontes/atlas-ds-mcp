import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, CircleAlert, Save } from "lucide-react"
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"

type ProductForm = {
  name: string
  price: string
  stock: string
  description: string
}

type FieldKey = keyof ProductForm

const FIELD_LABELS: Record<FieldKey, string> = {
  name: "Product name",
  price: "Price per unit",
  stock: "Units in stock",
  description: "Description",
}

const SAVED_PRODUCT: ProductForm = {
  name: "Heirloom tomatoes, 1 lb",
  price: "4.50",
  stock: "36",
  description: "Mixed heirloom varieties from Ridgeway Farm, picked this week.",
}

const EDITED_PRODUCT: ProductForm = {
  name: "Heirloom tomatoes, 1 lb",
  price: "4.95",
  stock: "24",
  description:
    "Mixed heirloom varieties from Ridgeway Farm, picked this week. Best eaten within 5 days.",
}

const DESTINATIONS = {
  products: "Products",
  dashboard: "Dashboard",
} as const

type Destination = keyof typeof DESTINATIONS

function formatValue(key: FieldKey, value: string) {
  if (key === "price") return `$${value}`
  if (key === "stock") return `${value} units`
  return value
}

export default function ProductEditorLeaveGuard() {
  const [saved, setSaved] = useState<ProductForm>(SAVED_PRODUCT)
  const [form, setForm] = useState<ProductForm>(EDITED_PRODUCT)
  const [pendingDestination, setPendingDestination] = useState<Destination | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const changedFields = useMemo(
    () => (Object.keys(FIELD_LABELS) as FieldKey[]).filter((key) => form[key] !== saved[key]),
    [form, saved],
  )
  const isDirty = changedFields.length > 0
  const changeCount = changedFields.length
  const changeWord = changeCount === 1 ? "change" : "changes"

  useEffect(() => {
    if (!isDirty) return
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener("beforeunload", handler)
    return () => window.removeEventListener("beforeunload", handler)
  }, [isDirty])

  function leaveTo(destination: Destination) {
    toast(`Opened ${DESTINATIONS[destination]}`)
  }

  function requestLeave(destination: Destination) {
    if (isDirty) {
      setPendingDestination(destination)
      return
    }
    leaveTo(destination)
  }

  function updateField(key: FieldKey, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function saveProduct() {
    setSaved(form)
    toast.success("Product saved")
  }

  function discardAndLeave() {
    const destination = pendingDestination
    setForm(saved)
    setPendingDestination(null)
    toast("Changes discarded")
    if (destination) leaveTo(destination)
  }

  function saveAndLeave() {
    const destination = pendingDestination
    setIsSaving(true)
    window.setTimeout(() => {
      setSaved(form)
      setIsSaving(false)
      setPendingDestination(null)
      toast.success("Product saved")
      if (destination) leaveTo(destination)
    }, 600)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster />
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/dashboard"
                onClick={(event) => {
                  event.preventDefault()
                  requestLeave("dashboard")
                }}
              >
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/products"
                onClick={(event) => {
                  event.preventDefault()
                  requestLeave("products")
                }}
              >
                Products
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{saved.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold">Edit product</h1>
            {isDirty ? (
              <Badge variant="warning" className="w-fit">
                <CircleAlert aria-hidden="true" />
                {changeCount} unsaved {changeWord}
              </Badge>
            ) : (
              <p className="text-sm text-muted-foreground">All changes saved</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => requestLeave("products")}>
              <ArrowLeft aria-hidden="true" />
              Back to products
            </Button>
            <Button onClick={saveProduct} disabled={!isDirty}>
              <Save aria-hidden="true" />
              Save product
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Product details</CardTitle>
            <CardDescription>Shown to shoppers on the Fernhill Market storefront.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="product-name" className="text-sm font-medium">
                {FIELD_LABELS.name}
              </label>
              <Input
                id="product-name"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="product-price" className="text-sm font-medium">
                  {FIELD_LABELS.price} ($)
                </label>
                <Input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(event) => updateField("price", event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="product-stock" className="text-sm font-medium">
                  {FIELD_LABELS.stock}
                </label>
                <Input
                  id="product-stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(event) => updateField("stock", event.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="product-description" className="text-sm font-medium">
                {FIELD_LABELS.description}
              </label>
              <Textarea
                id="product-description"
                rows={4}
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </main>

      <Dialog
        open={pendingDestination !== null}
        onOpenChange={(open) => {
          if (!open && !isSaving) setPendingDestination(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave without saving?</DialogTitle>
            <DialogDescription>
              You have {changeCount} unsaved {changeWord} to {saved.name}. If you leave now,{" "}
              {changeCount === 1 ? "it" : "they"} will be lost.
            </DialogDescription>
          </DialogHeader>

          <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
            {changedFields.map((key) => (
              <li key={key} className="flex flex-col gap-1 px-4 py-3 text-sm">
                <span className="font-medium">{FIELD_LABELS[key]}</span>
                <span className="text-muted-foreground">
                  <span className="line-through">{formatValue(key, saved[key])}</span>
                  <span aria-hidden="true"> → </span>
                  <span className="sr-only"> changed to </span>
                  <span className="text-foreground">{formatValue(key, form[key])}</span>
                </span>
              </li>
            ))}
          </ul>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={isSaving}>
                Keep editing
              </Button>
            </DialogClose>
            <Button variant="destructive" onClick={discardAndLeave} disabled={isSaving}>
              Discard {changeWord}
            </Button>
            <Button onClick={saveAndLeave} disabled={isSaving}>
              {isSaving ? "Saving…" : "Save and leave"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
