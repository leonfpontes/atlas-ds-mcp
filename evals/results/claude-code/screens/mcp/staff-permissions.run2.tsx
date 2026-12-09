import { useState } from "react"
import { ClipboardList, Crown, Info, ReceiptText, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type Role = "Owner" | "Manager" | "Cashier"

type RoleDetail = {
  role: Role
  icon: LucideIcon
  badgeVariant: "default" | "secondary" | "outline"
  description: string
}

type StaffMember = {
  id: string
  name: string
  email: string
  role: Role
}

const ROLE_DETAILS: RoleDetail[] = [
  {
    role: "Owner",
    icon: Crown,
    badgeVariant: "default",
    description:
      "Full access to the store: staff, roles, pricing, banking and settings. The last Owner cannot be changed to another role.",
  },
  {
    role: "Manager",
    icon: ClipboardList,
    badgeVariant: "secondary",
    description:
      "Runs the shop day to day: rosters, stock, refunds, discounts and the daily till report. Cannot change owner-level settings.",
  },
  {
    role: "Cashier",
    icon: ReceiptText,
    badgeVariant: "outline",
    description:
      "Rings up sales, takes payments and opens and closes their own till. No access to staff, pricing or reports.",
  },
]

const ROLE_ORDER: Role[] = ["Owner", "Manager", "Cashier"]

const STAFF_MEMBERS: StaffMember[] = [
  { id: "s-001", name: "Amara Okafor", email: "amara.okafor@example.com", role: "Owner" },
  { id: "s-002", name: "Tom Lindqvist", email: "tom.lindqvist@example.com", role: "Manager" },
  { id: "s-003", name: "Priya Shah", email: "priya.shah@example.com", role: "Cashier" },
  { id: "s-004", name: "Diego Ramírez", email: "diego.ramirez@example.com", role: "Cashier" },
  { id: "s-005", name: "Hannah Brooks", email: "hannah.brooks@example.com", role: "Cashier" },
]

function getRoleDetail(role: Role): RoleDetail {
  const detail = ROLE_DETAILS.find((item) => item.role === role)
  if (!detail) {
    throw new Error(`Unknown role: ${role}`)
  }
  return detail
}

export default function StaffPermissionsScreen() {
  const [staff, setStaff] = useState<StaffMember[]>(STAFF_MEMBERS)

  const ownerCount = staff.filter((member) => member.role === "Owner").length

  function changeRole(id: string, nextRole: Role) {
    const member = staff.find((item) => item.id === id)
    if (!member || member.role === nextRole) return

    setStaff((current) =>
      current.map((item) => (item.id === id ? { ...item, role: nextRole } : item)),
    )
    toast.success(`${member.name} is now ${nextRole}`)
  }

  return (
    <TooltipProvider>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Staff permissions</h1>
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Staff</CardTitle>
            <CardDescription>
              Each person has one role. Use the info button to see what a role can do.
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => {
                  const detail = getRoleDetail(member.role)
                  const Icon = detail.icon
                  const isLastOwner = member.role === "Owner" && ownerCount === 1

                  return (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell className="text-muted-foreground">{member.email}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Badge variant={detail.badgeVariant}>
                            <Icon aria-hidden="true" />
                            {member.role}
                          </Badge>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`About the ${member.role} role`}
                              >
                                <Info aria-hidden="true" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="font-medium">{detail.role}</p>
                              <p>{detail.description}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={member.role}
                          onValueChange={(value) => changeRole(member.id, value as Role)}
                          disabled={isLastOwner}
                        >
                          <SelectTrigger aria-label={`Role for ${member.name}`} className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLE_ORDER.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {isLastOwner ? (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Add another Owner first.
                          </p>
                        ) : null}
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
