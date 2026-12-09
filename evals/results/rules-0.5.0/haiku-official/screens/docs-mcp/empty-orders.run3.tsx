import { useState } from "react"
import { Share2, ShoppingBag } from "lucide-react"
import { Toaster } from "@/components/ui/sonner"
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
import { Input } from "@/components/ui/input"

const STORE_NAME = "Fernhill Market"
const STORE_LINK = "https://fernhill.market/fernhill-market"
const STORE_SHARE_TITLE = "Fernhill Market"
const STORE_SHARE_TEXT = "Shop with Fernhill Market"

export default function OrdersPage() {
  const orders: never[] = []
  const [copied, setCopied] = useState(false)

  async function shareStoreLink() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: STORE_SHARE_TITLE,
          text: STORE_SHARE_TEXT,
          url: STORE_LINK,
        })
        toast.success("Store link shared")
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return
        }
      }
    }

    try {
      await navigator.clipboard.writeText(STORE_LINK)
      setCopied(true)
      toast.success("Store link copied")
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Couldn't copy the link. Select it in the field and copy it by hand.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
      </header>

      {orders.length === 0 ? (
        <Card className="mx-auto w-full max-w-xl">
          <CardHeader className="items-center text-center">
            <ShoppingBag
              className="mb-2 size-10 text-muted-foreground"
              aria-hidden="true"
            />
            <CardTitle className="text-lg">No orders yet</CardTitle>
            <CardDescription className="text-balance">
              Orders show up here when a customer checks out in your store. Your
              store has not had a sale yet, so there is nothing to list. Share
              your store link so customers can find you and place their first
              order.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-2">
            <label
              htmlFor="store-link"
              className="text-sm font-medium text-foreground"
            >
              Store link
            </label>
            <Input
              id="store-link"
              readOnly
              value={STORE_LINK}
              onFocus={(event) => event.currentTarget.select()}
              className="text-muted-foreground"
            />
          </CardContent>

          <CardFooter className="justify-center">
            <Button onClick={shareStoreLink}>
              <Share2 aria-hidden="true" />
              {copied ? "Link copied" : "Share store link"}
            </Button>
          </CardFooter>
        </Card>
      ) : null}

      <Toaster />
    </main>
  )
}
