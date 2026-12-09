import { useState, type FormEvent } from "react";
import { Loader2, PackagePlus } from "lucide-react";
import { Toaster, toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIES = ["Produce", "Bakery", "Dairy", "Pantry"] as const;
type Category = (typeof CATEGORIES)[number];

const MAX_DESCRIPTION_LENGTH = 200;

type ProductFormValues = {
  name: string;
  price: string;
  category: Category | "";
  stock: string;
  description: string;
};

type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

const EMPTY_FORM: ProductFormValues = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
};

function validate(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Enter a product name.";
  } else if (values.name.trim().length > 80) {
    errors.name = "Name must be 80 characters or fewer.";
  }

  const price = Number(values.price);
  if (!values.price.trim()) {
    errors.price = "Enter a price.";
  } else if (Number.isNaN(price) || price < 0) {
    errors.price = "Price must be a number of 0 or more.";
  } else if (!/^\d+(\.\d{1,2})?$/.test(values.price.trim())) {
    errors.price = "Use up to two decimal places, e.g. 3.49.";
  }

  if (!values.category) {
    errors.category = "Choose a category.";
  }

  const stock = Number(values.stock);
  if (!values.stock.trim()) {
    errors.stock = "Enter a stock quantity.";
  } else if (!Number.isInteger(stock) || stock < 0) {
    errors.stock = "Stock must be a whole number of 0 or more.";
  }

  if (values.description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  return errors;
}

export default function AddProductPage() {
  const [values, setValues] = useState<ProductFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const updateField = <K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSaving(true);
    try {
      // Replace with the real API call that persists the product.
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.success(`${values.name.trim()} was added to the catalogue.`);
      setValues(EMPTY_FORM);
      setErrors({});
    } catch {
      toast.error("The product could not be saved. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setValues(EMPTY_FORM);
    setErrors({});
    toast.info("Changes discarded.");
  };

  const descriptionLength = values.description.length;

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Toaster richColors position="top-right" />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
              <PackagePlus className="size-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-xl">Add product</CardTitle>
              <CardDescription>
                Add a new item to the Fernhill Market catalogue.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="product-name">Product name</Label>
              <Input
                id="product-name"
                name="name"
                placeholder="e.g. Organic free-range eggs"
                value={values.name}
                onChange={(e) => updateField("name", e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "product-name-error" : undefined}
                disabled={isSaving}
              />
              {errors.name && (
                <p id="product-name-error" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="product-price">Price (£)</Label>
                <Input
                  id="product-price"
                  name="price"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={values.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  aria-invalid={!!errors.price}
                  aria-describedby={errors.price ? "product-price-error" : undefined}
                  disabled={isSaving}
                />
                {errors.price && (
                  <p id="product-price-error" className="text-sm text-destructive">
                    {errors.price}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="product-stock">Stock quantity</Label>
                <Input
                  id="product-stock"
                  name="stock"
                  inputMode="numeric"
                  placeholder="0"
                  value={values.stock}
                  onChange={(e) => updateField("stock", e.target.value)}
                  aria-invalid={!!errors.stock}
                  aria-describedby={errors.stock ? "product-stock-error" : undefined}
                  disabled={isSaving}
                />
                {errors.stock && (
                  <p id="product-stock-error" className="text-sm text-destructive">
                    {errors.stock}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="product-category">Category</Label>
              <Select
                value={values.category}
                onValueChange={(value) => updateField("category", value as Category)}
                disabled={isSaving}
              >
                <SelectTrigger
                  id="product-category"
                  className="w-full"
                  aria-invalid={!!errors.category}
                  aria-describedby={errors.category ? "product-category-error" : undefined}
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
              {errors.category && (
                <p id="product-category-error" className="text-sm text-destructive">
                  {errors.category}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="product-description">Short description</Label>
                <span className="text-xs text-muted-foreground">
                  {descriptionLength}/{MAX_DESCRIPTION_LENGTH}
                </span>
              </div>
              <Textarea
                id="product-description"
                name="description"
                rows={4}
                placeholder="A sentence or two shoppers will see on the product page."
                value={values.description}
                onChange={(e) => updateField("description", e.target.value)}
                aria-invalid={!!errors.description}
                aria-describedby={
                  errors.description ? "product-description-error" : undefined
                }
                disabled={isSaving}
              />
              {errors.description && (
                <p id="product-description-error" className="text-sm text-destructive">
                  {errors.description}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3 border-t pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {isSaving ? "Saving..." : "Save product"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
