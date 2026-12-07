import { useState } from "react"
import { Info, Store } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  startedOn: string
}

const ROLES: Role[] = ["Owner", "Manager", "Cashier"]

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  Owner:
    "Full access to the store. Manages billing, staff roles, and store settings. Can promote or demote other staff.",
  Manager:
    "Runs daily operations. Manages inventory, schedules, pricing, and refunds. Cannot change billing or owner access.",
  Cashier:
    "Handles the point of sale. Processes sales and returns, and views today's transactions only.",
}

const ROLE_BADGE_VARIANT: Record<Role, "default" | "secondary" | "outline"> = {
  Owner: "default",
  Manager: "secondary",
  Cashier: "outline",
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: "s-001",
    name: "Eleanor Hayes",
    email: "eleanor@fernhillmarket.com",
    role: "Owner",
    startedOn: "2018-03-12",
  },
  {
    id: "s-002",
    name: "Marcus Oyelaran",
    email: "marcus@fernhillmarket.com",
    role: "Manager",
    startedOn: "2020-07-01",
  },
  {
    id: "s-003",
    name: "Priya Raman",
    email: "priya@fernhillmarket.com",
    role: "Manager",
    startedOn: "2021-11-15",
  },
  {
    id: "s-004",
    name: "Tomás Ibarra",
    email: "tomas@fernhillmarket.com",
    role: "Cashier",
    startedOn: "2023-02-20",
  },
  {
    id: "s-005",
    name: "Grace Lindqvist",
    email: "grace@fernhillmarket.com",
    role: "Cashier",
    startedOn: "2024-05-06",
  },
]

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
})

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  const ownerCount = staff.filter((member) => member.role === "Owner").length

  function changeRole(memberId: string, nextRole: Role) {
    const member = staff.find((m) => m.id === memberId)
    if (!member || member.role === nextRole) return

    if (member.role === "Owner" && nextRole !== "Owner" && ownerCount <= 1) {
      toast.error("Fernhill Market must keep at least one Owner.")
      return
    }

    setStaff((current) =>
      current.map((m) => (m.id === memberId ? { ...m, role: nextRole } : m))
    )
    toast.success(`${member.name} is now ${nextRole}.`)
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="mx-auto w-full max-w-5xl space-y-8 p-6">
        <header className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Store className="size-4" aria-hidden="true" />
              <span className="text-sm font-medium">Fernhill Market</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Staff</h1>
            <p className="text-sm text-muted-foreground">
              {staff.length} team members. Changes to roles take effect
              immediately.
            </p>
          </div>
        </header>

        <section aria-labelledby="roles-heading" className="space-y-3">
          <h2 id="roles-heading" className="text-sm font-medium">
            Roles
          </h2>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((role) => (
              <Tooltip key={role}>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Badge variant={ROLE_BADGE_VARIANT[role]}>{role}</Badge>
                    <Info className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    <span className="sr-only">About the {role} role</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  {ROLE_DESCRIPTIONS[role]}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </section>

        <section aria-labelledby="staff-heading" className="space-y-3">
          <h2 id="staff-heading" className="sr-only">
            Staff members
          </h2>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead className="w-[220px]">Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => {
                  const isLastOwner =
                    member.role === "Owner" && ownerCount <= 1

                  return (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {member.email}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {dateFormatter.format(new Date(member.startedOn))}
                      </TableCell>
                      <TableCell>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div>
                              <Select
                                value={member.role}
                                onValueChange={(value) =>
                                  changeRole(member.id, value as Role)
                                }
                              >
                                <SelectTrigger
                                  className="w-full"
                                  aria-label={`Role for ${member.name}`}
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
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            {isLastOwner
                              ? "This is the only Owner. Promote another person to Owner before changing this role."
                              : ROLE_DESCRIPTIONS[member.role]}
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </TooltipProvider>
  )
}
