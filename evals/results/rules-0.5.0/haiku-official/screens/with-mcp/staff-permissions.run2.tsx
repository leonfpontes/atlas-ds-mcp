import { useState } from "react"
import { Info } from "lucide-react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"

type Role = "Owner" | "Manager" | "Cashier"

type StaffMember = {
  id: string
  name: string
  email: string
  role: Role
  startedOn: string
}

const ROLES: Role[] = ["Owner", "Manager", "Cashier"]

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  Owner: "Full access: manages staff roles, store settings, billing and all reports.",
  Manager: "Runs the shift: manages inventory, orders, refunds and cashier schedules.",
  Cashier: "Handles sales and payments at the register. No access to reports or settings.",
}

const ROLE_BADGE_VARIANT: Record<Role, "default" | "secondary" | "outline"> = {
  Owner: "default",
  Manager: "secondary",
  Cashier: "outline",
}

const INITIAL_STAFF: StaffMember[] = [
  { id: "s1", name: "Elena Marsh", email: "elena@fernhillmarket.com", role: "Owner", startedOn: "2019-03-02" },
  { id: "s2", name: "Tomas Reyes", email: "tomas@fernhillmarket.com", role: "Manager", startedOn: "2021-07-14" },
  { id: "s3", name: "Priya Nair", email: "priya@fernhillmarket.com", role: "Cashier", startedOn: "2023-01-09" },
  { id: "s4", name: "Daniel Okafor", email: "daniel@fernhillmarket.com", role: "Cashier", startedOn: "2023-11-27" },
  { id: "s5", name: "Mei Lin", email: "mei@fernhillmarket.com", role: "Manager", startedOn: "2022-05-18" },
]

const dateFormatter = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" })

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  function changeRole(id: string, role: Role) {
    const member = staff.find((m) => m.id === id)
    if (!member || member.role === role) return
    setStaff((current) => current.map((m) => (m.id === id ? { ...m, role } : m)))
    toast.success(`${member.name} is now ${role}`)
  }

  return (
    <TooltipProvider>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Staff</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market team and their roles.</p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Team members</CardTitle>
            <CardDescription>
              {staff.length} people. Change a role from its menu; the change applies right away.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Change role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium text-foreground">{member.name}</TableCell>
                    <TableCell className="text-muted-foreground">{member.email}</TableCell>
                    <TableCell>{dateFormatter.format(new Date(member.startedOn))}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={ROLE_BADGE_VARIANT[member.role]}>{member.role}</Badge>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`About the ${member.role} role`}>
                              <Info />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">{ROLE_DESCRIPTIONS[member.role]}</TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Select value={member.role} onValueChange={(value) => changeRole(member.id, value as Role)}>
                        <SelectTrigger aria-label={`Role for ${member.name}`} className="ml-auto w-36">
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

        <Card>
          <CardHeader>
            <CardTitle>What each role can do</CardTitle>
            <CardDescription>Hover or focus the info button on a row to read its role.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3 text-sm">
              {ROLES.map((role) => (
                <li key={role} className="flex flex-col gap-1">
                  <span className="font-medium text-foreground">{role}</span>
                  <span className="text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </main>
      <Toaster />
    </TooltipProvider>
  )
}
