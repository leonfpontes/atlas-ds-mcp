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
    "Full access. Manages billing, store settings, and every staff account, including other owners.",
  Manager:
    "Runs daily operations. Manages inventory, schedules, refunds, and cashier accounts.",
  Cashier:
    "Processes sales and returns at the register. Cannot change prices, inventory, or staff roles.",
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: "s-1",
    name: "Eleanor Brooks",
    email: "eleanor@fernhillmarket.com",
    role: "Owner",
    startedOn: "2019-03-02",
  },
  {
    id: "s-2",
    name: "Marcus Lee",
    email: "marcus@fernhillmarket.com",
    role: "Manager",
    startedOn: "2021-06-14",
  },
  {
    id: "s-3",
    name: "Priya Shah",
    email: "priya@fernhillmarket.com",
    role: "Cashier",
    startedOn: "2023-01-09",
  },
  {
    id: "s-4",
    name: "Tomasz Nowak",
    email: "tomasz@fernhillmarket.com",
    role: "Cashier",
    startedOn: "2023-08-21",
  },
  {
    id: "s-5",
    name: "Dana Okafor",
    email: "dana@fernhillmarket.com",
    role: "Manager",
    startedOn: "2022-11-30",
  },
]

function RoleTooltip({ role, children }: { role: Role; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className="max-w-xs text-balance">
        <p className="font-medium">{role}</p>
        <p className="text-xs opacity-90">{ROLE_DESCRIPTIONS[role]}</p>
      </TooltipContent>
    </Tooltip>
  )
}

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  function handleRoleChange(id: string, nextRole: Role) {
    const member = staff.find((m) => m.id === id)
    if (!member || member.role === nextRole) return

    setStaff((current) =>
      current.map((m) => (m.id === id ? { ...m, role: nextRole } : m)),
    )
    toast.success(`${member.name} is now ${nextRole}.`)
  }

  return (
    <TooltipProvider delayDuration={150}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Store className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Staff</h1>
              <p className="text-sm text-muted-foreground">
                Fernhill Market team members and their access levels.
              </p>
            </div>
          </div>

          <Button
            onClick={() => toast("Invitations are not available yet.")}
          >
            Invite staff
          </Button>
        </header>

        <section
          aria-label="Role descriptions"
          className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/40 p-3"
        >
          <span className="mr-2 text-sm font-medium text-muted-foreground">
            Roles:
          </span>
          {ROLES.map((role) => (
            <RoleTooltip key={role} role={role}>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Info className="size-3.5 text-muted-foreground" aria-hidden="true" />
                {role}
              </button>
            </RoleTooltip>
          ))}
        </section>

        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="w-[200px]">Change role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">{member.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {member.email}
                  </TableCell>
                  <TableCell>{formatDate(member.startedOn)}</TableCell>
                  <TableCell>
                    <RoleTooltip role={member.role}>
                      <Badge variant="secondary" className="cursor-help">
                        {member.role}
                      </Badge>
                    </RoleTooltip>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={member.role}
                      onValueChange={(value) =>
                        handleRoleChange(member.id, value as Role)
                      }
                    >
                      <SelectTrigger
                        className="w-full"
                        aria-label={`Change role for ${member.name}`}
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
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </TooltipProvider>
  )
}
