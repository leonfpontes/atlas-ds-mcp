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

const STORE = {
  name: "Fernhill Market",
  link: "https://fernhillmarket.example/shop",
  orderCount: 0,
}

const EMPTY_STATE = {
  title: "No orders yet",
  description:
    "Orders appear here after a customer places one through your store link. Nobody has bought anything yet, so the list is empty.",
  hint: "Share your store link with customers to receive your first order.",
}

export default function EmptyOrdersScreen() {
  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(STORE.link)
      toast.success("Store link copied")
    } catch {
      toast.error("Could not copy the link. Select it below and copy it by hand.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 bg-background p-6 text-foreground">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{STORE.name}</p>
        <h1 className="text-2xl font-semibold">Orders</h1>
        <p className="text-sm text-muted-foreground">
          {STORE.orderCount} orders in total
        </p>
      </header>

      <Card>
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-md bg-muted">
            <ShoppingBag className="size-6 text-muted-foreground" aria-hidden="true" />
          </div>
          <CardTitle>{EMPTY_STATE.title}</CardTitle>
          <CardDescription>{EMPTY_STATE.description}</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm text-muted-foreground">{EMPTY_STATE.hint}</p>
          <p className="break-all rounded-md border border-border bg-muted px-3 py-2 font-mono text-sm text-foreground">
            {STORE.link}
          </p>
        </CardContent>

        <CardFooter className="justify-center">
          <Button onClick={handleCopyLink}>
            <Copy aria-hidden="true" />
            Copy store link
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
