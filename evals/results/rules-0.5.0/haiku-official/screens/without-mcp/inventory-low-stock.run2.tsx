import { useMemo, useState } from "react";
import { AlertTriangle, Package } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  onHand: number;
  reorderPoint: number;
  location: string;
};

const PRODUCTS: Product[] = [
  {
    id: "p-1001",
    sku: "PRD-0142",
    name: "Organic Whole Milk 1L",
    category: "Dairy",
    unit: "bottle",
    onHand: 36,
    reorderPoint: 20,
    location: "Cooler A-2",
  },
  {
    id: "p-1002",
    sku: "PRD-0177",
    name: "Free-Range Eggs (12 pack)",
    category: "Dairy",
    unit: "carton",
    onHand: 8,
    reorderPoint: 15,
    location: "Cooler A-4",
  },
  {
    id: "p-1003",
    sku: "PRD-0209",
    name: "Sourdough Loaf",
    category: "Bakery",
    unit: "loaf",
    onHand: 14,
    reorderPoint: 10,
    location: "Bakery Shelf 1",
  },
  {
    id: "p-1004",
    sku: "PRD-0231",
    name: "Croissant (box of 6)",
    category: "Bakery",
    unit: "box",
    onHand: 4,
    reorderPoint: 12,
    location: "Bakery Shelf 2",
  },
  {
    id: "p-1005",
    sku: "PRD-0318",
    name: "Gala Apples 1kg",
    category: "Produce",
    unit: "bag",
    onHand: 22,
    reorderPoint: 18,
    location: "Produce Bin 3",
  },
  {
    id: "p-1006",
    sku: "PRD-0325",
    name: "Baby Spinach 200g",
    category: "Produce",
    unit: "bag",
    onHand: 5,
    reorderPoint: 12,
    location: "Produce Bin 5",
  },
  {
    id: "p-1007",
    sku: "PRD-0410",
    name: "Sparkling Water 6x500ml",
    category: "Beverages",
    unit: "pack",
    onHand: 41,
    reorderPoint: 25,
    location: "Aisle 4-B",
  },
  {
    id: "p-1008",
    sku: "PRD-0426",
    name: "Cold Brew Coffee 350ml",
    category: "Beverages",
    unit: "can",
    onHand: 9,
    reorderPoint: 12,
    location: "Cooler B-1",
  },
  {
    id: "p-1009",
    sku: "PRD-0502",
    name: "Extra Virgin Olive Oil 500ml",
    category: "Pantry",
    unit: "bottle",
    onHand: 30,
    reorderPoint: 10,
    location: "Aisle 2-A",
  },
  {
    id: "p-1010",
    sku: "PRD-0519",
    name: "Rolled Oats 1kg",
    category: "Pantry",
    unit: "bag",
    onHand: 11,
    reorderPoint: 8,
    location: "Aisle 2-C",
  },
];

const ALL_CATEGORIES = "all";

export default function InventoryScreen() {
  const [category, setCategory] = useState<string>(ALL_CATEGORIES);

  const categories = useMemo(
    () => Array.from(new Set(PRODUCTS.map((p) => p.category))).sort(),
    []
  );

  const visibleProducts = useMemo(
    () =>
      category === ALL_CATEGORIES
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === category),
    [category]
  );

  const lowStockCount = useMemo(
    () => PRODUCTS.filter((p) => p.onHand <= p.reorderPoint).length,
    []
  );

  const handleReorder = (product: Product) => {
    toast.success(`Reorder requested for ${product.name}`);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Inventory
        </h1>
        <p className="text-sm text-muted-foreground">
          Fernhill Market stock levels across all departments.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total products
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Package className="size-4 text-muted-foreground" aria-hidden="true" />
            <span className="text-2xl font-semibold">{PRODUCTS.length}</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Below reorder point
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <AlertTriangle
              className="size-4 text-destructive"
              aria-hidden="true"
            />
            <span className="text-2xl font-semibold text-destructive">
              {lowStockCount}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-semibold">{categories.length}</span>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <label
            htmlFor="category-filter"
            className="text-sm font-medium text-foreground"
          >
            Category
          </label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="category-filter" className="w-[200px]">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Showing {visibleProducts.length} of {PRODUCTS.length} products
        </p>
      </div>

      <div className="rounded-md border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-right">On hand</TableHead>
              <TableHead className="text-right">Reorder point</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleProducts.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-8 text-center text-muted-foreground"
                >
                  No products in this category.
                </TableCell>
              </TableRow>
            )}
            {visibleProducts.map((product) => {
              const isLow = product.onHand <= product.reorderPoint;
              return (
                <TableRow
                  key={product.id}
                  className={isLow ? "bg-destructive/5" : undefined}
                >
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {product.sku}
                  </TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {product.location}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {product.onHand} {product.unit}
                    {product.onHand !== 1 ? "s" : ""}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {product.reorderPoint}
                  </TableCell>
                  <TableCell>
                    {isLow ? (
                      <Badge variant="destructive" className="gap-1">
                        <AlertTriangle className="size-3" aria-hidden="true" />
                        Below reorder point
                      </Badge>
                    ) : (
                      <Badge variant="secondary">In stock</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant={isLow ? "default" : "outline"}
                      onClick={() => handleReorder(product)}
                    >
                      Reorder
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
