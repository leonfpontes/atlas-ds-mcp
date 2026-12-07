import { useState, type FormEvent, type ReactNode } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry"] as const
const MAX_DESCRIPTION_LENGTH = 280

type FormValues = {
  name: string
  price: string
  category: string
  stock: string
  description: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const EMPTY_VALUES: FormValues = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.name.trim()) {
    errors.name = "Enter a product name."
  }

  const price = Number(values.price)
  if (values.price.trim() === "" || Number.isNaN(price) || price <= 0) {
    errors.price = "Enter a price greater than 0."
  }

  if (!values.category) {
    errors.category = "Choose a category."
  }

  const stock = Number(values.stock)
  if (values.stock.trim() === "" || !Number.isInteger(stock) || stock < 0) {
    errors.stock = "Enter a whole number, 0 or more."
  }

  if (values.description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Keep the description under ${MAX_DESCRIPTION_LENGTH} characters.`
  }

  return errors
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export default function AddProductPage() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})

  const setField = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const describedBy = (field: keyof FormValues, id: string, hasHint = false) => {
    if (errors[field]) return `${id}-error`
    if (hasHint) return `${id}-hint`
    return undefined
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)

    if (Object.keys(found).length > 0) {
      toast.error("Fix the highlighted fields before saving.")
      return
    }

    toast.success(`${values.name.trim()} was added to the catalogue.`)
    setValues(EMPTY_VALUES)
    setErrors({})
  }

  const handleCancel = () => {
    setValues(EMPTY_VALUES)
    setErrors({})
    toast("Changes discarded.")
  }

  const descriptionLength = values.description.length

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="mx-auto w-full max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Add product</CardTitle>
            <CardDescription>
              Add a product to the Fernhill Market catalogue.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field
                  id="product-name"
                  label="Product name"
                  error={errors.name}
                >
                  <Input
                    id="product-name"
                    type="text"
                    placeholder="For example: Heirloom tomatoes"
                    value={values.name}
                    onChange={(e) => setField("name", e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={describedBy("name", "product-name")}
                    autoComplete="off"
                  />
                </Field>
              </div>

              <Field
                id="product-price"
                label="Price (USD)"
                error={errors.price}
              >
                <Input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={values.price}
                  onChange={(e) => setField("price", e.target.value)}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={describedBy("price", "product-price")}
                />
              </Field>

              <Field
                id="product-category"
                label="Category"
                error={errors.category}
              >
                <Select
                  value={values.category}
                  onValueChange={(value) => setField("category", value)}
                >
                  <SelectTrigger
                    id="product-category"
                    className="w-full"
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={describedBy("category", "product-category")}
                  >
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field
                id="product-stock"
                label="Stock quantity"
                error={errors.stock}
                hint="Units on hand. Use 0 if the product is sold out."
              >
                <Input
                  id="product-stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={values.stock}
                  onChange={(e) => setField("stock", e.target.value)}
                  aria-invalid={Boolean(errors.stock)}
                  aria-describedby={describedBy("stock", "product-stock", true)}
                />
              </Field>

              <div className="sm:col-span-2">
                <Field
                  id="product-description"
                  label="Description"
                  error={errors.description}
                  hint={
                    <span className="flex justify-between gap-4">
                      <span>A short note shown to shoppers.</span>
                      <span>
                        {descriptionLength}/{MAX_DESCRIPTION_LENGTH}
                      </span>
                    </span>
                  }
                >
                  <Textarea
                    id="product-description"
                    rows={3}
                    placeholder="For example: Vine-ripened, grown by partner farms in the valley."
                    value={values.description}
                    onChange={(e) => setField("description", e.target.value)}
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={describedBy(
                      "description",
                      "product-description",
                      true
                    )}
                  />
                </Field>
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
      </div>
    </main>
  )
}
