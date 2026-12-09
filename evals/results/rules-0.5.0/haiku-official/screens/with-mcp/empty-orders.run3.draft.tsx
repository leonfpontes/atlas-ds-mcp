import { Copy, ShoppingBag } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const STORE_NAME = "Fernhill Market"
const STORE_URL = "https://fernhill.market/store"

export default function OrdersPage() {
  async function copyStoreLink() {
    try {
      await navigator.clipboard.writeText(STORE_URL)
      toast.success("Store link copied")
    } catch {
      toast.error("Could not copy the link. Select it and copy it by hand.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>No orders yet</CardTitle>
          <CardDescription>
            Orders appear here when a customer places one in your store. Your
            store has not received any orders so far, so the list is empty.
            Customers can only find your store if they have the link, so share
            it with them to get your first order.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <p className="text-sm text-muted-foreground">Your store link</p>
          <p className="mt-1 break-all rounded-md bg-muted px-3 py-2 font-mono text-sm text-foreground">
            {STORE_URL}
          </p>
        </CardContent>

        <CardFooter>
          <Button onClick={copyStoreLink}>
            <Copy />
            Copy store link
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
