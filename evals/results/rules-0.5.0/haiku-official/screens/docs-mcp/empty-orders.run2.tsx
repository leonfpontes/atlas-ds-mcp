import { ShoppingBag, Share2, Link2 } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"

const STORE_NAME = "Fernhill Market"
const STORE_URL = "https://fernhill.market/shop"

export default function OrdersPage() {
  const handleShareStoreLink = async () => {
    try {
      await navigator.clipboard.writeText(STORE_URL)
      toast.success("Store link copied")
    } catch {
      toast.error("Could not copy the link. Select the link above and copy it.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
      </header>

      <Card>
        <CardHeader>
          <ShoppingBag className="size-5 text-muted-foreground" aria-hidden="true" />
          <CardTitle>No orders yet</CardTitle>
          <CardDescription>
            Orders appear here when a customer checks out on your store. {STORE_NAME} has not
            received an order yet, so there is nothing to list. Share your store link so
            customers can find you and place their first order.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-2">
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Link2 className="size-4 text-muted-foreground" aria-hidden="true" />
            Your store link
          </p>
          <p className="rounded-md border border-border bg-muted px-3 py-2 font-mono text-sm break-all text-foreground">
            {STORE_URL}
          </p>
        </CardContent>

        <CardFooter>
          <Button onClick={handleShareStoreLink}>
            <Share2 />
            Share store link
          </Button>
        </CardFooter>
      </Card>

      <Toaster />
    </main>
  )
}
