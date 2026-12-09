import { useState } from "react"
import { CalendarDays, Plus, Tag } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

type PromotionStatus = "active" | "scheduled" | "ended"

interface Promotion {
  id: string
  name: string
  code: string
  discount: string
  startsOn: string // YYYY-MM-DD
  endsOn: string // YYYY-MM-DD
  status: PromotionStatus
}

interface NewPromotionForm {
  name: string
  code: string
  discount: string
  startsOn: string
  endsOn: string
}

const EMPTY_FORM: NewPromotionForm = {
  name: "",
  code: "",
  discount: "",
  startsOn: "",
  endsOn: "",
}

const PROMOTIONS: Promotion[] = [
  {
    id: "promo-1",
    name: "Weekend Bakery Deal",
    code: "BAKE20",
    discount: "20% off",
    startsOn: "2025-03-07",
    endsOn: "2025-03-30",
    status: "active",
  },
  {
    id: "promo-2",
    name: "Loyalty Double Points",
    code: "DOUBLEPTS",
    discount: "2x loyalty points",
    startsOn: "2025-03-01",
    endsOn: "2025-03-31",
    status: "active",
  },
  {
    id: "promo-3",
    name: "Summer Grill Sale",
    code: "GRILL25",
    discount: "25% off",
    startsOn: "2025-05-15",
    endsOn: "2025-06-15",
    status: "scheduled",
  },
  {
    id: "promo-4",
    name: "Back to School Pantry",
    code: "PANTRY10",
    discount: "$10 off $60",
    startsOn: "2025-08-18",
    endsOn: "2025-09-05",
    status: "scheduled",
  },
  {
    id: "promo-5",
    name: "Spring Produce Week",
    code: "SPRING15",
    discount: "15% off",
    startsOn: "2025-03-01",
    endsOn: "2025-03-14",
    status: "ended",
  },
  {
    id: "promo-6",
    name: "Winter Soup Savings",
    code: "SOUP5",
    discount: "$5 off soups",
    startsOn: "2025-01-06",
    endsOn: "2025-02-02",
    status: "ended",
  },
]

const STATUS_BADGE: Record<
  PromotionStatus,
  { label: string; variant: "default" | "secondary" | "outline" }
> = {
  active: { label: "Active", variant: "default" },
  scheduled: { label: "Scheduled", variant: "secondary" },
  ended: { label: "Ended", variant: "outline" },
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatDate(isoDate: string): string {
  return DATE_FORMAT.format(new Date(`${isoDate}T00:00:00`))
}

function todayIso(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}

function PromotionCard({ promotion }: { promotion: Promotion }) {
  const badge = STATUS_BADGE[promotion.status]

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle className="text-base">{promotion.name}</CardTitle>
          <CardDescription className="flex items-center gap-1.5">
            <Tag className="size-3.5" aria-hidden="true" />
            <span className="font-mono">{promotion.code}</span>
          </CardDescription>
        </div>
        <Badge variant={badge.variant}>{badge.label}</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-2xl font-semibold tracking-tight">
          {promotion.discount}
        </p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
          {formatDate(promotion.startsOn)} – {formatDate(promotion.endsOn)}
        </p>
      </CardContent>
    </Card>
  )
}

function PromotionList({
  promotions,
  emptyMessage,
}: {
  promotions: Promotion[]
  emptyMessage: string
}) {
  if (promotions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {promotions.map((promotion) => (
        <PromotionCard key={promotion.id} promotion={promotion} />
      ))}
    </div>
  )
}

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>(PROMOTIONS)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<NewPromotionForm>(EMPTY_FORM)

  const activePromotions = promotions.filter((p) => p.status === "active")
  const scheduledPromotions = promotions.filter((p) => p.status === "scheduled")
  const endedPromotions = promotions.filter((p) => p.status === "ended")

  function updateField(field: keyof NewPromotionForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function handleCancel() {
    setShowForm(false)
    setForm(EMPTY_FORM)
  }

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const name = form.name.trim()
    const code = form.code.trim().toUpperCase()
    const discount = form.discount.trim()

    if (!name || !code || !discount || !form.startsOn || !form.endsOn) {
      toast.error("Please fill in all promotion fields.")
      return
    }

    if (form.endsOn < form.startsOn) {
      toast.error("End date must be on or after the start date.")
      return
    }

    if (promotions.some((p) => p.code === code)) {
      toast.error(`The code ${code} is already in use.`)
      return
    }

    const today = todayIso()
    const status: PromotionStatus =
      form.startsOn <= today && form.endsOn >= today
        ? "active"
        : form.startsOn > today
          ? "scheduled"
          : "ended"

    const created: Promotion = {
      id: `promo-${Date.now()}`,
      name,
      code,
      discount,
      startsOn: form.startsOn,
      endsOn: form.endsOn,
      status,
    }

    setPromotions((current) => [created, ...current])
    toast.success(`"${name}" created.`)
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Promotions</h1>
          <p className="text-sm text-muted-foreground">
            Manage discounts and offers across Fernhill Market.
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="size-4" aria-hidden="true" />
            New promotion
          </Button>
        )}
      </header>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create promotion</CardTitle>
            <CardDescription>
              Promotions starting today or earlier are marked active; future
              start dates are scheduled.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleCreate}
              className="grid gap-4 sm:grid-cols-2"
              noValidate
            >
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="promo-name">Name</Label>
                <Input
                  id="promo-name"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Summer Produce Week"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="promo-code">Code</Label>
                <Input
                  id="promo-code"
                  value={form.code}
                  onChange={(e) => updateField("code", e.target.value)}
                  placeholder="e.g. SUMMER15"
                  className="font-mono uppercase"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="promo-discount">Discount</Label>
                <Input
                  id="promo-discount"
                  value={form.discount}
                  onChange={(e) => updateField("discount", e.target.value)}
                  placeholder="e.g. 15% off"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="promo-start">Starts on</Label>
                <Input
                  id="promo-start"
                  type="date"
                  value={form.startsOn}
                  onChange={(e) => updateField("startsOn", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="promo-end">Ends on</Label>
                <Input
                  id="promo-end"
                  type="date"
                  value={form.endsOn}
                  onChange={(e) => updateField("endsOn", e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button type="button" variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button type="submit">Create promotion</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">
            Active ({activePromotions.length})
          </TabsTrigger>
          <TabsTrigger value="scheduled">
            Scheduled ({scheduledPromotions.length})
          </TabsTrigger>
          <TabsTrigger value="ended">
            Ended ({endedPromotions.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <PromotionList
            promotions={activePromotions}
            emptyMessage="No promotions are running right now."
          />
        </TabsContent>
        <TabsContent value="scheduled">
          <PromotionList
            promotions={scheduledPromotions}
            emptyMessage="No upcoming promotions are scheduled."
          />
        </TabsContent>
        <TabsContent value="ended">
          <PromotionList
            promotions={endedPromotions}
            emptyMessage="No past promotions yet."
          />
        </TabsContent>
      </Tabs>
    </main>
  )
}
