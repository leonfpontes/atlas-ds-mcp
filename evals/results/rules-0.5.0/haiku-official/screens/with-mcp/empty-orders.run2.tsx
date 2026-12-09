import { ShoppingBag, Share2 } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Toaster } from "@/components/ui/sonner"

const STORE_NAME = "Fernhill Market"
const STORE_URL = "https://fernhill.market/store/fernhill"

async function shareStoreLink() {
  try {
    if ("share" in navigator) {
      await navigator.share({ title: STORE_NAME, url: STORE_URL })
      return
    }
    await navigator.clipboard.writeText(STORE_URL)
    toast.success("Store link copied")
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return
    toast.error("Could not share the link. Copy it from the field instead.")
  }
}

export default function OrdersPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <Toaster />

      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
      </header>

      <Card>
        <CardHeader>
          <ShoppingBag className="size-6 text-muted-foreground" aria-hidden="true" />
          <CardTitle>No orders yet</CardTitle>
          <CardDescription>
            Orders appear here after a customer completes checkout on your store.
            Your store is live, but no one has bought anything yet. Customers find
            your products through your store link.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-2">
          <label htmlFor="store-link" className="text-sm font-medium text-foreground">
            Store link
          </label>
          <Input id="store-link" type="url" readOnly value={STORE_URL} />
        </CardContent>

        <CardFooter>
          <Button onClick={shareStoreLink}>
            <Share2 data-icon="inline-start" />
            Share store link
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
