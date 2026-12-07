import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Apple,
  Carrot,
  Croissant,
  LayoutGrid,
  Milk,
  Plus,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type CategoryId = "all" | "fruit" | "vegetables" | "dairy" | "bakery" | "pantry";

type Category = {
  id: CategoryId;
  label: string;
  icon: LucideIcon;
};

type Product = {
  id: string;
  name: string;
  category: Exclude<CategoryId, "all">;
  price: number;
  unit: string;
  tag?: string;
};

const CATEGORIES: Category[] = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "fruit", label: "Fruit", icon: Apple },
  { id: "vegetables", label: "Vegetables", icon: Carrot },
  { id: "dairy", label: "Dairy", icon: Milk },
  { id: "bakery", label: "Bakery", icon: Croissant },
  { id: "pantry", label: "Pantry", icon: Wheat },
];

const PRODUCTS: Product[] = [
  { id: "p1", name: "Honeycrisp Apples", category: "fruit", price: 4.5, unit: "per kg", tag: "In season" },
  { id: "p2", name: "Ripe Bananas", category: "fruit", price: 1.9, unit: "per bunch" },
  { id: "p3", name: "Fernhill Strawberries", category: "fruit", price: 3.75, unit: "400 g punnet", tag: "Local" },
  { id: "p4", name: "Heirloom Carrots", category: "vegetables", price: 2.2, unit: "per bunch", tag: "Local" },
  { id: "p5", name: "Baby Spinach", category: "vegetables", price: 2.8, unit: "200 g bag" },
  { id: "p6", name: "Vine Tomatoes", category: "vegetables", price: 3.4, unit: "per kg" },
  { id: "p7", name: "Whole Milk", category: "dairy", price: 1.6, unit: "1 L bottle" },
  { id: "p8", name: "Aged Cheddar", category: "dairy", price: 5.9, unit: "250 g block", tag: "Staff pick" },
  { id: "p9", name: "Greek Yoghurt", category: "dairy", price: 2.95, unit: "500 g tub" },
  { id: "p10", name: "Sourdough Loaf", category: "bakery", price: 4.2, unit: "800 g loaf", tag: "Baked today" },
  { id: "p11", name: "Butter Croissants", category: "bakery", price: 3.6, unit: "pack of 4" },
  { id: "p12", name: "Rolled Oats", category: "pantry", price: 2.4, unit: "1 kg bag" },
  { id: "p13", name: "Wildflower Honey", category: "pantry", price: 6.5, unit: "340 g jar", tag: "Local" },
  { id: "p14", name: "Extra Virgin Olive Oil", category: "pantry", price: 8.9, unit: "500 ml bottle" },
];

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export default function FernhillShop() {
  const [active, setActive] = useState<CategoryId>("all");

  const counts = useMemo(() => {
    const map: Record<CategoryId, number> = {
      all: PRODUCTS.length,
      fruit: 0,
      vegetables: 0,
      dairy: 0,
      bakery: 0,
      pantry: 0,
    };
    for (const p of PRODUCTS) map[p.category] += 1;
    return map;
  }, []);

  const visible = useMemo(
    () => (active === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === active)),
    [active],
  );

  const activeLabel = CATEGORIES.find((c) => c.id === active)?.label ?? "All";

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Shop Fernhill Market</h1>
        <p className="text-sm text-muted-foreground">
          Fresh from local growers, bakers and makers.
        </p>
      </header>

      <nav aria-label="Product categories" className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ToggleGroup
          type="single"
          variant="outline"
          value={active}
          onValueChange={(value) => {
            // Keep a category selected: ignore attempts to deselect the active one
            if (value) setActive(value as CategoryId);
          }}
          className="flex w-max gap-2"
        >
          {CATEGORIES.map(({ id, label, icon: Icon }) => (
            <ToggleGroupItem
              key={id}
              value={id}
              aria-label={`${label}, ${counts[id]} products`}
              className="h-10 gap-2 rounded-full px-4 data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{label}</span>
              <span className="text-xs tabular-nums opacity-70">{counts[id]}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </nav>

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "product" : "products"}
        {active !== "all" && <> in {activeLabel}</>}
      </p>

      {visible.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">Nothing here yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Check back soon, or browse another category.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => setActive("all")}>
            Show all products
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((product) => {
            const CategoryIcon =
              CATEGORIES.find((c) => c.id === product.category)?.icon ?? LayoutGrid;
            return (
              <li key={product.id}>
                <Card className="flex h-full flex-col">
                  <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                        <CategoryIcon className="size-5" aria-hidden="true" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{product.name}</CardTitle>
                        <CardDescription>{product.unit}</CardDescription>
                      </div>
                    </div>
                    {product.tag && <Badge variant="secondary">{product.tag}</Badge>}
                  </CardHeader>
                  <CardContent className="flex-1" />
                  <CardFooter className="flex items-center justify-between">
                    <span className="text-lg font-semibold tabular-nums">
                      {currency.format(product.price)}
                    </span>
                    <Button
                      size="sm"
                      aria-label={`Add ${product.name} to basket`}
                      onClick={() => toast.success(`${product.name} added to your basket`)}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      Add
                    </Button>
                  </CardFooter>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
