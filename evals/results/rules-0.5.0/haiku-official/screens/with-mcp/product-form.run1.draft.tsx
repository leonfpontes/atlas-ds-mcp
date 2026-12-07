import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Toaster } from "@/components/ui/sonner"

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry"] as const

type Category = (typeof CATEGORIES)[number]

type ProductForm = {
  name: string
  price: string
  category: Category | ""
  stock: string
  description: string
}

type FormErrors = Partial<Record<keyof ProductForm, string>>

const EMPTY_FORM: ProductForm = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
}

const EXAMPLE_PRODUCT: ProductForm = {
  name: "Organic Gala Apples",
  price: "3.49",
  category: "Produce",
  stock: "120",
  description: "Crisp, sweet apples from a local orchard. Sold by the bag of 1 kg.",
}

function validate(values: ProductForm): FormErrors {
  const errors: FormErrors = {}
  if (!values.name.trim()) errors.name = "Enter a product name."
  const price = Number(values.price)
  if (!values.price.trim() || Number.isNaN(price) || price < 0) {
    errors.price = "Enter a price of 0 or more, for example 3.49."
  }
  if (!values.category) errors.category = "Choose a category."
  const stock = Number(values.stock)
  if (!values.stock.trim() || !Number.isInteger(stock) || stock < 0) {
    errors.stock = "Enter a whole number of 0 or more."
  }
  if (values.description.length > 280) {
    errors.description = "Keep the description to 280 characters or fewer."
  }
  return errors
}

export default function AddProductPage() {
  const [values, setValues] = useState<ProductForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  const setField = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    toast.success(`${values.name.trim()} was added to the catalogue`)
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
            Add an item to the Fernhill Market catalogue. Required fields are marked with an asterisk.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-5">
            <div className="grid gap-2">
              <label htmlFor="product-name" className="text-sm font-medium text-foreground">
                Product name <span className="text-destructive">*</span>
              </label>
              <Input
                id="product-name"
                placeholder="For example: Sourdough loaf"
                value={values.name}
                onChange={(e) => setField("name", e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "product-name-error" : undefined}
              />
              {errors.name && (
                <p id="product-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor="product-price" className="text-sm font-medium text-foreground">
                  Price (USD) <span className="text-destructive">*</span>
                </label>
                <Input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={values.price}
                  onChange={(e) => setField("price", e.target.value)}
                  aria-invalid={!!errors.price}
                  aria-describedby={errors.price ? "product-price-error" : undefined}
                />
                {errors.price && (
                  <p id="product-price-error" className="text-sm text-destructive">
                    {errors.price}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label htmlFor="product-stock" className="text-sm font-medium text-foreground">
                  Stock quantity <span className="text-destructive">*</span>
                </label>
                <Input
                  id="product-stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={values.stock}
                  onChange={(e) => setField("stock", e.target.value)}
                  aria-invalid={!!errors.stock}
                  aria-describedby={errors.stock ? "product-stock-error" : undefined}
                />
                {errors.stock && (
                  <p id="product-stock-error" className="text-sm text-destructive">
                    {errors.stock}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <label htmlFor="product-category" className="text-sm font-medium text-foreground">
                Category <span className="text-destructive">*</span>
              </label>
              <Select
                value={values.category}
                onValueChange={(value) => setField("category", value as Category)}
              >
                <SelectTrigger
                  id="product-category"
                  className="w-full"
                  aria-invalid={!!errors.category}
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
              <label htmlFor="product-description" className="text-sm font-medium text-foreground">
                Short description
              </label>
              <Textarea
                id="product-description"
                rows={3}
                placeholder="One or two sentences shoppers will see."
                value={values.description}
                onChange={(e) => setField("description", e.target.value)}
                aria-invalid={!!errors.description}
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
                  {values.description.length}/280 characters
                </p>
              )}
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
