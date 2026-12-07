import { useState, type FormEvent } from "react"
import { Save } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry"] as const

const DESCRIPTION_MAX_LENGTH = 200

const EMPTY_PRODUCT = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

const EXAMPLE_PRODUCT = {
  name: "Organic Gala apples",
  price: "3.50",
  category: "Produce",
  stock: "120",
  description: "Crisp, sweet apples sold by the kilogram.",
}

type ProductValues = typeof EMPTY_PRODUCT
type ProductErrors = Partial<Record<keyof ProductValues, string>>

function validateProduct(values: ProductValues): ProductErrors {
  const errors: ProductErrors = {}

  if (values.name.trim() === "") {
    errors.name = "Enter a product name."
  }

  const price = Number(values.price)
  if (values.price.trim() === "" || !Number.isFinite(price) || price < 0) {
    errors.price = "Enter a price of 0 or more."
  }

  if (!CATEGORIES.some((category) => category === values.category)) {
    errors.category = "Choose a category."
  }

  const stock = Number(values.stock)
  if (values.stock.trim() === "" || !Number.isInteger(stock) || stock < 0) {
    errors.stock = "Enter a whole number, 0 or more."
  }

  if (values.description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `Keep the description to ${DESCRIPTION_MAX_LENGTH} characters or fewer.`
  }

  return errors
}

export default function ProductFormScreen() {
  const [values, setValues] = useState<ProductValues>(EMPTY_PRODUCT)
  const [errors, setErrors] = useState<ProductErrors>({})

  function updateField<K extends keyof ProductValues>(
    field: K,
    value: ProductValues[K]
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateProduct(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the highlighted fields.")
      return
    }

    toast.success(`${values.name.trim()} added to the catalogue`)
    setValues(EMPTY_PRODUCT)
  }

  function handleCancel() {
    setValues(EMPTY_PRODUCT)
    setErrors({})
  }

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Add product</CardTitle>
          <CardDescription>
            Add an item to the Fernhill Market catalogue. Fields marked with an
            asterisk are required.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2 sm:col-span-2">
              <label htmlFor="product-name" className="text-sm font-medium text-foreground">
                Product name *
              </label>
              <Input
                id="product-name"
                name="name"
                type="text"
                autoComplete="off"
                placeholder={EXAMPLE_PRODUCT.name}
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "product-name-error" : undefined}
              />
              {errors.name && (
                <p id="product-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor="product-price" className="text-sm font-medium text-foreground">
                Price (USD) *
              </label>
              <Input
                id="product-price"
                name="price"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder={EXAMPLE_PRODUCT.price}
                value={values.price}
                onChange={(event) => updateField("price", event.target.value)}
                aria-invalid={Boolean(errors.price)}
                aria-describedby={errors.price ? "product-price-error" : undefined}
              />
              {errors.price && (
                <p id="product-price-error" className="text-sm text-destructive">
                  {errors.price}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor="product-category" className="text-sm font-medium text-foreground">
                Category *
              </label>
              <Select
                value={values.category}
                onValueChange={(value) => updateField("category", value)}
              >
                <SelectTrigger
                  id="product-category"
                  className="w-full"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "product-category-error" : undefined}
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

            <div className="grid gap-2">
              <label htmlFor="product-stock" className="text-sm font-medium text-foreground">
                Stock quantity *
              </label>
              <Input
                id="product-stock"
                name="stock"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                placeholder={EXAMPLE_PRODUCT.stock}
                value={values.stock}
                onChange={(event) => updateField("stock", event.target.value)}
                aria-invalid={Boolean(errors.stock)}
                aria-describedby={errors.stock ? "product-stock-error" : undefined}
              />
              {errors.stock && (
                <p id="product-stock-error" className="text-sm text-destructive">
                  {errors.stock}
                </p>
              )}
            </div>

            <div className="grid gap-2 sm:col-span-2">
              <label htmlFor="product-description" className="text-sm font-medium text-foreground">
                Short description
              </label>
              <Textarea
                id="product-description"
                name="description"
                rows={3}
                placeholder={EXAMPLE_PRODUCT.description}
                value={values.description}
                onChange={(event) => updateField("description", event.target.value)}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description
                    ? "product-description-hint product-description-error"
                    : "product-description-hint"
                }
              />
              <div className="flex items-start justify-between gap-4">
                <p id="product-description-hint" className="text-sm text-muted-foreground">
                  Shown to shoppers under the product name.
                </p>
                <p className="shrink-0 text-sm text-muted-foreground">
                  {values.description.length}/{DESCRIPTION_MAX_LENGTH}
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
            <Button type="submit">
              <Save />
              Save product
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Toaster />
    </main>
  )
}
