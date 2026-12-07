import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { PackagePlus, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry"] as const
type Category = (typeof CATEGORIES)[number]

const MAX_NAME_LENGTH = 80
const MAX_DESCRIPTION_LENGTH = 200

type ProductForm = {
  name: string
  price: string
  category: Category
  stock: string
  description: string
}

type FormErrors = Partial<Record<keyof ProductForm, string>>

const EMPTY_FORM: ProductForm = {
  name: "",
  price: "",
  category: "Produce",
  stock: "",
  description: "",
}

function validate(form: ProductForm): FormErrors {
  const errors: FormErrors = {}

  const name = form.name.trim()
  if (!name) {
    errors.name = "Enter a product name."
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `Keep the name under ${MAX_NAME_LENGTH} characters.`
  }

  const price = Number(form.price)
  if (form.price.trim() === "" || Number.isNaN(price)) {
    errors.price = "Enter a price."
  } else if (price <= 0) {
    errors.price = "Price must be greater than zero."
  } else if (!/^\d+(\.\d{1,2})?$/.test(form.price.trim())) {
    errors.price = "Use up to two decimal places."
  }

  const stock = Number(form.stock)
  if (form.stock.trim() === "" || Number.isNaN(stock)) {
    errors.stock = "Enter a stock quantity."
  } else if (!Number.isInteger(stock) || stock < 0) {
    errors.stock = "Stock must be a whole number, 0 or more."
  }

  if (form.description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Keep the description under ${MAX_DESCRIPTION_LENGTH} characters.`
  }

  return errors
}

const selectClassName =
  "border-input bg-transparent dark:bg-input/30 h-9 w-full rounded-md border px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"

const errorTextClassName = "text-destructive text-xs"

export default function AddProductScreen() {
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  function updateField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.")
      return
    }

    setIsSaving(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 600))
      toast.success(`${form.name.trim()} added to ${form.category}.`)
      setForm(EMPTY_FORM)
      setErrors({})
    } catch {
      toast.error("Could not save the product. Try again.")
    } finally {
      setIsSaving(false)
    }
  }

  function handleCancel() {
    setForm(EMPTY_FORM)
    setErrors({})
    toast.info("Changes discarded.")
  }

  return (
    <div className="mx-auto w-full max-w-2xl p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-md">
              <PackagePlus className="size-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Add product</CardTitle>
              <CardDescription>
                Add a new item to the Fernhill Market catalogue.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="product-name">Product name</Label>
              <Input
                id="product-name"
                name="name"
                placeholder="e.g. Organic gala apples"
                value={form.name}
                maxLength={MAX_NAME_LENGTH + 20}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "product-name-error" : undefined}
                onChange={(e) => updateField("name", e.target.value)}
                disabled={isSaving}
              />
              {errors.name && (
                <p id="product-name-error" className={errorTextClassName}>
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="product-price">Price (USD)</Label>
                <Input
                  id="product-price"
                  name="price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={form.price}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={errors.price ? "product-price-error" : undefined}
                  onChange={(e) => updateField("price", e.target.value)}
                  disabled={isSaving}
                />
                {errors.price && (
                  <p id="product-price-error" className={errorTextClassName}>
                    {errors.price}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="product-stock">Stock quantity</Label>
                <Input
                  id="product-stock"
                  name="stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={form.stock}
                  aria-invalid={Boolean(errors.stock)}
                  aria-describedby={errors.stock ? "product-stock-error" : undefined}
                  onChange={(e) => updateField("stock", e.target.value)}
                  disabled={isSaving}
                />
                {errors.stock && (
                  <p id="product-stock-error" className={errorTextClassName}>
                    {errors.stock}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="product-category">Category</Label>
              <select
                id="product-category"
                name="category"
                className={selectClassName}
                value={form.category}
                onChange={(e) => updateField("category", e.target.value as Category)}
                disabled={isSaving}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="product-description">Description</Label>
                <span className="text-muted-foreground text-xs">
                  {form.description.length}/{MAX_DESCRIPTION_LENGTH}
                </span>
              </div>
              <Textarea
                id="product-description"
                name="description"
                placeholder="A short description shoppers will see on the product page."
                rows={4}
                value={form.description}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? "product-description-error" : undefined}
                onChange={(e) => updateField("description", e.target.value)}
                disabled={isSaving}
              />
              {errors.description && (
                <p id="product-description-error" className={errorTextClassName}>
                  {errors.description}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3 border-t pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
            >
              <X className="size-4" aria-hidden="true" />
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              <Save className="size-4" aria-hidden="true" />
              {isSaving ? "Saving..." : "Save product"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
