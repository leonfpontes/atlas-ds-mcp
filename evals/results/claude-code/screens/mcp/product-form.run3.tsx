import { useState, type FormEvent } from "react"
import { Save, X } from "lucide-react"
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
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry"] as const

const EXAMPLE_PRODUCT = {
  name: "Free-range eggs, 12 pack",
  price: "4.50",
  category: "Dairy",
  stock: "36",
  description: "Medium eggs from a local farm, sold in a recycled cardboard tray.",
}

const MAX_DESCRIPTION_LENGTH = 200

type Category = (typeof CATEGORIES)[number]

type FormValues = {
  name: string
  price: string
  category: Category | ""
  stock: string
  description: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const EMPTY_FORM: FormValues = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (values.name.trim() === "") {
    errors.name = "Enter a product name."
  }

  const price = Number(values.price)
  if (values.price.trim() === "" || Number.isNaN(price) || price < 0) {
    errors.price = "Enter a price of 0 or more, for example 2.50."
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
    errors.stock = "Enter a whole number of 0 or more."
  }

  if (values.description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Keep the description to ${MAX_DESCRIPTION_LENGTH} characters or fewer.`
  }

  return errors
}

export default function ProductFormScreen() {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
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

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the highlighted fields and try again.")
      return
    }

    toast.success(`${values.name.trim()} was added to Fernhill Market.`)
    setValues(EMPTY_FORM)
  }

  function handleCancel() {
    setValues(EMPTY_FORM)
    setErrors({})
    toast("New product discarded.")
  }

  return (
    <div className="mx-auto w-full max-w-2xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Add product</CardTitle>
          <CardDescription>
            Add an item to the Fernhill Market catalogue. All fields are required except the description.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="product-name" className="text-sm font-medium text-foreground">
                Name
              </label>
              <Input
                id="product-name"
                placeholder={EXAMPLE_PRODUCT.name}
                value={values.name}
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
                  Price
                </label>
                <Input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  placeholder={EXAMPLE_PRODUCT.price}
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
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  placeholder={EXAMPLE_PRODUCT.stock}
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
                value={values.category || undefined}
                onValueChange={(value) => updateField("category", value as Category)}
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
                rows={3}
                placeholder={EXAMPLE_PRODUCT.description}
                value={values.description}
                onChange={(event) => updateField("description", event.target.value)}
                aria-invalid={errors.description ? true : undefined}
                aria-describedby={
                  errors.description ? "product-description-error" : "product-description-hint"
                }
              />
              {errors.description ? (
                <p id="product-description-error" className="text-sm text-destructive">
                  {errors.description}
                </p>
              ) : (
                <p id="product-description-hint" className="text-sm text-muted-foreground">
                  {values.description.length}/{MAX_DESCRIPTION_LENGTH} characters. Optional.
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleCancel}>
              <X />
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
