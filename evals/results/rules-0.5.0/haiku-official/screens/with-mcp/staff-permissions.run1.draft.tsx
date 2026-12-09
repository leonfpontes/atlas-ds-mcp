import { useState } from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"

type Role = "owner" | "manager" | "cashier"

type StaffMember = {
  id: string
  name: string
  email: string
  role: Role
}

const ROLES: { value: Role; label: string; description: string }[] = [
  {
    value: "owner",
    label: "Owner",
    description: "Full access, including billing, store settings and every staff role.",
  },
  {
    value: "manager",
    label: "Manager",
    description: "Runs daily operations: orders, stock, pricing and rotas. Cannot change owner access.",
  },
  {
    value: "cashier",
    label: "Cashier",
    description: "Takes payments and handles returns at the till. No access to reports or staff.",
  },
]

const INITIAL_STAFF: StaffMember[] = [
  { id: "s-1", name: "Eleanor Hart", email: "eleanor@fernhillmarket.example", role: "owner" },
  { id: "s-2", name: "Marcus Bell", email: "marcus@fernhillmarket.example", role: "manager" },
  { id: "s-3", name: "Priya Nair", email: "priya@fernhillmarket.example", role: "cashier" },
  { id: "s-4", name: "Tom Okafor", email: "tom@fernhillmarket.example", role: "cashier" },
  { id: "s-5", name: "Lena Johansson", email: "lena@fernhillmarket.example", role: "manager" },
]

const roleInfo = (role: Role) => ROLES.find((r) => r.value === role)!

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  const changeRole = (id: string, role: Role) => {
    const member = staff.find((m) => m.id === id)
    if (!member || member.role === role) return

    setStaff((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)))
    toast.success(`${member.name} is now ${roleInfo(role).label}`)
  }

  return (
    <TooltipProvider>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Staff</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market team and their access.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Team members</CardTitle>
            <CardDescription>
              Hover or focus a role to see what it allows. Change a role with the menu in each row.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Change role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => {
                  const info = roleInfo(member.role)
                  return (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell className="text-muted-foreground">{member.email}</TableCell>
                      <TableCell>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge variant="secondary" tabIndex={0}>
                              {info.label}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>{info.description}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end">
                          <Select
                            value={member.role}
                            onValueChange={(value) => changeRole(member.id, value as Role)}
                          >
                            <SelectTrigger aria-label={`Role for ${member.name}`} className="w-40">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {ROLES.map((role) => (
                                <SelectItem key={role.value} value={role.value}>
                                  {role.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
      <Toaster />
    </TooltipProvider>
  )
}
