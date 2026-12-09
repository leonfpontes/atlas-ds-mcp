import { useState } from "react"
import { Info } from "lucide-react"
import { toast } from "sonner"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

type Role = "owner" | "manager" | "cashier"

type StaffMember = {
  id: string
  name: string
  email: string
  role: Role
}

const ROLES: { value: Role; label: string; description: string }[] = [
  {
    value: "owner",
    label: "Owner",
    description:
      "Full access: store settings, billing, and changing other people's roles.",
  },
  {
    value: "manager",
    label: "Manager",
    description:
      "Runs daily operations: schedules, stock, refunds, and sales reports.",
  },
  {
    value: "cashier",
    label: "Cashier",
    description:
      "Rings up sales and takes payments. No access to reports or settings.",
  },
]

const STAFF: StaffMember[] = [
  {
    id: "s-1",
    name: "Elena Marsh",
    email: "elena@fernhillmarket.com",
    role: "owner",
  },
  {
    id: "s-2",
    name: "Tomas Reyes",
    email: "tomas@fernhillmarket.com",
    role: "manager",
  },
  {
    id: "s-3",
    name: "Priya Shah",
    email: "priya@fernhillmarket.com",
    role: "cashier",
  },
  {
    id: "s-4",
    name: "Jonah Okafor",
    email: "jonah@fernhillmarket.com",
    role: "cashier",
  },
  {
    id: "s-5",
    name: "Lena Brandt",
    email: "lena@fernhillmarket.com",
    role: "manager",
  },
]

function getRole(value: Role) {
  return ROLES.find((role) => role.value === value) ?? ROLES[2]
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(STAFF)

  function changeRole(member: StaffMember, nextRole: Role) {
    if (nextRole === member.role) return

    setStaff((current) =>
      current.map((item) =>
        item.id === member.id ? { ...item, role: nextRole } : item
      )
    )

    toast.success(`${member.name} is now ${getRole(nextRole).label}`)
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground">
          Fernhill Market
        </h1>
        <p className="text-sm text-muted-foreground">
          Staff and access for the store team.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Staff</CardTitle>
          <CardDescription>
            A role sets what each person can do in the store. Change it from the
            list below.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <TooltipProvider>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => {
                  const role = getRole(member.role)

                  return (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium text-foreground">
                        {member.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {member.email}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Select
                            value={member.role}
                            onValueChange={(value) =>
                              changeRole(member, value as Role)
                            }
                          >
                            <SelectTrigger
                              aria-label={`Role for ${member.name}`}
                              className="w-40"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {ROLES.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`About the ${role.label} role`}
                              >
                                <Info />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top">
                              <span className="font-medium">{role.label}: </span>
                              {role.description}
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TooltipProvider>
        </CardContent>
      </Card>
    </main>
  )
}
