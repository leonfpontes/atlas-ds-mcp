import { useState } from "react"
import { toast } from "sonner"
import { ShoppingBag, Share2, Copy, Info, Store, Package, Link2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const STORE_NAME = "Fernhill Market"
const STORE_URL = "https://fernhillmarket.com/shop"

const EMPTY_REASONS = [
  {
    icon: Link2,
    title: "The store link hasn't been shared yet",
    description: "Customers can only find your store once they have the link. Share it with your followers, email list, or social channels.",
  },
  {
    icon: Package,
    title: "Products may not be published",
    description: "Shoppers can only buy products that are published and in stock. Make sure at least one product is live.",
  },
  {
    icon: Store,
    title: "Your store is new",
    description: "Orders show up here as soon as a customer completes checkout. New stores often take a little time to get their first sale.",
  },
]

export default function OrdersPage() {
  const [isSharing, setIsSharing] = useState(false)

  async function handleShareStoreLink() {
    setIsSharing(true)
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: STORE_NAME,
          text: `Shop ${STORE_NAME} online`,
          url: STORE_URL,
        })
        toast.success("Store link shared")
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(STORE_URL)
        toast.success("Store link copied to clipboard")
      } else {
        toast.error("Sharing isn't supported in this browser")
      }
    } catch (error) {
      // User cancelling the native share sheet throws an AbortError; don't show an error for that.
      if (error instanceof DOMException && error.name === "AbortError") {
        return
      }
      toast.error("Couldn't share the store link. Please try again.")
    } finally {
      setIsSharing(false)
    }
  }

  async function handleCopyStoreLink() {
    try {
      await navigator.clipboard.writeText(STORE_URL)
      toast.success("Store link copied to clipboard")
    } catch {
      toast.error("Couldn't copy the store link. Please try again.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-medium text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Orders</h1>
      </header>

      <Card className="items-center text-center">
        <CardHeader className="items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <ShoppingBag className="size-6 text-muted-foreground" aria-hidden="true" />
          </div>
          <CardTitle className="text-xl">No orders yet</CardTitle>
          <CardDescription className="max-w-md">
            Orders will appear here once customers start buying from your store. Until then, this list stays empty.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex w-full flex-col items-center gap-6">
          <div className="w-full max-w-md rounded-lg border bg-muted/40 p-4 text-left">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
              <Info className="size-4 text-muted-foreground" aria-hidden="true" />
              Why might this be empty?
            </div>
            <ul className="flex flex-col gap-4">
              {EMPTY_REASONS.map((reason) => {
                const Icon = reason.icon
                return (
                  <li key={reason.title} className="flex gap-3">
                    <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground">{reason.title}</span>
                      <span className="text-sm text-muted-foreground">{reason.description}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              className="sm:flex-1"
              onClick={handleShareStoreLink}
              disabled={isSharing}
            >
              <Share2 className="size-4" aria-hidden="true" />
              {isSharing ? "Sharing..." : "Share store link"}
            </Button>
            <Button
              variant="outline"
              className="sm:flex-1"
              onClick={handleCopyStoreLink}
            >
              <Copy className="size-4" aria-hidden="true" />
              Copy link
            </Button>
          </div>

          <p className="break-all text-xs text-muted-foreground">{STORE_URL}</p>
        </CardContent>
      </Card>
    </main>
  )
}
