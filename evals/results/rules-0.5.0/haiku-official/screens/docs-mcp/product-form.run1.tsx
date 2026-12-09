import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry"] as const

const DESCRIPTION_MAX = 240

type ProductForm = {
  name: string
  price: string
  category: string
  stock: string
  description: string
}

type ProductFormErrors = Partial<Record<keyof ProductForm, string>>

const EMPTY_FORM: ProductForm = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

function validate(form: ProductForm): ProductFormErrors {
  const errors: ProductFormErrors = {}

  if (form.name.trim() === "") {
    errors.name = "Enter a product name."
  }

  const price = Number(form.price)
  if (form.price.trim() === "") {
    errors.price = "Enter a price."
  } else if (!Number.isFinite(price) || price < 0) {
    errors.price = "Enter a price of 0 or more."
  }

  if (form.category === "") {
    errors.category = "Choose a category."
  }

  const stock = Number(form.stock)
  if (form.stock.trim() === "") {
    errors.stock = "Enter a stock quantity."
  } else if (!Number.isInteger(stock) || stock < 0) {
    errors.stock = "Enter a whole number, 0 or more."
  }

  if (form.description.length > DESCRIPTION_MAX) {
    errors.description = `Keep the description to ${DESCRIPTION_MAX} characters or fewer.`
  }

  return errors
}

export default function AddProductPage() {
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<ProductFormErrors>({})

  function updateField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the highlighted fields.")
      return
    }

    toast.success(`${form.name.trim()} added to ${form.category}.`)
    setForm(EMPTY_FORM)
    setErrors({})
  }

  function handleCancel() {
    setForm(EMPTY_FORM)
    setErrors({})
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Add product</h1>
        <p className="text-sm text-muted-foreground">Fernhill Market</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product details</CardTitle>
          <CardDescription>
            Fields marked as required must be filled in before the product can be saved.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="product-name" className="text-sm font-medium text-foreground">
                Product name
              </label>
              <Input
                id="product-name"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "product-name-error" : undefined}
                autoComplete="off"
              />
              {errors.name && (
                <p id="product-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="product-price" className="text-sm font-medium text-foreground">
                  Price (USD)
                </label>
                <Input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => updateField("price", event.target.value)}
                  aria-invalid={errors.price ? true : undefined}
                  aria-describedby={errors.price ? "product-price-error" : undefined}
                />
                {errors.price && (
                  <p id="product-price-error" className="text-sm text-destructive">
                    {errors.price}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="product-stock" className="text-sm font-medium text-foreground">
                  Stock quantity
                </label>
                <Input
                  id="product-stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(event) => updateField("stock", event.target.value)}
                  aria-invalid={errors.stock ? true : undefined}
                  aria-describedby={errors.stock ? "product-stock-error" : undefined}
                />
                {errors.stock && (
                  <p id="product-stock-error" className="text-sm text-destructive">
                    {errors.stock}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="product-category" className="text-sm font-medium text-foreground">
                Category
              </label>
              <Select
                value={form.category || undefined}
                onValueChange={(value) => updateField("category", value)}
              >
                <SelectTrigger
                  id="product-category"
                  aria-invalid={errors.category ? true : undefined}
                  aria-describedby={errors.category ? "product-category-error" : undefined}
                  className="w-full"
                >
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p id="product-category-error" className="text-sm text-destructive">
                  {errors.category}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="product-description" className="text-sm font-medium text-foreground">
                Short description
              </label>
              <Textarea
                id="product-description"
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                aria-invalid={errors.description ? true : undefined}
                aria-describedby={
                  errors.description
                    ? "product-description-hint product-description-error"
                    : "product-description-hint"
                }
              />
              <div className="flex items-start justify-between gap-4">
                <p id="product-description-hint" className="text-sm text-muted-foreground">
                  Shown to customers under the product name.
                </p>
                <p
                  className={
                    form.description.length > DESCRIPTION_MAX
                      ? "shrink-0 text-sm text-destructive"
                      : "shrink-0 text-sm text-muted-foreground"
                  }
                >
                  {form.description.length}/{DESCRIPTION_MAX}
                </p>
              </div>
              {errors.description && (
                <p id="product-description-error" className="text-sm text-destructive">
                  {errors.description}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit">Save product</Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  )
}
