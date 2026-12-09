import { useId, useState, type FormEvent } from "react"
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

const DESCRIPTION_MAX_LENGTH = 160

// Example product: shown as placeholder hints, never saved.
const EXAMPLE_PRODUCT = {
  name: "Organic gala apples",
  price: "3.49",
  stock: "120",
  description: "Crisp, sweet apples from a local orchard. Sold by the kilo.",
}

type ProductFormValues = {
  name: string
  price: string
  category: Category | ""
  stock: string
  description: string
}

type ProductFormField = keyof ProductFormValues

type ProductFormErrors = Partial<Record<ProductFormField, string>>

const EMPTY_VALUES: ProductFormValues = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

function validateProduct(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {}

  if (values.name.trim() === "") {
    errors.name = "Enter a product name."
  }

  const price = Number(values.price)
  if (values.price.trim() === "" || Number.isNaN(price) || price <= 0) {
    errors.price = "Enter a price above 0."
  }

  if (values.category === "") {
    errors.category = "Choose a category."
  }

  const stock = Number(values.stock)
  if (
    values.stock.trim() === "" ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    errors.stock = "Enter a whole number, 0 or more."
  }

  if (values.description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `Keep the description to ${DESCRIPTION_MAX_LENGTH} characters or fewer.`
  }

  return errors
}

export default function ProductFormScreen() {
  const formId = useId()
  const [values, setValues] = useState<ProductFormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<ProductFormErrors>({})

  const fieldId = (field: ProductFormField) => `${formId}-${field}`
  const messageId = (field: ProductFormField) => `${formId}-${field}-message`

  function updateField<K extends ProductFormField>(
    field: K,
    value: ProductFormValues[K]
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

    if (Object.keys(nextErrors).length > 0) return

    toast.success(`Product saved: ${values.name.trim()}`)
    setValues(EMPTY_VALUES)
  }

  function handleCancel() {
    setValues(EMPTY_VALUES)
    setErrors({})
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto w-full max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Add product</CardTitle>
          <CardDescription>
            Enter the details of the product to add to the Fernhill Market range.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-6">
          <div className="grid gap-2">
            <label htmlFor={fieldId("name")} className="text-sm font-medium text-foreground">
              Product name
            </label>
            <Input
              id={fieldId("name")}
              type="text"
              placeholder={EXAMPLE_PRODUCT.name}
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? messageId("name") : undefined}
            />
            {errors.name && (
              <p id={messageId("name")} className="text-sm text-destructive">
                {errors.name}
              </p>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="grid gap-2">
              <label htmlFor={fieldId("price")} className="text-sm font-medium text-foreground">
                Price
              </label>
              <Input
                id={fieldId("price")}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder={EXAMPLE_PRODUCT.price}
                value={values.price}
                onChange={(event) => updateField("price", event.target.value)}
                aria-invalid={errors.price ? true : undefined}
                aria-describedby={errors.price ? messageId("price") : undefined}
              />
              {errors.price && (
                <p id={messageId("price")} className="text-sm text-destructive">
                  {errors.price}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor={fieldId("category")} className="text-sm font-medium text-foreground">
                Category
              </label>
              <Select
                value={values.category}
                onValueChange={(value) => updateField("category", value as Category)}
              >
                <SelectTrigger
                  id={fieldId("category")}
                  aria-invalid={errors.category ? true : undefined}
                  aria-describedby={errors.category ? messageId("category") : undefined}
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
                <p id={messageId("category")} className="text-sm text-destructive">
                  {errors.category}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor={fieldId("stock")} className="text-sm font-medium text-foreground">
                Stock quantity
              </label>
              <Input
                id={fieldId("stock")}
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                placeholder={EXAMPLE_PRODUCT.stock}
                value={values.stock}
                onChange={(event) => updateField("stock", event.target.value)}
                aria-invalid={errors.stock ? true : undefined}
                aria-describedby={errors.stock ? messageId("stock") : undefined}
              />
              {errors.stock && (
                <p id={messageId("stock")} className="text-sm text-destructive">
                  {errors.stock}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <label htmlFor={fieldId("description")} className="text-sm font-medium text-foreground">
              Description (optional)
            </label>
            <Textarea
              id={fieldId("description")}
              rows={3}
              placeholder={EXAMPLE_PRODUCT.description}
              value={values.description}
              onChange={(event) => updateField("description", event.target.value)}
              aria-invalid={errors.description ? true : undefined}
              aria-describedby={
                errors.description
                  ? messageId("description")
                  : `${messageId("description")}-hint`
              }
            />
            <div className="flex items-start justify-between gap-4">
              {errors.description ? (
                <p id={messageId("description")} className="text-sm text-destructive">
                  {errors.description}
                </p>
              ) : (
                <p id={`${messageId("description")}-hint`} className="text-sm text-muted-foreground">
                  A short note shown to shoppers.
                </p>
              )}
              <p className="shrink-0 text-sm text-muted-foreground">
                {values.description.length}/{DESCRIPTION_MAX_LENGTH}
              </p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button type="submit">
            <Save />
            Save product
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
