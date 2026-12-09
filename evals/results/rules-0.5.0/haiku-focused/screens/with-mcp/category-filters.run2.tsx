import { useMemo, useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const CATEGORIES = ["Fruit", "Vegetables", "Dairy", "Bakery", "Pantry"] as const

type Category = (typeof CATEGORIES)[number]

type Product = {
  id: string
  name: string
  category: Category
  origin: string
  price: string
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Gala apples", category: "Fruit", origin: "Fernhill Orchard", price: "$4.50 / kg" },
  { id: "p2", name: "Blood oranges", category: "Fruit", origin: "Riverside Groves", price: "$6.00 / kg" },
  { id: "p3", name: "Ripe bananas", category: "Fruit", origin: "Coastal Farms", price: "$2.80 / kg" },
  { id: "p4", name: "Heirloom tomatoes", category: "Vegetables", origin: "Fernhill Garden", price: "$5.20 / kg" },
  { id: "p5", name: "Curly kale", category: "Vegetables", origin: "Valley Greens", price: "$3.90 / bunch" },
  { id: "p6", name: "Carrots", category: "Vegetables", origin: "Fernhill Garden", price: "$2.40 / kg" },
  { id: "p7", name: "Whole milk", category: "Dairy", origin: "Hill Creek Dairy", price: "$2.10 / 1 L" },
  { id: "p8", name: "Aged cheddar", category: "Dairy", origin: "Hill Creek Dairy", price: "$8.75 / 250 g" },
  { id: "p9", name: "Natural yoghurt", category: "Dairy", origin: "Oak Lane Farm", price: "$3.30 / 500 g" },
  { id: "p10", name: "Sourdough loaf", category: "Bakery", origin: "Fernhill Bakehouse", price: "$5.50 / 800 g" },
  { id: "p11", name: "Cinnamon buns", category: "Bakery", origin: "Fernhill Bakehouse", price: "$4.20 / 4 pack" },
  { id: "p12", name: "Rolled oats", category: "Pantry", origin: "Northfield Mill", price: "$3.10 / 1 kg" },
  { id: "p13", name: "Wildflower honey", category: "Pantry", origin: "Fernhill Apiary", price: "$9.40 / 375 g" },
]

export default function ShopPage() {
  const [category, setCategory] = useState<Category>("Fruit")

  const products = useMemo(
    () => PRODUCTS.filter((product) => product.category === category),
    [category],
  )

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Fernhill Market</h1>
        <p className="text-sm text-muted-foreground">Shop by category</p>
      </header>

      <div className="overflow-x-auto pb-1">
        <ToggleGroup
          type="single"
          variant="outline"
          value={category}
          onValueChange={(value) => {
            if (value) setCategory(value as Category)
          }}
          aria-label="Product category"
          className="w-max"
        >
          {CATEGORIES.map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{category}</CardTitle>
          <CardDescription aria-live="polite">
            {products.length} {products.length === 1 ? "product" : "products"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Origin</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.origin}</TableCell>
                  <TableCell className="text-right">{product.price}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  )
}
