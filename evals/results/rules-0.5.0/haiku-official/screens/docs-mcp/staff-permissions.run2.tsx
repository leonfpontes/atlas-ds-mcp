import { useState } from "react"
import { Crown, ClipboardList, Receipt, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

type Role = "Owner" | "Manager" | "Cashier"

type StaffMember = {
  id: string
  name: string
  email: string
  role: Role
  since: string
}

const ROLES: Role[] = ["Owner", "Manager", "Cashier"]

const ROLE_INFO: Record<
  Role,
  {
    description: string
    icon: LucideIcon
    variant: "default" | "info" | "secondary"
  }
> = {
  Owner: {
    description:
      "Full access to the store: billing, staff roles, store settings and all reports.",
    icon: Crown,
    variant: "default",
  },
  Manager: {
    description:
      "Runs the shifts, stock and prices, and can add or change cashiers. No billing access.",
    icon: ClipboardList,
    variant: "info",
  },
  Cashier: {
    description:
      "Rings up sales and handles returns. No access to settings, staff or reports.",
    icon: Receipt,
    variant: "secondary",
  },
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: "s-1",
    name: "Eleanor Hart",
    email: "eleanor@fernhillmarket.com",
    role: "Owner",
    since: "Mar 2019",
  },
  {
    id: "s-2",
    name: "Marcus Lee",
    email: "marcus@fernhillmarket.com",
    role: "Manager",
    since: "Jun 2021",
  },
  {
    id: "s-3",
    name: "Priya Patel",
    email: "priya@fernhillmarket.com",
    role: "Cashier",
    since: "Jan 2023",
  },
  {
    id: "s-4",
    name: "Tomas Rivera",
    email: "tomas@fernhillmarket.com",
    role: "Cashier",
    since: "Sep 2023",
  },
  {
    id: "s-5",
    name: "Hannah Brooks",
    email: "hannah@fernhillmarket.com",
    role: "Manager",
    since: "Feb 2024",
  },
]

function RoleBadge({ role }: { role: Role }) {
  const { icon: Icon, variant } = ROLE_INFO[role]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {role}
    </Badge>
  )
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  function changeRole(id: string, nextRole: Role) {
    const member = staff.find((m) => m.id === id)
    if (!member || member.role === nextRole) return

    setStaff((current) =>
      current.map((m) => (m.id === id ? { ...m, role: nextRole } : m))
    )
    toast.success(`${member.name} is now ${nextRole}`)
  }

  return (
    <TooltipProvider>
      <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold text-foreground">Staff</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market team members and what each role can do.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Team members</CardTitle>
            <CardDescription>
              Hover or focus a role to see what it allows. Change a role from its menu.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Change role</TableHead>
                  <TableHead className="text-right">Since</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium text-foreground">
                      {member.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{member.email}</TableCell>
                    <TableCell>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <RoleBadge role={member.role} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                          <p className="font-medium">{member.role}</p>
                          <p>{ROLE_INFO[member.role].description}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={member.role}
                        onValueChange={(value) => changeRole(member.id, value as Role)}
                      >
                        <SelectTrigger
                          className="w-40"
                          aria-label={`Role for ${member.name}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          {ROLES.map((role) => (
                            <SelectItem key={role} value={role}>
                              {role}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {member.since}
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
