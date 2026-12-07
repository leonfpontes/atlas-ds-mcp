import { useId, useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"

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

export default function AddProductPage() {
  const id = useId()
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  const update = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const validate = (values: ProductForm): FormErrors => {
    const next: FormErrors = {}
    if (!values.name.trim()) next.name = "Enter a product name."
    const price = Number(values.price)
    if (values.price.trim() === "" || Number.isNaN(price) || price < 0) {
      next.price = "Enter a price of 0 or more."
    }
    if (!values.category) next.category = "Choose a category."
    const stock = Number(values.stock)
    if (
      values.stock.trim() === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      next.stock = "Enter a whole number, 0 or more."
    }
    return next
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Fix the highlighted fields before saving.")
      return
    }
    toast.success(`${form.name.trim()} was added to the catalogue.`)
    setForm(EMPTY_FORM)
    setErrors({})
  }

  const handleCancel = () => {
    setForm(EMPTY_FORM)
    setErrors({})
    toast("Changes discarded.")
  }

  const fieldIds = {
    name: `${id}-name`,
    price: `${id}-price`,
    category: `${id}-category`,
    stock: `${id}-stock`,
    description: `${id}-description`,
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
          <CardContent className="grid gap-5">
            <div className="grid gap-2">
              <label htmlFor={fieldIds.name} className="text-sm font-medium">
                Product name
              </label>
              <Input
                id={fieldIds.name}
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="For example: Sourdough loaf"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${fieldIds.name}-error` : undefined}
              />
              {errors.name && (
                <p id={`${fieldIds.name}-error`} className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor={fieldIds.price} className="text-sm font-medium">
                  Price (USD)
                </label>
                <Input
                  id={fieldIds.price}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => update("price", e.target.value)}
                  placeholder="0.00"
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={errors.price ? `${fieldIds.price}-error` : undefined}
                />
                {errors.price && (
                  <p id={`${fieldIds.price}-error`} className="text-sm text-destructive">
                    {errors.price}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label htmlFor={fieldIds.stock} className="text-sm font-medium">
                  Stock quantity
                </label>
                <Input
                  id={fieldIds.stock}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) => update("stock", e.target.value)}
                  placeholder="0"
                  aria-invalid={Boolean(errors.stock)}
                  aria-describedby={errors.stock ? `${fieldIds.stock}-error` : undefined}
                />
                {errors.stock && (
                  <p id={`${fieldIds.stock}-error`} className="text-sm text-destructive">
                    {errors.stock}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <label htmlFor={fieldIds.category} className="text-sm font-medium">
                Category
              </label>
              <Select
                value={form.category}
                onValueChange={(value) => update("category", value as Category)}
              >
                <SelectTrigger
                  id={fieldIds.category}
                  className="w-full"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? `${fieldIds.category}-error` : undefined}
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
                <p id={`${fieldIds.category}-error`} className="text-sm text-destructive">
                  {errors.category}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor={fieldIds.description} className="text-sm font-medium">
                Short description
              </label>
              <Textarea
                id={fieldIds.description}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="For example: Baked each morning with a long cold ferment."
                aria-describedby={`${fieldIds.description}-hint`}
              />
              <p id={`${fieldIds.description}-hint`} className="text-sm text-muted-foreground">
                Shown to shoppers under the product name. Keep it to one or two sentences.
              </p>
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
