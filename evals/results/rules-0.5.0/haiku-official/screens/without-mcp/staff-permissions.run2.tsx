import { useState } from "react"
import { Info, Store } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
  lastActive: string
}

const ROLES: Role[] = ["Owner", "Manager", "Cashier"]

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  Owner: "Full access, including billing, store settings, and managing every staff role.",
  Manager: "Manages inventory, schedules, and reports, and can add or edit cashiers.",
  Cashier: "Processes sales and returns and can view the register. No access to settings.",
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: "s-1",
    name: "Elena Marsh",
    email: "elena@fernhillmarket.com",
    role: "Owner",
    lastActive: "Today, 8:42 AM",
  },
  {
    id: "s-2",
    name: "Daniel Okafor",
    email: "daniel@fernhillmarket.com",
    role: "Manager",
    lastActive: "Today, 7:15 AM",
  },
  {
    id: "s-3",
    name: "Priya Raman",
    email: "priya@fernhillmarket.com",
    role: "Cashier",
    lastActive: "Yesterday, 6:03 PM",
  },
  {
    id: "s-4",
    name: "Tom Lindqvist",
    email: "tom@fernhillmarket.com",
    role: "Cashier",
    lastActive: "Yesterday, 2:27 PM",
  },
  {
    id: "s-5",
    name: "Aisha Bello",
    email: "aisha@fernhillmarket.com",
    role: "Manager",
    lastActive: "3 days ago",
  },
]

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  const changeRole = (id: string, nextRole: Role) => {
    const member = staff.find((m) => m.id === id)
    if (!member || member.role === nextRole) return

    setStaff((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role: nextRole } : m)),
    )
    toast.success(`${member.name} is now ${nextRole}.`)
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
        <header className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Store className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Staff
            </h1>
            <p className="text-sm text-muted-foreground">
              Fernhill Market · {staff.length} team members
            </p>
          </div>
        </header>

        <div className="rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last active</TableHead>
                <TableHead className="text-right">Change role</TableHead>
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
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Badge variant="secondary">{member.role}</Badge>
                          <Info
                            className="size-3.5 text-muted-foreground"
                            aria-label={`About the ${member.role} role`}
                          />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p className="font-medium">{member.role}</p>
                        <p>{ROLE_DESCRIPTIONS[member.role]}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {member.lastActive}
                  </TableCell>
                  <TableCell className="text-right">
                    <Select
                      value={member.role}
                      onValueChange={(value) => changeRole(member.id, value as Role)}
                    >
                      <SelectTrigger
                        className="ml-auto w-36"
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
