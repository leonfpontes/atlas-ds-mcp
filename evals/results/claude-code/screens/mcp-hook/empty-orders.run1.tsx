import { Info, Share2, ShoppingBag } from "lucide-react"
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

const STORE = {
  name: "Fernhill Market",
  url: "https://fernhillmarket.example/shop",
}

const REASONS = [
  "No customer has checked out yet.",
  "The store link has not been shared with customers yet.",
]

export default function EmptyOrders() {
  async function shareStoreLink() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: STORE.name, url: STORE.url })
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return
        toast.error("Could not open the share menu")
      }
      return
    }

    try {
      await navigator.clipboard.writeText(STORE.url)
      toast.success("Store link copied")
    } catch {
      toast.error("Could not copy the store link")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE.name}</p>
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
      </header>

      <Card>
        <CardHeader className="items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-md bg-muted">
            <ShoppingBag className="size-6 text-muted-foreground" aria-hidden="true" />
          </div>
          <CardTitle className="text-lg">No orders yet</CardTitle>
          <CardDescription>
            Orders appear here as soon as a customer checks out in your store.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex gap-3 rounded-md bg-info-subtle p-4 text-sm text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
            <div className="flex flex-col gap-2">
              <p>The list is empty for one of these reasons:</p>
              <ul className="ml-4 flex list-disc flex-col gap-1">
                {REASONS.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={shareStoreLink}>
            <Share2 aria-hidden="true" />
            Share store link
          </Button>
          <p className="text-sm text-muted-foreground break-all">{STORE.url}</p>
        </CardFooter>
      </Card>
    </main>
  )
}
