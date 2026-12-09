import { useState } from "react"
import { ShoppingBag, Copy, Info } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import {
  Alert,
  AlertTitle,
  AlertDescription,
} from "@/components/ui/alert"

const STORE = {
  name: "Fernhill Market",
  url: "https://fernhillmarket.example/shop",
}

const ORDERS: Array<{ id: string; customer: string; total: string }> = []

const EMPTY_REASONS = [
  "Your store is new, and no customer has placed an order yet.",
  "Customers can only order after they open your store link.",
  "Orders appear here as soon as a checkout is completed.",
]

export default function EmptyOrdersScreen() {
  const [copied, setCopied] = useState(false)
  const hasOrders = ORDERS.length > 0

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(STORE.url)
      setCopied(true)
      toast.success("Store link copied", {
        description: "Paste it anywhere your customers will find it.",
      })
    } catch {
      toast.error("Could not copy the link", {
        description: "Select the link and copy it manually.",
      })
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE.name}</p>
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
      </header>

      {hasOrders ? (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {ORDERS.length} orders
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex size-12 items-center justify-center rounded-md bg-muted">
              <ShoppingBag className="size-6 text-muted-foreground" aria-hidden="true" />
            </div>
            <CardTitle className="text-lg">No orders yet</CardTitle>
            <CardDescription>
              Orders will show up here once customers start buying from{" "}
              {STORE.name}.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <Alert variant="info">
              <Info aria-hidden="true" />
              <AlertTitle>Why the list is empty</AlertTitle>
              <AlertDescription>
                <ul className="list-disc space-y-1 pl-4">
                  {EMPTY_REASONS.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>

            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">Your store link</p>
              <p className="break-all font-mono text-sm text-muted-foreground">
                {STORE.url}
              </p>
            </div>
          </CardContent>

          <CardFooter className="flex flex-wrap gap-2">
            <Button onClick={handleCopyLink}>
              <Copy aria-hidden="true" />
              {copied ? "Link copied" : "Copy store link"}
            </Button>
          </CardFooter>
        </Card>
      )}
    </main>
  )
}
