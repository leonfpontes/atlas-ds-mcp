import { useState } from "react";
import { toast } from "sonner";
import {
  Leaf,
  Minus,
  Plus,
  ShoppingBasket,
  Sprout,
  WheatOff,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type DietaryTag = "vegan" | "gluten-free" | "organic";

const DIETARY_TAGS: Record<DietaryTag, { label: string; icon: LucideIcon }> = {
  vegan: { label: "Vegan", icon: Leaf },
  "gluten-free": { label: "Gluten free", icon: WheatOff },
  organic: { label: "Organic", icon: Sprout },
};

const PRODUCT = {
  id: "fhm-sauce-0412",
  name: "Heirloom Tomato & Basil Sauce",
  producer: "Fernhill Kitchen",
  size: "500 g jar",
  description:
    "Slow-simmered heirloom tomatoes with fresh basil and cold-pressed olive oil. Made in small batches from local harvests.",
  price: 6.5,
  currency: "USD",
  stock: 12,
  tags: ["vegan", "gluten-free", "organic"] as DietaryTag[],
};

const MIN_QUANTITY = 1;

function formatPrice(value: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
}

export default function FernhillProductCard() {
  const [quantity, setQuantity] = useState(MIN_QUANTITY);
  const [inCart, setInCart] = useState(0);
  const [isAdding, setIsAdding] = useState(false);

  const remaining = PRODUCT.stock - inCart;
  const maxQuantity = Math.max(remaining, 0);
  const soldOut = remaining <= 0;
  const total = PRODUCT.price * quantity;

  const decrement = () => setQuantity((q) => Math.max(MIN_QUANTITY, q - 1));
  const increment = () => setQuantity((q) => Math.min(maxQuantity, q + 1));

  const handleAddToCart = async () => {
    if (soldOut || quantity > remaining) return;
    setIsAdding(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    const added = quantity;
    setInCart((c) => c + added);
    setQuantity(MIN_QUANTITY);
    setIsAdding(false);
    toast.success(`Added ${added} × ${PRODUCT.name}`, {
      description: `${formatPrice(PRODUCT.price * added, PRODUCT.currency)} added to your cart.`,
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="w-full max-w-sm overflow-hidden pt-0">
        <div
          className="relative flex aspect-[4/3] items-center justify-center bg-muted"
          role="img"
          aria-label={`${PRODUCT.name} product image`}
        >
          <ShoppingBasket className="size-16 text-muted-foreground" aria-hidden="true" />
          {soldOut ? (
            <Badge variant="destructive" className="absolute left-3 top-3">
              Sold out
            </Badge>
          ) : remaining <= 5 ? (
            <Badge variant="secondary" className="absolute left-3 top-3">
              Only {remaining} left
            </Badge>
          ) : null}
        </div>

        <CardHeader className="gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {PRODUCT.producer} · {PRODUCT.size}
          </p>
          <CardTitle className="text-lg leading-snug">{PRODUCT.name}</CardTitle>
          <CardDescription>{PRODUCT.description}</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <ul className="flex flex-wrap gap-2" aria-label="Dietary information">
            {PRODUCT.tags.map((tag) => {
              const { label, icon: Icon } = DIETARY_TAGS[tag];
              return (
                <li key={tag}>
                  <Badge variant="outline" className="gap-1">
                    <Icon className="size-3.5" aria-hidden="true" />
                    {label}
                  </Badge>
                </li>
              );
            })}
          </ul>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-2xl font-semibold tabular-nums">
                {formatPrice(PRODUCT.price, PRODUCT.currency)}
              </p>
              <p className="text-xs text-muted-foreground">per jar</p>
            </div>

            <div
              className="flex items-center gap-1 rounded-md border p-1"
              role="group"
              aria-label="Quantity"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={decrement}
                disabled={soldOut || quantity <= MIN_QUANTITY}
                aria-label="Decrease quantity"
              >
                <Minus className="size-4" aria-hidden="true" />
              </Button>
              <span
                className="w-8 text-center text-sm font-medium tabular-nums"
                aria-live="polite"
                aria-atomic="true"
              >
                <span className="sr-only">Quantity: </span>
                {soldOut ? 0 : quantity}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={increment}
                disabled={soldOut || quantity >= maxQuantity}
                aria-label="Increase quantity"
              >
                <Plus className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {inCart > 0 && (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {inCart} in your cart
            </p>
          )}
        </CardContent>

        <CardFooter>
          <Button
            type="button"
            className="w-full"
            onClick={handleAddToCart}
            disabled={soldOut || isAdding}
          >
            <ShoppingBasket className="size-4" aria-hidden="true" />
            {soldOut
              ? "Sold out"
              : isAdding
                ? "Adding…"
                : `Add to cart · ${formatPrice(total, PRODUCT.currency)}`}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
