import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Apple,
  ArrowRight,
  Carrot,
  Check,
  Cherry,
  Croissant,
  Egg,
  Grape,
  Milk,
  ShoppingBasket,
  Wheat,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type Product = {
  id: string;
  name: string;
  producer: string;
  price: number;
  unit: string;
  tag?: string;
  icon: LucideIcon;
};

const FEATURED_PRODUCTS: Product[] = [
  {
    id: "heirloom-tomatoes",
    name: "Heirloom Tomatoes",
    producer: "Willow Creek Farm",
    price: 4.5,
    unit: "per lb",
    tag: "Seasonal",
    icon: Cherry,
  },
  {
    id: "country-sourdough",
    name: "Country Sourdough Loaf",
    producer: "Fernhill Bakehouse",
    price: 7.25,
    unit: "each",
    tag: "Baked today",
    icon: Croissant,
  },
  {
    id: "pasture-eggs",
    name: "Pasture-Raised Eggs",
    producer: "Hollow Oak Hens",
    price: 6.0,
    unit: "dozen",
    icon: Egg,
  },
  {
    id: "honeycrisp-apples",
    name: "Honeycrisp Apples",
    producer: "Ridgeview Orchard",
    price: 3.75,
    unit: "per lb",
    tag: "Organic",
    icon: Apple,
  },
  {
    id: "rainbow-carrots",
    name: "Rainbow Carrots",
    producer: "Little Brook Gardens",
    price: 3.25,
    unit: "bunch",
    tag: "Organic",
    icon: Carrot,
  },
  {
    id: "whole-milk",
    name: "Cream-Top Whole Milk",
    producer: "Maple Hill Dairy",
    price: 5.5,
    unit: "half gallon",
    icon: Milk,
  },
  {
    id: "concord-grapes",
    name: "Concord Grapes",
    producer: "Ridgeview Orchard",
    price: 4.95,
    unit: "per lb",
    tag: "Seasonal",
    icon: Grape,
  },
  {
    id: "stone-ground-flour",
    name: "Stone-Ground Spelt Flour",
    producer: "Old Mill Grains",
    price: 8.0,
    unit: "2 lb bag",
    icon: Wheat,
  },
];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const ADDED_FEEDBACK_MS = 1600;

export default function FeaturedProducts() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [recentlyAdded, setRecentlyAdded] = useState<Record<string, boolean>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    const active = timers.current;
    return () => {
      Object.values(active).forEach(clearTimeout);
    };
  }, []);

  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  function handleAddToCart(product: Product) {
    const nextQty = (cart[product.id] ?? 0) + 1;
    setCart((prev) => ({ ...prev, [product.id]: (prev[product.id] ?? 0) + 1 }));
    setRecentlyAdded((prev) => ({ ...prev, [product.id]: true }));

    if (timers.current[product.id]) clearTimeout(timers.current[product.id]);
    timers.current[product.id] = setTimeout(() => {
      setRecentlyAdded((prev) => ({ ...prev, [product.id]: false }));
    }, ADDED_FEEDBACK_MS);

    toast.success(`${product.name} added to cart`, {
      description:
        nextQty > 1
          ? `${nextQty} in your cart · ${currency.format(product.price)} ${product.unit}`
          : `${currency.format(product.price)} ${product.unit}`,
    });
  }

  return (
    <section
      aria-labelledby="featured-heading"
      className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-primary">Fresh this week</p>
          <h2
            id="featured-heading"
            className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            Featured at Fernhill Market
          </h2>
          <p className="text-muted-foreground">
            Hand-picked from our local growers, bakers and makers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm text-muted-foreground"
            aria-live="polite"
          >
            <ShoppingBasket className="size-4" aria-hidden="true" />
            <span>
              <span className="font-medium text-foreground">{cartCount}</span>{" "}
              {cartCount === 1 ? "item" : "items"} in cart
            </span>
          </div>
          <Button variant="ghost" asChild>
            <a href="/shop">
              View all
              <ArrowRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURED_PRODUCTS.map((product) => {
          const Icon = product.icon;
          const added = recentlyAdded[product.id];
          const qty = cart[product.id] ?? 0;

          return (
            <li key={product.id}>
              <Card className="group h-full gap-0 overflow-hidden py-0 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-within:border-primary/40 focus-within:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <div
                  role="img"
                  aria-label={`Photo of ${product.name}`}
                  className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-muted"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/40 opacity-60 transition-opacity duration-300 group-hover:opacity-100" />
                  <Icon
                    className="relative size-16 text-muted-foreground transition-transform duration-300 group-hover:scale-110 group-hover:text-primary motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                  {product.tag && (
                    <Badge variant="secondary" className="absolute left-3 top-3">
                      {product.tag}
                    </Badge>
                  )}
                  {qty > 0 && (
                    <Badge className="absolute right-3 top-3" aria-label={`${qty} in cart`}>
                      {qty} in cart
                    </Badge>
                  )}
                </div>

                <CardContent className="flex flex-1 flex-col gap-1 px-4 pt-4">
                  <p className="text-xs text-muted-foreground">{product.producer}</p>
                  <h3 className="font-medium leading-snug text-foreground">
                    {product.name}
                  </h3>
                  <p className="mt-auto pt-2">
                    <span className="text-lg font-semibold text-foreground">
                      {currency.format(product.price)}
                    </span>{" "}
                    <span className="text-sm text-muted-foreground">{product.unit}</span>
                  </p>
                </CardContent>

                <CardFooter className="px-4 pb-4 pt-3">
                  <Button
                    className="w-full"
                    variant={added ? "secondary" : "default"}
                    onClick={() => handleAddToCart(product)}
                    aria-label={`Add ${product.name} to cart`}
                  >
                    {added ? (
                      <>
                        <Check aria-hidden="true" />
                        Added
                      </>
                    ) : (
                      <>
                        <ShoppingBasket aria-hidden="true" />
                        Add to cart
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
