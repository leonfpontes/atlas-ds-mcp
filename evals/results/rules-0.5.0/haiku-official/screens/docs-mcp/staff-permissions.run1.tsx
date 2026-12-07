import { useState } from "react"
import { Info } from "lucide-react"
import { toast } from "sonner"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Toaster } from "@/components/ui/sonner"

type Role = "Owner" | "Manager" | "Cashier"

type StaffMember = {
  id: string
  name: string
  email: string
  role: Role
}

const ROLES: Role[] = ["Owner", "Manager", "Cashier"]

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  Owner:
    "Full access: billing, store settings, and assigning every role on the team.",
  Manager:
    "Runs daily operations: schedules, inventory, refunds, and sales reports.",
  Cashier:
    "Rings up sales and handles payments and returns at the register.",
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: "s-101",
    name: "Amara Okafor",
    email: "amara@fernhillmarket.com",
    role: "Owner",
  },
  {
    id: "s-102",
    name: "Lukas Brandt",
    email: "lukas@fernhillmarket.com",
    role: "Manager",
  },
  {
    id: "s-103",
    name: "Priya Nair",
    email: "priya@fernhillmarket.com",
    role: "Cashier",
  },
  {
    id: "s-104",
    name: "Tomás Reyes",
    email: "tomas@fernhillmarket.com",
    role: "Cashier",
  },
  {
    id: "s-105",
    name: "Hannah Lindqvist",
    email: "hannah@fernhillmarket.com",
    role: "Manager",
  },
]

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  const changeRole = (id: string, role: Role) => {
    const member = staff.find((m) => m.id === id)
    if (!member || member.role === role) return

    setStaff((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role } : m))
    )
    toast.success(`${member.name} is now ${role}`)
  }

  return (
    <TooltipProvider>
      <Toaster />
      <main className="mx-auto max-w-5xl space-y-6 p-6">
        <header className="space-y-1">
          <p className="text-sm text-muted-foreground">Fernhill Market</p>
          <h1 className="text-2xl font-semibold tracking-tight">Staff</h1>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Team</CardTitle>
            <CardDescription>
              {staff.length} people with access to the store
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">{member.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {member.email}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Select
                          value={member.role}
                          onValueChange={(value) =>
                            changeRole(member.id, value as Role)
                          }
                        >
                          <SelectTrigger
                            className="w-[140px]"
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

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`What the ${member.role} role can do`}
                            >
                              <Info />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            <span className="font-medium">{member.role}: </span>
                            {ROLE_DESCRIPTIONS[member.role]}
                          </TooltipContent>
                        </Tooltip>
                      </div>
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
