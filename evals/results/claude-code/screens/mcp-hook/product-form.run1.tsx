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

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry"] as const

type Category = (typeof CATEGORIES)[number]

const DESCRIPTION_MAX_LENGTH = 200

const EXAMPLE_PRODUCT = {
  name: "Gala apples, 1 kg bag",
  price: "3.49",
  category: "Produce" as Category,
  stock: "120",
  description: "Crisp, sweet apples from the Fernhill orchard, sold in 1 kg bags.",
}

type ProductFormValues = {
  name: string
  price: string
  category: Category | ""
  stock: string
  description: string
}

type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>

const EMPTY_VALUES: ProductFormValues = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

function validate(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {}

  if (values.name.trim() === "") {
    errors.name = "Enter a product name."
  }

  const price = Number(values.price)
  if (values.price.trim() === "" || !Number.isFinite(price) || price <= 0) {
    errors.price = "Enter a price greater than 0."
  }

  if (values.category === "") {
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
  const [values, setValues] = useState<ProductFormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<ProductFormErrors>({})

  function updateField<K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    toast.success(`${values.name.trim()} added to the catalogue`)
    setValues(EMPTY_VALUES)
  }

  function handleCancel() {
    setValues(EMPTY_VALUES)
    setErrors({})
  }

  return (
    <div className="mx-auto w-full max-w-2xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Add product</CardTitle>
          <CardDescription>
            Add an item to the Fernhill Market catalogue. Fields marked required must be filled in.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <div className="grid gap-2 sm:col-span-2">
              <label htmlFor="product-name" className="text-sm font-medium">
                Name <span className="text-destructive">*</span>
              </label>
              <Input
                id="product-name"
                name="name"
                placeholder={EXAMPLE_PRODUCT.name}
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "product-name-error" : undefined}
                required
              />
              {errors.name && (
                <p id="product-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor="product-price" className="text-sm font-medium">
                Price <span className="text-destructive">*</span>
              </label>
              <Input
                id="product-price"
                name="price"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder={EXAMPLE_PRODUCT.price}
                value={values.price}
                onChange={(event) => updateField("price", event.target.value)}
                aria-invalid={errors.price ? true : undefined}
                aria-describedby={errors.price ? "product-price-error" : undefined}
                required
              />
              {errors.price && (
                <p id="product-price-error" className="text-sm text-destructive">
                  {errors.price}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor="product-category" className="text-sm font-medium">
                Category <span className="text-destructive">*</span>
              </label>
              <Select
                value={values.category}
                onValueChange={(value) => updateField("category", value as Category)}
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

            <div className="grid gap-2">
              <label htmlFor="product-stock" className="text-sm font-medium">
                Stock quantity <span className="text-destructive">*</span>
              </label>
              <Input
                id="product-stock"
                name="stock"
                type="number"
                inputMode="numeric"
                step="1"
                min="0"
                placeholder={EXAMPLE_PRODUCT.stock}
                value={values.stock}
                onChange={(event) => updateField("stock", event.target.value)}
                aria-invalid={errors.stock ? true : undefined}
                aria-describedby={errors.stock ? "product-stock-error" : undefined}
                required
              />
              {errors.stock && (
                <p id="product-stock-error" className="text-sm text-destructive">
                  {errors.stock}
                </p>
              )}
            </div>

            <div className="grid gap-2 sm:col-span-2">
              <label htmlFor="product-description" className="text-sm font-medium">
                Short description
              </label>
              <Textarea
                id="product-description"
                name="description"
                rows={3}
                placeholder={EXAMPLE_PRODUCT.description}
                value={values.description}
                onChange={(event) => updateField("description", event.target.value)}
                aria-invalid={errors.description ? true : undefined}
                aria-describedby={
                  errors.description
                    ? "product-description-hint product-description-error"
                    : "product-description-hint"
                }
              />
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  {errors.description && (
                    <p id="product-description-error" className="text-sm text-destructive">
                      {errors.description}
                    </p>
                  )}
                </div>
                <p
                  id="product-description-hint"
                  className="shrink-0 text-sm text-muted-foreground"
                >
                  {values.description.length}/{DESCRIPTION_MAX_LENGTH}
                </p>
              </div>
            </div>
          </CardContent>

          <CardFooter className="justify-end gap-3">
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
    </div>
  )
}
