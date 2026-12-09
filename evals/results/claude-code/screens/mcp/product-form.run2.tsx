import { useState, type FormEvent } from "react"
import { Loader2 } from "lucide-react"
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

type ProductFormValues = {
  name: string
  price: string
  category: Category | ""
  stock: string
  description: string
}

type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>

const DESCRIPTION_MAX_LENGTH = 200

const EMPTY_VALUES: ProductFormValues = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

const EXAMPLE_VALUES: ProductFormValues = {
  name: "Organic free-range eggs, 12 pack",
  price: "4.50",
  category: "Dairy",
  stock: "48",
  description: "Dozen free-range eggs from the farm down the valley. Keep refrigerated.",
}

function validate(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {}

  if (values.name.trim() === "") {
    errors.name = "Enter a product name."
  }

  const price = Number(values.price)
  if (values.price.trim() === "") {
    errors.price = "Enter a price."
  } else if (!Number.isFinite(price) || price < 0) {
    errors.price = "Enter a price of 0 or more."
  } else if (!/^\d+(\.\d{1,2})?$/.test(values.price.trim())) {
    errors.price = "Use up to two decimal places, for example 4.50."
  }

  if (values.category === "") {
    errors.category = "Choose a category."
  }

  const stock = Number(values.stock)
  if (values.stock.trim() === "") {
    errors.stock = "Enter a stock quantity."
  } else if (!Number.isInteger(stock) || stock < 0) {
    errors.stock = "Enter a whole number of 0 or more."
  }

  if (values.description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `Keep the description to ${DESCRIPTION_MAX_LENGTH} characters or fewer.`
  }

  return errors
}

export default function ProductFormScreen() {
  const [values, setValues] = useState<ProductFormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  function updateField<K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleCancel() {
    setValues(EMPTY_VALUES)
    setErrors({})
    toast("Changes discarded")
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSaving(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 600))
      toast.success(`${values.name.trim()} added to the catalogue`)
      setValues(EMPTY_VALUES)
    } finally {
      setIsSaving(false)
    }
  }

  const descriptionLength = values.description.length

  return (
    <div className="mx-auto w-full max-w-2xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Add product</CardTitle>
          <CardDescription>
            New products appear in the Fernhill Market catalogue once saved.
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
                name="name"
                type="text"
                placeholder={`For example: ${EXAMPLE_VALUES.name}`}
                value={values.name}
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

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="product-price" className="text-sm font-medium text-foreground">
                  Price
                </label>
                <Input
                  id="product-price"
                  name="price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={values.price}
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
                  name="stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={values.stock}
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
                value={values.category === "" ? undefined : values.category}
                onValueChange={(value) => updateField("category", value as Category)}
              >
                <SelectTrigger
                  id="product-category"
                  name="category"
                  aria-invalid={errors.category ? true : undefined}
                  aria-describedby={errors.category ? "product-category-error" : undefined}
                  className="w-full"
                >
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent position="popper">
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
                name="description"
                rows={3}
                placeholder={`For example: ${EXAMPLE_VALUES.description}`}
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
                <p id="product-description-hint" className="text-sm text-muted-foreground">
                  Optional. Up to {DESCRIPTION_MAX_LENGTH} characters.
                </p>
                <p
                  className={
                    descriptionLength > DESCRIPTION_MAX_LENGTH
                      ? "text-sm text-destructive"
                      : "text-sm text-muted-foreground"
                  }
                >
                  {descriptionLength}/{DESCRIPTION_MAX_LENGTH}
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
            <Button type="button" variant="outline" onClick={handleCancel} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="animate-spin" aria-hidden="true" />}
              Save product
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
