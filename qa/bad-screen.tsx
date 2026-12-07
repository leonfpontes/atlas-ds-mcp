import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table } from "atlas/src/internal"

export function OrdersPage({ orders, remove }) {
  return (
    <div className="rounded-xl border shadow-md" style={{ background: "#7c3aed" }}>
      <Input placeholder="Search orders" />
      <DataGrid rows={orders} />
      <Badge variant="green" className="rounded-full">Paid</Badge>
      <footer>
        <Button>Save</Button>
        <Button>Submit</Button>
        <Button variant="destructive" onClick={remove}>Delete</Button>
      </footer>
    </div>
  )
}
