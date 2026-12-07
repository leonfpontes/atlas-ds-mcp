import { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingBag, Share2, Copy, Check, Info } from "lucide-react"
import { toast } from "sonner"

const STORE = {
  name: "Fernhill Market",
  link: "https://fernhill.market/store",
}

const ORDERS: { id: string; customer: string; total: string; status: string }[] = []

const REASONS = [
  "Your store is live, but no customer has placed an order yet.",
  "Orders appear here as soon as a customer checks out through your store link.",
  "Sharing your link with customers is the fastest way to get your first order.",
]

export default function EmptyOrdersScreen() {
  const [copied, setCopied] = useState(false)

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(STORE.link)
      setCopied(true)
      toast.success("Store link copied", {
        description: STORE.link,
      })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Could not copy the link", {
        description: "Copy it by hand from the box below.",
      })
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
          <Badge variant="secondary">{ORDERS.length} orders</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{STORE.name}</p>
      </header>

      <Card>
        <CardHeader className="items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <ShoppingBag className="size-6" aria-hidden="true" />
          </div>
          <CardTitle className="text-lg">No orders yet</CardTitle>
          <CardDescription>
            Your store is set up, but nobody has bought anything yet.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
            {REASONS.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-foreground">Your store link</span>
            <p className="break-all rounded-md border border-border bg-muted px-3 py-2 font-mono text-sm text-foreground">
              {STORE.link}
            </p>
          </div>
        </CardContent>

        <CardFooter className="justify-center">
          <Button onClick={handleCopyLink} className="gap-2">
            {copied ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Share2 className="size-4" aria-hidden="true" />
            )}
            {copied ? "Link copied" : "Share store link"}
          </Button>
        </CardFooter>
      </Card>

      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Copy className="size-4" aria-hidden="true" />
        Tip: paste the link in your newsletter, social profiles or email signature.
      </p>
    </main>
  )
}
