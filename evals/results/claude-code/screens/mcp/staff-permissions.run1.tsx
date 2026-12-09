import { useState } from "react"
import { Info } from "lucide-react"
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
  TableCaption,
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

type Role = "owner" | "manager" | "cashier"

type StaffMember = {
  id: string
  name: string
  email: string
  role: Role
}

const ROLES: readonly Role[] = ["owner", "manager", "cashier"]

const ROLE_LABELS: Record<Role, string> = {
  owner: "Owner",
  manager: "Manager",
  cashier: "Cashier",
}

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  owner:
    "Full access. Can change anyone's role, edit store settings, manage billing and see all reports.",
  manager:
    "Runs daily operations: schedules, prices, stock and refunds. Cannot change the Owner role.",
  cashier:
    "Rings up sales, takes payments and handles returns. No access to reports or settings.",
}

const ROLE_BADGE_VARIANTS: Record<
  Role,
  "default" | "secondary" | "outline"
> = {
  owner: "default",
  manager: "secondary",
  cashier: "outline",
}

const STAFF_MEMBERS: StaffMember[] = [
  {
    id: "staff-001",
    name: "Amara Okafor",
    email: "amara.okafor@fernhill.market",
    role: "owner",
  },
  {
    id: "staff-002",
    name: "Liam Brennan",
    email: "liam.brennan@fernhill.market",
    role: "manager",
  },
  {
    id: "staff-003",
    name: "Priya Shah",
    email: "priya.shah@fernhill.market",
    role: "manager",
  },
  {
    id: "staff-004",
    name: "Tomasz Wiśniewski",
    email: "tomasz.wisniewski@fernhill.market",
    role: "cashier",
  },
  {
    id: "staff-005",
    name: "Hana Yamamoto",
    email: "hana.yamamoto@fernhill.market",
    role: "cashier",
  },
  {
    id: "staff-006",
    name: "Diego Ramírez",
    email: "diego.ramirez@fernhill.market",
    role: "cashier",
  },
]

function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value)
}

export default function StaffPermissionsScreen() {
  const [staff, setStaff] = useState<StaffMember[]>(STAFF_MEMBERS)

  function changeRole(id: string, role: Role) {
    const member = staff.find((m) => m.id === id)
    if (!member || member.role === role) return

    setStaff((current) =>
      current.map((m) => (m.id === id ? { ...m, role } : m)),
    )
    toast.success(`${member.name} is now ${ROLE_LABELS[role]}`)
  }

  return (
    <TooltipProvider>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Staff permissions
          </h1>
          <p className="text-sm text-muted-foreground">
            A role decides what each person can do in the store and the back
            office.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Staff</CardTitle>
            <CardDescription>{staff.length} people on the team</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableCaption className="mt-4 flex items-center justify-center gap-2">
                <Info className="size-4" aria-hidden="true" />
                Hover or focus a role to see what it allows.
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Change role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium text-foreground">
                      {member.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {member.email}
                    </TableCell>
                    <TableCell>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                            tabIndex={0}
                            className="inline-flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Badge variant={ROLE_BADGE_VARIANTS[member.role]}>
                              {ROLE_LABELS[member.role]}
                            </Badge>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs">
                          <p className="font-medium">
                            {ROLE_LABELS[member.role]}
                          </p>
                          <p>{ROLE_DESCRIPTIONS[member.role]}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={member.role}
                        onValueChange={(value) => {
                          if (isRole(value)) changeRole(member.id, value)
                        }}
                      >
                        <SelectTrigger
                          aria-label={`Change role for ${member.name}`}
                          className="w-[160px]"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLES.map((role) => (
                            <SelectItem key={role} value={role}>
                              {ROLE_LABELS[role]}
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
    </TooltipProvider>
  )
}
