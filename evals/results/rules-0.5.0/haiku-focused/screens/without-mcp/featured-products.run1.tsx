import { useState } from "react";
import { ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  reviewCount: number;
  image: string;
  badge?: string;
};

const FEATURED_PRODUCTS: Product[] = [
  {
    id: "prod-001",
    name: "Stoneware Pour-Over Set",
    description: "Hand-glazed ceramic dripper with a matching carafe.",
    price: 48,
    rating: 4.8,
    reviewCount: 124,
    image: "https://picsum.photos/seed/fernhill-pourover/800/600",
    badge: "Bestseller",
  },
  {
    id: "prod-002",
    name: "Cedar Serving Board",
    description: "Solid cedar board with a juice groove and leather loop.",
    price: 36,
    rating: 4.6,
    reviewCount: 88,
    image: "https://picsum.photos/seed/fernhill-board/800/600",
  },
  {
    id: "prod-003",
    name: "Linen Table Runner",
    description: "Washed European linen, naturally soft after every wash.",
    price: 29,
    rating: 4.7,
    reviewCount: 56,
    image: "https://picsum.photos/seed/fernhill-linen/800/600",
    badge: "New",
  },
  {
    id: "prod-004",
    name: "Beeswax Taper Candles",
    description: "Set of six slow-burning candles, hand-dipped in small batches.",
    price: 22,
    rating: 4.9,
    reviewCount: 203,
    image: "https://picsum.photos/seed/fernhill-candles/800/600",
  },
  {
    id: "prod-005",
    name: "Brass Herb Snips",
    description: "Compact garden snips with a sharpened stainless blade.",
    price: 18,
    rating: 4.5,
    reviewCount: 41,
    image: "https://picsum.photos/seed/fernhill-snips/800/600",
  },
  {
    id: "prod-006",
    name: "Woven Market Basket",
    description: "Sturdy seagrass basket sized for weekly produce runs.",
    price: 42,
    rating: 4.4,
    reviewCount: 67,
    image: "https://picsum.photos/seed/fernhill-basket/800/600",
  },
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function RatingStars({ rating, reviewCount }: { rating: number; reviewCount: number }) {
  return (
    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <div className="flex items-center" aria-label={`Rated ${rating} out of 5`}>
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            className={`size-3.5 ${
              index < Math.round(rating)
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-muted-foreground/40"
            }`}
            aria-hidden="true"
          />
        ))}
      </div>
      <span>({reviewCount})</span>
    </div>
  );
}

export default function FeaturedProducts() {
  const [cartCounts, setCartCounts] = useState<Record<string, number>>({});

  const totalItems = Object.values(cartCounts).reduce((sum, count) => sum + count, 0);

  const handleAddToCart = (product: Product) => {
    setCartCounts((previous) => ({
      ...previous,
      [product.id]: (previous[product.id] ?? 0) + 1,
    }));
    toast.success(`${product.name} added to your cart`);
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Fernhill Market
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">
            Featured Products
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          {totalItems === 0
            ? "Your cart is empty"
            : `${totalItems} ${totalItems === 1 ? "item" : "items"} in your cart`}
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURED_PRODUCTS.map((product) => {
          const quantity = cartCounts[product.id] ?? 0;

          return (
            <li key={product.id} className="list-none">
              <Card className="group flex h-full flex-col overflow-hidden py-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-within:-translate-y-1 focus-within:shadow-lg">
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  {product.badge && (
                    <Badge className="absolute left-3 top-3">{product.badge}</Badge>
                  )}
                </div>

                <CardHeader className="gap-2 px-5 pt-5">
                  <CardTitle className="text-lg font-semibold leading-snug">
                    {product.name}
                  </CardTitle>
                  <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
                </CardHeader>

                <CardContent className="flex-1 px-5">
                  <p className="text-sm text-muted-foreground">{product.description}</p>
                </CardContent>

                <CardFooter className="flex items-center justify-between gap-3 px-5 pb-5">
                  <span className="text-lg font-semibold text-foreground">
                    {currencyFormatter.format(product.price)}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => handleAddToCart(product)}
                    aria-label={`Add ${product.name} to cart`}
                    className="transition-transform duration-200 group-hover:scale-[1.03]"
                  >
                    <ShoppingCart className="size-4" aria-hidden="true" />
                    Add to cart
                    {quantity > 0 && (
                      <span className="ml-1 rounded-full bg-primary-foreground/20 px-1.5 text-xs">
                        {quantity}
                      </span>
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
