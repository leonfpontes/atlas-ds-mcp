import { useState } from "react"
import { CircleCheck, CircleX, Clock, Crown, Mail, MapPin, Phone, Truck } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"

type OrderStatus = "delivered" | "shipped" | "packing" | "refunded"

const CUSTOMER = {
  name: "Amara Lindqvist",
  id: "FM-20481",
  tier: "Gold",
  memberSince: "March 2019",
  email: "amara.lindqvist@example.com",
  phone: "+1 (555) 014-2290",
  address: "218 Alder Street, Apt 4B, Portland, OR 97209",
  points: 3250,
  nextTier: "Platinum",
  nextTierPoints: 4000,
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "success" | "info" | "warning" | "destructive"; icon: typeof CircleCheck }
> = {
  delivered: { label: "Delivered", variant: "success", icon: CircleCheck },
  shipped: { label: "Shipped", variant: "info", icon: Truck },
  packing: { label: "Packing", variant: "warning", icon: Clock },
  refunded: { label: "Refunded", variant: "destructive", icon: CircleX },
}

const RECENT_ORDERS: {
  number: string
  date: string
  items: number
  total: string
  status: OrderStatus
}[] = [
  { number: "#1051", date: "14 Jun 2025", items: 6, total: "$96.40", status: "packing" },
  { number: "#1048", date: "09 Jun 2025", items: 3, total: "$41.75", status: "shipped" },
  { number: "#1044", date: "02 Jun 2025", items: 9, total: "$128.10", status: "delivered" },
  { number: "#1042", date: "28 May 2025", items: 2, total: "$84.00", status: "delivered" },
  { number: "#1039", date: "19 May 2025", items: 4, total: "$57.20", status: "refunded" },
  { number: "#1035", date: "11 May 2025", items: 5, total: "$73.85", status: "delivered" },
  { number: "#1031", date: "03 May 2025", items: 1, total: "$18.50", status: "delivered" },
  { number: "#1028", date: "25 Apr 2025", items: 7, total: "$110.30", status: "delivered" },
  { number: "#1024", date: "12 Apr 2025", items: 3, total: "$39.95", status: "delivered" },
  { number: "#1019", date: "30 Mar 2025", items: 8, total: "$142.60", status: "delivered" },
]

const INITIAL_NOTE = "Prefers delivery before 10:00. Asked for a callback about the refund on #1039."

export default function CustomerProfilePage() {
  const [note, setNote] = useState(INITIAL_NOTE)
  const [savedNote, setSavedNote] = useState(INITIAL_NOTE)

  const pointsPercent = Math.round((CUSTOMER.points / CUSTOMER.nextTierPoints) * 100)
  const pointsToNext = CUSTOMER.nextTierPoints - CUSTOMER.points
  const noteChanged = note !== savedNote
  const noteEmpty = note.trim() === ""

  function handleSaveNote() {
    setSavedNote(note.trim())
    setNote(note.trim())
    toast.success("Note saved to customer profile")
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-2 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Customers / {CUSTOMER.id}</p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight">{CUSTOMER.name}</h1>
              <Badge variant="info">
                <Crown aria-hidden="true" />
                {CUSTOMER.tier} member
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Customer since {CUSTOMER.memberSince} · Support profile
            </p>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact details</CardTitle>
                <CardDescription>As saved on the account</CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="flex flex-col gap-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="flex flex-col">
                      <dt className="text-muted-foreground">Email</dt>
                      <dd className="break-all">{CUSTOMER.email}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="flex flex-col">
                      <dt className="text-muted-foreground">Phone</dt>
                      <dd>{CUSTOMER.phone}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="flex flex-col">
                      <dt className="text-muted-foreground">Delivery address</dt>
                      <dd>{CUSTOMER.address}</dd>
                    </div>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Loyalty tier</CardTitle>
                <CardDescription>
                  {CUSTOMER.tier} with {CUSTOMER.points.toLocaleString("en-US")} points
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Progress
                  value={pointsPercent}
                  variant="neutral"
                  aria-label={`${pointsPercent}% of the way to ${CUSTOMER.nextTier}`}
                />
                <p className="text-sm text-muted-foreground">
                  {pointsPercent}% of the way to {CUSTOMER.nextTier}. {pointsToNext.toLocaleString("en-US")} points to go.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Last 10 orders</CardTitle>
                <CardDescription>Most recent first</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Items</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {RECENT_ORDERS.map((order) => {
                        const meta = STATUS_META[order.status]
                        const StatusIcon = meta.icon
                        return (
                          <TableRow key={order.number}>
                            <TableCell className="font-medium">{order.number}</TableCell>
                            <TableCell className="text-muted-foreground">{order.date}</TableCell>
                            <TableCell>
                              <Badge variant={meta.variant}>
                                <StatusIcon aria-hidden="true" />
                                {meta.label}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">{order.items}</TableCell>
                            <TableCell className="text-right">{order.total}</TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Internal note</CardTitle>
                <CardDescription>Visible to the support team only. Customers never see this.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <label htmlFor="internal-note" className="text-sm font-medium">
                  Note for the team
                </label>
                <Textarea
                  id="internal-note"
                  aria-describedby="internal-note-hint"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="For example: customer prefers SMS over email"
                />
                <p id="internal-note-hint" className="text-sm text-muted-foreground">
                  {noteChanged ? "You have unsaved changes." : "All changes are saved."}
                </p>
              </CardContent>
              <CardFooter className="justify-end gap-2">
                <Button variant="outline" onClick={() => setNote(savedNote)} disabled={!noteChanged}>
                  Discard changes
                </Button>
                <Button onClick={handleSaveNote} disabled={!noteChanged || noteEmpty}>
                  Save note
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
      <Toaster />
    </main>
  )
}
