import { useState } from "react"
import { Copy, Link as LinkIcon, PackageOpen, Share2, Store } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const STORE_NAME = "Fernhill Market"
const STORE_URL = "https://fernhillmarket.com/shop"
const STORE_SHARE_TEXT = `Shop ${STORE_NAME} online: ${STORE_URL}`

const TIPS = [
  {
    title: "Post your link on social media",
    description: "Add it to your bio and share it with people who already know your products.",
  },
  {
    title: "Add it to your email signature",
    description: "Everyone who gets an email from you can find the store in one click.",
  },
  {
    title: "Print it on packaging or receipts",
    description: "Customers who buy in person can keep coming back to order online.",
  },
]

export default function OrdersPage() {
  const [isSharing, setIsSharing] = useState(false)

  async function handleShareStore() {
    setIsSharing(true)
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: STORE_NAME,
          text: STORE_SHARE_TEXT,
          url: STORE_URL,
        })
        toast.success("Store link shared")
      } else {
        await navigator.clipboard.writeText(STORE_URL)
        toast.success("Store link copied to clipboard")
      }
    } catch (error) {
      // The user cancelling the native share sheet rejects with AbortError; that is not a failure.
      if (error instanceof DOMException && error.name === "AbortError") {
        return
      }
      toast.error("Could not share the store link. Try copying it instead.")
    } finally {
      setIsSharing(false)
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(STORE_URL)
      toast.success("Store link copied to clipboard")
    } catch {
      toast.error("Could not copy the link. Select it and copy manually.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
      </header>

      <Card>
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-14 items-center justify-center rounded-full bg-muted">
            <PackageOpen className="size-7 text-muted-foreground" aria-hidden="true" />
          </div>
          <CardTitle className="text-xl">No orders yet</CardTitle>
          <CardDescription className="max-w-md">
            Orders appear here after a customer completes checkout on your store. Your store
            hasn&apos;t had any purchases yet, so this list is empty. Sharing your store link is
            the fastest way to bring in your first customers.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-4 pb-8">
          <div className="flex w-full max-w-md items-center gap-2 rounded-md border bg-muted/40 px-3 py-2">
            <LinkIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="truncate text-sm">{STORE_URL}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button onClick={handleShareStore} disabled={isSharing}>
              <Share2 className="size-4" aria-hidden="true" />
              Share store link
            </Button>
            <Button variant="outline" onClick={handleCopyLink}>
              <Copy className="size-4" aria-hidden="true" />
              Copy link
            </Button>
          </div>
        </CardContent>
      </Card>

      <section aria-labelledby="ways-to-get-orders" className="flex flex-col gap-3">
        <h2 id="ways-to-get-orders" className="text-base font-medium">
          Ways to get your first orders
        </h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {TIPS.map((tip) => (
            <li key={tip.title}>
              <Card className="h-full">
                <CardContent className="flex flex-col gap-2 pt-6">
                  <Store className="size-5 text-muted-foreground" aria-hidden="true" />
                  <p className="text-sm font-medium">{tip.title}</p>
                  <p className="text-sm text-muted-foreground">{tip.description}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
