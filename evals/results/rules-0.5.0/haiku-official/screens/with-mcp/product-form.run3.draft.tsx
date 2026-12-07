import { useState } from "react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry"]

const EMPTY_FORM = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

type ProductForm = typeof EMPTY_FORM
type FormErrors = Partial<Record<keyof ProductForm, string>>

const DESCRIPTION_MAX = 280

function validate(values: ProductForm): FormErrors {
  const errors: FormErrors = {}

  if (!values.name.trim()) {
    errors.name = "Enter a product name."
  }

  const price = Number(values.price)
  if (!values.price.trim() || Number.isNaN(price) || price <= 0) {
    errors.price = "Enter a price greater than 0."
  }

  if (!values.category) {
    errors.category = "Choose a category."
  }

  const stock = Number(values.stock)
  if (
    !values.stock.trim() ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    errors.stock = "Enter a whole number, 0 or more."
  }

  if (values.description.length > DESCRIPTION_MAX) {
    errors.description = `Keep the description under ${DESCRIPTION_MAX} characters.`
  }

  return errors
}

export default function AddProductPage() {
  const [values, setValues] = useState<ProductForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  const setField = (field: keyof ProductForm) => (value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    toast.success(`${values.name.trim()} saved to products`)
    setValues(EMPTY_FORM)
    setErrors({})
  }

  const handleCancel = () => {
    setValues(EMPTY_FORM)
    setErrors({})
  }

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Add product</CardTitle>
          <CardDescription>
            Add an item to the Fernhill Market catalogue.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="grid gap-2 sm:col-span-2">
                <label htmlFor="product-name" className="text-sm font-medium text-foreground">
                  Product name
                </label>
                <Input
                  id="product-name"
                  placeholder="For example: Sourdough loaf"
                  value={values.name}
                  onChange={(event) => setField("name")(event.target.value)}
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
                  Price (USD)
                </label>
                <Input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={values.price}
                  onChange={(event) => setField("price")(event.target.value)}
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
                  Category
                </label>
                <Select value={values.category} onValueChange={setField("category")}>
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
                  Stock quantity
                </label>
                <Input
                  id="product-stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={values.stock}
                  onChange={(event) => setField("stock")(event.target.value)}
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
                  Description
                </label>
                <Textarea
                  id="product-description"
                  placeholder="For example: Baked each morning with a long ferment."
                  value={values.description}
                  onChange={(event) => setField("description")(event.target.value)}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description
                      ? "product-description-hint product-description-error"
                      : "product-description-hint"
                  }
                />
                <p id="product-description-hint" className="text-sm text-muted-foreground">
                  Up to {DESCRIPTION_MAX} characters. Shown to shoppers on the product page.
                </p>
                {errors.description && (
                  <p id="product-description-error" className="text-sm text-destructive">
                    {errors.description}
                  </p>
                )}
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit">Save product</Button>
          </CardFooter>
        </form>
      </Card>
      <Toaster />
    </main>
  )
}
