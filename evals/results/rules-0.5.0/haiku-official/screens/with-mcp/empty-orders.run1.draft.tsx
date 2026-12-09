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
const STORE_LINK = "https://fernhill.market/fernhill"

export default function OrdersPage() {
  async function copyStoreLink() {
    try {
      await navigator.clipboard.writeText(STORE_LINK)
      toast.success("Store link copied")
    } catch {
      toast.error("Could not copy the link. Select it and copy it by hand.")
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
          <CardTitle className="flex items-center gap-2">
            <ShoppingBag className="size-5 text-muted-foreground" aria-hidden="true" />
            No orders yet
          </CardTitle>
          <CardDescription>
            Orders appear here when a customer checks out on your store. Nobody has
            been able to reach your store yet, so no orders have been placed. Share
            your store link to start getting orders.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <p className="truncate rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground">
            {STORE_LINK}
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
