import { useState, type FormEvent } from "react"
import { PackagePlus } from "lucide-react"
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

const EXAMPLE_PRODUCT = {
  name: "Organic gala apples",
  price: "2.49",
  stock: "120",
  description: "Crisp, sweet apples from a local orchard. Sold by the kilo.",
}

const EMPTY_FORM = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

type ProductForm = typeof EMPTY_FORM
type FormErrors = Partial<Record<keyof ProductForm, string>>

function validate(form: ProductForm): FormErrors {
  const errors: FormErrors = {}

  if (form.name.trim() === "") {
    errors.name = "Enter a product name."
  }

  const price = Number(form.price)
  if (form.price.trim() === "" || !/^\d+(\.\d{1,2})?$/.test(form.price.trim()) || price <= 0) {
    errors.price = "Enter a price above 0, with up to two decimals."
  }

  if (form.category === "") {
    errors.category = "Choose a category."
  }

  if (!/^\d+$/.test(form.stock.trim())) {
    errors.stock = "Enter a whole number, 0 or more."
  }

  if (form.description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `Keep the description to ${DESCRIPTION_MAX_LENGTH} characters or fewer.`
  }

  return errors
}

export default function ProductFormScreen() {
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  function updateField<K extends keyof ProductForm>(field: K, value: ProductForm[K]) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    toast.success(`${form.name.trim()} added to the catalogue`)
    setForm(EMPTY_FORM)
  }

  function handleCancel() {
    setForm(EMPTY_FORM)
    setErrors({})
  }

  return (
    <div className="flex min-h-screen items-start justify-center bg-background p-4 sm:p-8">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PackagePlus aria-hidden="true" className="size-5" />
            Add product
          </CardTitle>
          <CardDescription>
            Add a product to the Fernhill Market catalogue. Every field except the description is required.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="product-name" className="text-sm font-medium text-foreground">
                Product name
              </label>
              <Input
                id="product-name"
                type="text"
                placeholder={`For example: ${EXAMPLE_PRODUCT.name}`}
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "product-name-error" : undefined}
              />
              {errors.name && (
                <p id="product-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="product-price" className="text-sm font-medium text-foreground">
                  Price (USD)
                </label>
                <Input
                  id="product-price"
                  type="text"
                  inputMode="decimal"
                  placeholder={EXAMPLE_PRODUCT.price}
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
                  type="text"
                  inputMode="numeric"
                  placeholder={EXAMPLE_PRODUCT.stock}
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
                value={form.category}
                onValueChange={(value) => updateField("category", value)}
              >
                <SelectTrigger
                  id="product-category"
                  className="w-full"
                  aria-invalid={errors.category ? true : undefined}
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

            <div className="flex flex-col gap-2">
              <label htmlFor="product-description" className="text-sm font-medium text-foreground">
                Short description
              </label>
              <Textarea
                id="product-description"
                placeholder={EXAMPLE_PRODUCT.description}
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
                  Optional. Shown to customers under the product name.
                </p>
                <p className="shrink-0 text-sm text-muted-foreground">
                  {form.description.length}/{DESCRIPTION_MAX_LENGTH}
                </p>
              </div>
              {errors.description && (
                <p id="product-description-error" className="text-sm text-destructive">
                  {errors.description}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="justify-end gap-3">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit">Save product</Button>
          </CardFooter>
        </form>
      </Card>

      <Toaster />
    </div>
  )
}
