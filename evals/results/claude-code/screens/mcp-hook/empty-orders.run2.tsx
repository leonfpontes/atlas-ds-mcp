import { Copy, PackageOpen } from "lucide-react"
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
const STORE_LINK = "https://fernhillmarket.example/shop"

export default function EmptyOrdersScreen() {
  async function copyStoreLink() {
    try {
      await navigator.clipboard.writeText(STORE_LINK)
      toast.success("Store link copied")
    } catch {
      toast.error("Could not copy the link. Select it below and copy it by hand.")
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">{STORE_NAME}</p>
      </header>

      <Card>
        <CardHeader className="items-center text-center">
          <PackageOpen className="size-10 text-muted-foreground" aria-hidden="true" />
          <CardTitle>No orders yet</CardTitle>
          <CardDescription>
            Orders appear here after a customer buys something through your store link.
            Until then, the list stays empty.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-2">
          <p className="text-sm font-medium text-foreground">Your store link</p>
          <p className="w-full truncate rounded-md border border-border bg-muted px-3 py-2 font-mono text-sm text-foreground">
            {STORE_LINK}
          </p>
          <p className="text-sm text-muted-foreground">
            Share it with customers so they can find your products and place their first order.
          </p>
        </CardContent>

        <CardFooter className="justify-center">
          <Button onClick={copyStoreLink}>
            <Copy />
            Copy store link
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
