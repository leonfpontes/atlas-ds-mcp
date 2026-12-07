import { useState } from "react"
import { Copy, Package } from "lucide-react"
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

const STORE = {
  name: "Fernhill Market",
  url: "https://fernhillmarket.example/shop",
}

const EMPTY_STATE = {
  title: "No orders yet",
  description:
    "Orders appear here after a customer completes checkout on your store. Your store has not had any completed checkouts yet, so this list is empty. Share your store link so customers can find you and place their first order.",
}

export default function EmptyOrdersScreen() {
  const [copying, setCopying] = useState(false)

  async function handleCopyStoreLink() {
    setCopying(true)
    try {
      await navigator.clipboard.writeText(STORE.url)
      toast.success("Store link copied")
    } catch {
      toast.error("Could not copy the store link. Copy it from the address above instead.")
    } finally {
      setCopying(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE.name}</p>
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
      </header>

      <Card>
        <CardHeader className="items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-md border border-border bg-muted">
            <Package className="size-6 text-muted-foreground" aria-hidden="true" />
          </div>
          <CardTitle className="pt-2 text-lg">{EMPTY_STATE.title}</CardTitle>
          <CardDescription className="max-w-prose">{EMPTY_STATE.description}</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm text-muted-foreground">Your store link</p>
          <p className="break-all font-mono text-sm text-foreground">{STORE.url}</p>
        </CardContent>

        <CardFooter className="justify-center">
          <Button onClick={handleCopyStoreLink} disabled={copying}>
            <Copy aria-hidden="true" />
            Copy store link
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
