import { useState } from "react"
import { Crown, Info, Receipt, ShieldCheck, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

type Role = "Owner" | "Manager" | "Cashier"

interface StaffMember {
  id: string
  name: string
  email: string
  role: Role
}

const ROLES: Role[] = ["Owner", "Manager", "Cashier"]

const ROLE_ICONS: Record<Role, LucideIcon> = {
  Owner: Crown,
  Manager: ShieldCheck,
  Cashier: Receipt,
}

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  Owner: "Full access to the store, including billing, staff roles and settings.",
  Manager: "Runs daily operations: stock, schedules, refunds and reports.",
  Cashier: "Takes payments and runs the register. No access to reports or settings.",
}

const INITIAL_STAFF: StaffMember[] = [
  { id: "s-1", name: "Ana Lindqvist", email: "ana@fernhill.example.com", role: "Owner" },
  { id: "s-2", name: "Tomas Reyes", email: "tomas@fernhill.example.com", role: "Manager" },
  { id: "s-3", name: "Priya Shah", email: "priya@fernhill.example.com", role: "Cashier" },
  { id: "s-4", name: "Liam Okafor", email: "liam@fernhill.example.com", role: "Cashier" },
  { id: "s-5", name: "Mei Tanaka", email: "mei@fernhill.example.com", role: "Manager" },
]

function isRole(value: string): value is Role {
  return (ROLES as string[]).includes(value)
}

export default function StaffPermissionsPage() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  function changeRole(id: string, role: Role) {
    const member = staff.find((m) => m.id === id)
    if (!member || member.role === role) return

    setStaff((current) => current.map((m) => (m.id === id ? { ...m, role } : m)))
    toast.success(`${member.name} is now ${role}`)
  }

  return (
    <TooltipProvider>
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Staff and roles</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Staff</CardTitle>
            <CardDescription>
              {staff.length} {staff.length === 1 ? "person has" : "people have"} access to the Fernhill Market admin.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Change role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => {
                  const RoleIcon = ROLE_ICONS[member.role]
                  return (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{member.name}</span>
                          <span className="text-sm text-muted-foreground">{member.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <RoleIcon aria-hidden="true" className="size-4 text-muted-foreground" />
                          <span className="text-foreground">{member.role}</span>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" aria-label={`About the ${member.role} role`}>
                                <Info />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{ROLE_DESCRIPTIONS[member.role]}</TooltipContent>
                          </Tooltip>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={member.role}
                          onValueChange={(value) => {
                            if (isRole(value)) changeRole(member.id, value)
                          }}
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
                  )
                })}
                {staff.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      No staff yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </TooltipProvider>
  )
}
