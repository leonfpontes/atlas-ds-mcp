import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "new", label: "New" },
  { value: "packing", label: "Packing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

export default function OrderFilterBar() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")
  const [date, setDate] = useState("")

  const hasFilters = query !== "" || status !== "all" || date !== ""

  function resetFilters() {
    setQuery("")
    setStatus("all")
    setDate("")
  }

  return (
    <div className="flex items-end gap-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <label htmlFor="order-search" className="text-sm font-medium text-foreground">
          Search orders
        </label>
        <Input
          id="order-search"
          type="search"
          placeholder="Order number or customer"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="flex w-44 flex-col gap-1.5">
        <label htmlFor="order-status" className="text-sm font-medium text-foreground">
          Status
        </label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger id="order-status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-44 flex-col gap-1.5">
        <label htmlFor="order-date" className="text-sm font-medium text-foreground">
          Order date
        </label>
        <Input
          id="order-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <Button
        variant="ghost"
        onClick={resetFilters}
        disabled={!hasFilters}
        className="shrink-0"
      >
        <RotateCcw />
        Reset filters
      </Button>
    </div>
  )
}
