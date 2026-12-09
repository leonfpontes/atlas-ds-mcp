import { useState } from "react"
import { Briefcase, Crown, Info, Receipt, type LucideIcon } from "lucide-react"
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

const ROLE_DETAILS: Record<Role, { description: string; icon: LucideIcon }> = {
  Owner: {
    description:
      "Full access: manages staff roles, store settings, billing and every report. Owners can change any role, including their own.",
    icon: Crown,
  },
  Manager: {
    description:
      "Runs the shop day to day: sets shifts, handles refunds and voids, and views sales reports. Managers cannot change owner roles.",
    icon: Briefcase,
  },
  Cashier: {
    description:
      "Works the register: rings up sales, takes payments and opens and closes their own till. No access to reports or staff settings.",
    icon: Receipt,
  },
}

// Example data for layout only. Replace with records from the staff API.
const INITIAL_STAFF: StaffMember[] = [
  {
    id: "s-001",
    name: "Elena Marsh",
    email: "elena.marsh@example.com",
    role: "Owner",
    startedOn: "2019-03-14",
  },
  {
    id: "s-002",
    name: "Tomasz Keller",
    email: "tomasz.keller@example.com",
    role: "Manager",
    startedOn: "2021-08-02",
  },
  {
    id: "s-003",
    name: "Priya Raman",
    email: "priya.raman@example.com",
    role: "Cashier",
    startedOn: "2023-05-21",
  },
  {
    id: "s-004",
    name: "Diego Alvarez",
    email: "diego.alvarez@example.com",
    role: "Cashier",
    startedOn: "2024-11-09",
  },
  {
    id: "s-005",
    name: "Grace Lindqvist",
    email: "grace.lindqvist@example.com",
    role: "Manager",
    startedOn: "2025-02-17",
  },
]

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
})

function RoleTooltip({ role }: { role: Role }) {
  const { description, icon: Icon } = ROLE_DETAILS[role]

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className="gap-2"
          aria-label={`${role} role details`}
        >
          <Icon />
          {role}
          <Info className="text-muted-foreground" />
        </Button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-left">{description}</TooltipContent>
    </Tooltip>
  )
}

export default function StaffPermissionsScreen() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  const ownerCount = staff.filter((member) => member.role === "Owner").length

  function changeRole(id: string, nextRole: Role) {
    const member = staff.find((item) => item.id === id)
    if (!member || member.role === nextRole) return

    if (member.role === "Owner" && ownerCount === 1) {
      toast.error("The store needs at least one owner.")
      return
    }

    setStaff((current) =>
      current.map((item) => (item.id === id ? { ...item, role: nextRole } : item)),
    )
    toast.success(`${member.name} is now ${nextRole}.`)
  }

  return (
    <TooltipProvider>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Staff and permissions</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market · {staff.length} people on the team
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Team roles</CardTitle>
            <CardDescription>
              Change a role from its menu. Hover or focus a role name to see what it allows.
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
                  <TableHead className="text-right">Started</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => {
                  const isLastOwner = member.role === "Owner" && ownerCount === 1

                  return (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell className="text-muted-foreground">{member.email}</TableCell>
                      <TableCell>
                        <RoleTooltip role={member.role} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Select
                            value={member.role}
                            onValueChange={(value) => changeRole(member.id, value as Role)}
                            disabled={isLastOwner}
                          >
                            <SelectTrigger
                              className="w-[160px]"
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
                          {isLastOwner ? (
                            <span className="text-xs text-muted-foreground">
                              Only owner: add another owner first.
                            </span>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {DATE_FORMAT.format(new Date(`${member.startedOn}T00:00:00`))}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>What each role can do</CardTitle>
            <CardDescription>The same descriptions appear in the role tooltips above.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {ROLES.map((role) => {
              const { description, icon: Icon } = ROLE_DETAILS[role]
              return (
                <div key={role} className="flex items-start gap-3">
                  <Badge variant="secondary" className="shrink-0 gap-1">
                    <Icon />
                    {role}
                  </Badge>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </main>
    </TooltipProvider>
  )
}
