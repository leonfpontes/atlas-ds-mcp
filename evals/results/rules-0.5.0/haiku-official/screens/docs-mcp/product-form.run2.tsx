import { useState, type FormEvent, type ReactNode } from "react"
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

const DESCRIPTION_MAX = 240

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

  if (!values.price.trim()) {
    errors.price = "Enter a price."
  } else if (!/^\d+(\.\d{1,2})?$/.test(values.price.trim())) {
    errors.price = "Use a number with up to two decimals, for example 2.49."
  }

  if (!values.category) {
    errors.category = "Choose a category."
  }

  if (!values.stock.trim()) {
    errors.stock = "Enter a stock quantity."
  } else if (!/^\d+$/.test(values.stock.trim())) {
    errors.stock = "Use a whole number, for example 24."
  }

  if (values.description.length > DESCRIPTION_MAX) {
    errors.description = `Keep the description to ${DESCRIPTION_MAX} characters or fewer.`
  }

  return errors
}

function describedBy(id: string, hint?: string, error?: string) {
  const ids: string[] = []
  if (hint) ids.push(`${id}-hint`)
  if (error) ids.push(`${id}-error`)
  return ids.length > 0 ? ids.join(" ") : undefined
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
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

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    toast.success(`${values.name.trim()} saved to products`)
    setValues(EMPTY_VALUES)
    setErrors({})
  }

  const handleCancel = () => {
    setValues(EMPTY_VALUES)
    setErrors({})
  }

  return (
    <div className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto w-full max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Add product</CardTitle>
            <CardDescription>
              Add an item to the Fernhill Market catalogue.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field
                  id="product-name"
                  label="Product name"
                  error={errors.name}
                >
                  <Input
                    id="product-name"
                    type="text"
                    placeholder="For example: Organic baby spinach"
                    value={values.name}
                    onChange={(e) => update("name", e.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={describedBy("product-name", undefined, errors.name)}
                    autoComplete="off"
                  />
                </Field>
              </div>

              <Field
                id="product-price"
                label="Price (USD)"
                hint="Up to two decimals."
                error={errors.price}
              >
                <Input
                  id="product-price"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={values.price}
                  onChange={(e) => update("price", e.target.value)}
                  aria-invalid={!!errors.price}
                  aria-describedby={describedBy("product-price", "hint", errors.price)}
                />
              </Field>

              <Field
                id="product-category"
                label="Category"
                error={errors.category}
              >
                <Select
                  value={values.category}
                  onValueChange={(value) => update("category", value)}
                >
                  <SelectTrigger
                    id="product-category"
                    className="w-full"
                    aria-invalid={!!errors.category}
                    aria-describedby={describedBy("product-category", undefined, errors.category)}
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
              </Field>

              <Field
                id="product-stock"
                label="Stock quantity"
                hint="Units currently on hand."
                error={errors.stock}
              >
                <Input
                  id="product-stock"
                  type="number"
                  min={0}
                  step={1}
                  placeholder="0"
                  value={values.stock}
                  onChange={(e) => update("stock", e.target.value)}
                  aria-invalid={!!errors.stock}
                  aria-describedby={describedBy("product-stock", "hint", errors.stock)}
                />
              </Field>

              <div className="sm:col-span-2">
                <Field
                  id="product-description"
                  label="Description"
                  hint={`${values.description.length}/${DESCRIPTION_MAX} characters. Shown to shoppers on the product page.`}
                  error={errors.description}
                >
                  <Textarea
                    id="product-description"
                    placeholder="A short description of the product, its origin or how it is packed"
                    value={values.description}
                    onChange={(e) => update("description", e.target.value)}
                    rows={3}
                    aria-invalid={!!errors.description}
                    aria-describedby={describedBy(
                      "product-description",
                      "hint",
                      errors.description,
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
    </div>
  )
}
