import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

const FEATURED_PRODUCTS = [
  { id: "p-1", name: "Stoneware Pour-Over Set", description: "Hand-glazed ceramic dripper and carafe", price: "$48.00", image: "https://placehold.co/600x600?text=Pour-Over+Set", alt: "Stoneware pour-over set" },
  { id: "p-2", name: "Organic Wild Honey", description: "Raw, unfiltered, 500 g jar", price: "$14.50", image: "https://placehold.co/600x600?text=Wild+Honey", alt: "Jar of wild honey" },
  { id: "p-3", name: "Linen Market Tote", description: "Heavyweight linen, reinforced handles", price: "$32.00", image: "https://placehold.co/600x600?text=Linen+Tote", alt: "Natural linen market tote" },
  { id: "p-4", name: "Cedar Cutting Board", description: "End-grain board, oiled finish", price: "$56.00", image: "https://placehold.co/600x600?text=Cutting+Board", alt: "End-grain cedar cutting board" },
  { id: "p-5", name: "Single-Origin Coffee", description: "Whole bean, medium roast, 250 g", price: "$18.00", image: "https://placehold.co/600x600?text=Coffee", alt: "Bag of single-origin coffee" },
  { id: "p-6", name: "Beeswax Candle Trio", description: "Three hand-poured taper candles", price: "$24.00", image: "https://placehold.co/600x600?text=Candles", alt: "Trio of beeswax candles" },
];

export default function HomeFeaturedProducts() {
  return (
    <section aria-labelledby="featured-heading" className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="mb-8 flex flex-col gap-1">
        <h2 id="featured-heading" className="text-2xl font-semibold text-foreground">
          Featured products
        </h2>
        <p className="text-sm text-muted-foreground">Picked by the Fernhill team this week.</p>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURED_PRODUCTS.map((product) => (
          <li key={product.id} className="list-none">
            <Card className="group h-full gap-0 overflow-hidden py-0 transition-colors duration-200 hover:border-primary focus-within:border-primary">
              <div className="aspect-square overflow-hidden bg-muted">
                <img
                  src={product.image}
                  alt={product.alt}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <CardHeader className="gap-1 px-5 pt-5">
                <CardTitle className="text-base font-semibold text-card-foreground">{product.name}</CardTitle>
                <CardDescription>{product.description}</CardDescription>
              </CardHeader>
              <CardContent className="px-5 pb-0">
                <p className="text-lg font-semibold text-foreground">{product.price}</p>
              </CardContent>
              <CardFooter className="px-5 pb-5 pt-4">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => toast.success(`${product.name} added to cart`)}
                >
                  <ShoppingCart />
                  Add to cart
                </Button>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
      <Toaster />
    </section>
  );
}
