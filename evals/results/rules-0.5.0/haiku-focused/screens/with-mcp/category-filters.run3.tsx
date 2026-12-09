import { useMemo, useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const CATEGORIES = [
  { value: "fruit", label: "Fruit" },
  { value: "vegetables", label: "Vegetables" },
  { value: "dairy", label: "Dairy" },
  { value: "bakery", label: "Bakery" },
  { value: "pantry", label: "Pantry" },
] as const

type CategoryValue = (typeof CATEGORIES)[number]["value"]

const PRODUCTS: { id: string; name: string; category: CategoryValue; unit: string; price: string }[] = [
  { id: "p1", name: "Gala apples", category: "fruit", unit: "1 kg", price: "$3.20" },
  { id: "p2", name: "Blood oranges", category: "fruit", unit: "4 pack", price: "$4.50" },
  { id: "p3", name: "Bananas", category: "fruit", unit: "1 kg", price: "$2.10" },
  { id: "p4", name: "Carrots", category: "vegetables", unit: "1 kg", price: "$1.80" },
  { id: "p5", name: "Baby spinach", category: "vegetables", unit: "200 g", price: "$2.90" },
  { id: "p6", name: "Red onions", category: "vegetables", unit: "1 kg", price: "$2.40" },
  { id: "p7", name: "Whole milk", category: "dairy", unit: "1 L", price: "$1.60" },
  { id: "p8", name: "Aged cheddar", category: "dairy", unit: "250 g", price: "$4.80" },
  { id: "p9", name: "Greek yogurt", category: "dairy", unit: "500 g", price: "$3.10" },
  { id: "p10", name: "Sourdough loaf", category: "bakery", unit: "800 g", price: "$5.00" },
  { id: "p11", name: "Cinnamon buns", category: "bakery", unit: "4 pack", price: "$4.20" },
  { id: "p12", name: "Rolled oats", category: "pantry", unit: "1 kg", price: "$2.70" },
  { id: "p13", name: "Wildflower honey", category: "pantry", unit: "340 g", price: "$6.10" },
]

export default function ShopPage() {
  const [category, setCategory] = useState<CategoryValue>("fruit")

  const activeLabel = CATEGORIES.find((c) => c.value === category)?.label ?? ""

  const products = useMemo(
    () => PRODUCTS.filter((p) => p.category === category),
    [category]
  )

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Fernhill Market</h1>
        <p className="text-sm text-muted-foreground">Shop by category</p>
      </header>

      <ToggleGroup
        type="single"
        variant="outline"
        value={category}
        onValueChange={(value: string) => {
          if (value) setCategory(value as CategoryValue)
        }}
        aria-label="Filter products by category"
        className="flex flex-wrap justify-start"
      >
        {CATEGORIES.map((c) => (
          <ToggleGroupItem key={c.value} value={c.value} aria-label={c.label}>
            {c.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <Card>
        <CardHeader>
          <CardTitle>{activeLabel}</CardTitle>
          <CardDescription>
            {products.length} {products.length === 1 ? "product" : "products"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.unit}</TableCell>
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
