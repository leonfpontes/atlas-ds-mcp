import { Copy, Info, Share2, ShoppingBag } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const STORE_NAME = "Fernhill Market"
const STORE_URL = "https://fernhill.market/shop"

const WHY_EMPTY_STEPS = [
  "Your store is live, but no customer has completed a checkout yet.",
  "An order is created when a shopper pays through your store link.",
  "Once the first order comes in, it appears in this list.",
]

async function copyStoreLink() {
  try {
    await navigator.clipboard.writeText(STORE_URL)
    toast.success("Store link copied")
  } catch {
    toast.error("Could not copy the link. Select it in the field and copy it by hand.")
  }
}

async function shareStoreLink() {
  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await navigator.share({ title: STORE_NAME, url: STORE_URL })
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return
      await copyStoreLink()
    }
    return
  }
  await copyStoreLink()
}

export default function OrdersEmptyPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6 md:p-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">
          {STORE_NAME} orders from customers show up here.
        </p>
      </header>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <ShoppingBag className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <CardTitle>No orders yet</CardTitle>
              <CardDescription>
                The list is empty because no customer has placed an order in {STORE_NAME} so far.
              </CardDescription>
            </div>
          </div>
          <CardAction>
            <Info className="size-4 text-info" aria-hidden="true" />
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-foreground">Why it is empty</h2>
            <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-muted-foreground">
              {WHY_EMPTY_STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="store-link" className="text-sm font-medium text-foreground">
              Your store link
            </label>
            <div className="flex items-center gap-2">
              <Input
                id="store-link"
                type="url"
                readOnly
                value={STORE_URL}
                onFocus={(event) => event.currentTarget.select()}
                className="font-mono text-sm"
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label="Copy store link"
                onClick={copyStoreLink}
              >
                <Copy aria-hidden="true" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Share this link with customers. Their orders will appear here.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Shoppers who open the link can browse and check out.
          </p>
          <Button onClick={shareStoreLink}>
            <Share2 aria-hidden="true" />
            Share store link
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
