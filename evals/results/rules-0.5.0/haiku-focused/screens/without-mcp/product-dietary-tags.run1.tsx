import { useState } from "react";
import { Leaf, Minus, Plus, ShoppingCart, Sprout, WheatOff } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

type DietaryTag = "vegan" | "gluten-free" | "organic";

type Product = {
  id: string;
  name: string;
  producer: string;
  description: string;
  priceCents: number;
  unit: string;
  imageUrl: string;
  imageAlt: string;
  tags: DietaryTag[];
  maxQuantity: number;
};

const PRODUCT: Product = {
  id: "fh-oat-milk-1l",
  name: "Oat Milk, Barista Edition",
  producer: "Fernhill Market Kitchen",
  description:
    "Creamy oat milk made with whole oats and sunflower oil. Steams well and holds its foam for lattes and flat whites.",
  priceCents: 349,
  unit: "1 L carton",
  imageUrl:
    "https://images.unsplash.com/photo-1600788886242-5c96aabe3757?auto=format&fit=crop&w=800&q=80",
  imageAlt: "Carton of oat milk on a wooden table",
  tags: ["vegan", "gluten-free", "organic"],
  maxQuantity: 12,
};

const TAG_META: Record<
  DietaryTag,
  { label: string; icon: React.ComponentType<{ className?: string }>; className: string }
> = {
  vegan: {
    label: "Vegan",
    icon: Leaf,
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  "gluten-free": {
    label: "Gluten free",
    icon: WheatOff,
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  organic: {
    label: "Organic",
    icon: Sprout,
    className: "border-lime-200 bg-lime-50 text-lime-800",
  },
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function ProductCardScreen() {
  const [quantity, setQuantity] = useState(1);

  const subtotalCents = PRODUCT.priceCents * quantity;
  const canDecrement = quantity > 1;
  const canIncrement = quantity < PRODUCT.maxQuantity;

  const decrement = () => setQuantity((q) => Math.max(1, q - 1));
  const increment = () => setQuantity((q) => Math.min(PRODUCT.maxQuantity, q + 1));

  const handleAddToCart = () => {
    toast.success(`${quantity} × ${PRODUCT.name} added to your cart`, {
      description: `Subtotal: ${currency.format(subtotalCents / 100)}`,
    });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-6">
      <Card className="w-full max-w-sm overflow-hidden py-0">
        <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
          <img
            src={PRODUCT.imageUrl}
            alt={PRODUCT.imageAlt}
            className="h-full w-full object-cover"
          />
        </div>

        <CardHeader className="gap-1 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {PRODUCT.producer}
          </p>
          <h2 className="text-lg font-semibold leading-tight">{PRODUCT.name}</h2>
          <p className="text-sm text-muted-foreground">{PRODUCT.unit}</p>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">{PRODUCT.description}</p>

          <ul className="flex flex-wrap gap-2" aria-label="Dietary information">
            {PRODUCT.tags.map((tag) => {
              const meta = TAG_META[tag];
              const Icon = meta.icon;
              return (
                <li key={tag}>
                  <Badge variant="outline" className={`gap-1 ${meta.className}`}>
                    <Icon className="size-3.5" aria-hidden="true" />
                    {meta.label}
                  </Badge>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Price</span>
              <span className="text-xl font-semibold">
                {currency.format(PRODUCT.priceCents / 100)}
              </span>
            </div>

            <div
              className="flex items-center gap-2 rounded-md border p-1"
              role="group"
              aria-label="Quantity"
            >
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={decrement}
                disabled={!canDecrement}
                aria-label="Decrease quantity"
              >
                <Minus className="size-4" />
              </Button>
              <output
                className="w-8 text-center text-sm font-medium tabular-nums"
                aria-live="polite"
              >
                {quantity}
              </output>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={increment}
                disabled={!canIncrement}
                aria-label="Increase quantity"
              >
                <Plus className="size-4" />
              </Button>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between gap-3 border-t pb-4 pt-4">
          <span className="text-sm text-muted-foreground">
            Subtotal{" "}
            <span className="font-semibold text-foreground">
              {currency.format(subtotalCents / 100)}
            </span>
          </span>
          <Button onClick={handleAddToCart} className="gap-2">
            <ShoppingCart className="size-4" aria-hidden="true" />
            Add to cart
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
