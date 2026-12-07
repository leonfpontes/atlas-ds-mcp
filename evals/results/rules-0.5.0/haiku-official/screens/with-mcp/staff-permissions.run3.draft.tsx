import { useState } from "react"
import { Info } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"

type Role = "Owner" | "Manager" | "Cashier"

interface StaffMember {
  id: string
  name: string
  email: string
  role: Role
}

const ROLES: Role[] = ["Owner", "Manager", "Cashier"]

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  Owner: "Full access. Manages billing, store settings and every staff role.",
  Manager: "Manages stock, schedules and reports. Cannot change the Owner or billing.",
  Cashier: "Rings up sales and handles returns. No access to reports or staff.",
}

const INITIAL_STAFF: StaffMember[] = [
  { id: "s1", name: "Elena Marsh", email: "elena@fernhillmarket.com", role: "Owner" },
  { id: "s2", name: "Tomas Reyes", email: "tomas@fernhillmarket.com", role: "Manager" },
  { id: "s3", name: "Priya Nair", email: "priya@fernhillmarket.com", role: "Cashier" },
  { id: "s4", name: "Daniel Okafor", email: "daniel@fernhillmarket.com", role: "Cashier" },
  { id: "s5", name: "Hannah Lind", email: "hannah@fernhillmarket.com", role: "Manager" },
]

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  function changeRole(id: string, role: Role) {
    const member = staff.find((m) => m.id === id)
    if (!member || member.role === role) return
    setStaff((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)))
    toast.success(`${member.name} is now ${role}`)
  }

  return (
    <TooltipProvider>
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Staff</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market team and their roles.</p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Roles</CardTitle>
            <CardDescription>Hover or focus a role to see what it can do.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {ROLES.map((role) => (
              <Tooltip key={role}>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Info />
                    {role}
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">{ROLE_DESCRIPTIONS[role]}</TooltipContent>
              </Tooltip>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team members</CardTitle>
            <CardDescription>{staff.length} people with access to the store.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">{member.name}</TableCell>
                    <TableCell className="text-muted-foreground">{member.email}</TableCell>
                    <TableCell>
                      <Select
                        value={member.role}
                        onValueChange={(value) => changeRole(member.id, value as Role)}
                      >
                        <SelectTrigger aria-label={`Role for ${member.name}`} className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLES.map((role) => (
                            <SelectItem key={role} value={role}>
                              {role}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
      <Toaster />
    </TooltipProvider>
  )
}