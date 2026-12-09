import { useState } from "react"
import { Briefcase, Crown, Info, Receipt } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type Role = "Owner" | "Manager" | "Cashier"

type StaffMember = {
  id: string
  name: string
  email: string
  role: Role
}

const ROLES: Role[] = ["Owner", "Manager", "Cashier"]

const ROLE_DETAILS: Record<
  Role,
  { description: string; variant: "default" | "info" | "secondary"; icon: typeof Crown }
> = {
  Owner: {
    description:
      "Full access: manages staff roles, store settings, billing and all reports.",
    variant: "default",
    icon: Crown,
  },
  Manager: {
    description:
      "Runs the shop day to day: schedules, stock, prices, refunds and daily reports.",
    variant: "info",
    icon: Briefcase,
  },
  Cashier: {
    description:
      "Takes payments and handles returns at the register. No access to reports or settings.",
    variant: "secondary",
    icon: Receipt,
  },
}

const INITIAL_STAFF: StaffMember[] = [
  { id: "s-101", name: "Elena Ruiz", email: "elena@fernhillmarket.example", role: "Owner" },
  { id: "s-102", name: "Tomas Okafor", email: "tomas@fernhillmarket.example", role: "Manager" },
  { id: "s-103", name: "Priya Nair", email: "priya@fernhillmarket.example", role: "Cashier" },
  { id: "s-104", name: "Leo Varga", email: "leo@fernhillmarket.example", role: "Cashier" },
  { id: "s-105", name: "Mae Lindqvist", email: "mae@fernhillmarket.example", role: "Manager" },
]

export default function StaffPermissionsScreen() {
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
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Staff permissions</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market team members and what each role can do.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Team</CardTitle>
            <CardDescription>
              Hover or focus a role to see what it allows. Change a role with its menu.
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
                  const details = ROLE_DETAILS[member.role]
                  const RoleIcon = details.icon
                  return (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium text-foreground">
                        {member.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{member.email}</TableCell>
                      <TableCell>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge variant={details.variant} tabIndex={0}>
                              <RoleIcon />
                              {member.role}
                              <Info aria-hidden="true" />
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent side="right">{details.description}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="ml-auto flex w-40 justify-end">
                          <Select
                            value={member.role}
                            onValueChange={(value) => changeRole(member.id, value as Role)}
                          >
                            <SelectTrigger
                              aria-label={`Role for ${member.name}`}
                              className="w-full"
                            >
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
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  )
}
