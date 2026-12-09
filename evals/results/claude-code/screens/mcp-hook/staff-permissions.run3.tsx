import { useState } from "react"
import { Info } from "lucide-react"
import { toast } from "sonner"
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
}

const ROLES: Role[] = ["Owner", "Manager", "Cashier"]

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  Owner:
    "Full access: manages staff roles, store settings, billing and all reports.",
  Manager:
    "Runs daily operations: manages inventory, prices, shifts and sales reports.",
  Cashier:
    "Handles the register: rings up sales, applies discounts and processes returns.",
}

const INITIAL_STAFF: StaffMember[] = [
  { id: "s-1", name: "Eleanor Hart", email: "eleanor@fernhillmarket.example", role: "Owner" },
  { id: "s-2", name: "Marcus Bell", email: "marcus@fernhillmarket.example", role: "Manager" },
  { id: "s-3", name: "Priya Nair", email: "priya@fernhillmarket.example", role: "Cashier" },
  { id: "s-4", name: "Tomas Reyes", email: "tomas@fernhillmarket.example", role: "Cashier" },
  { id: "s-5", name: "Grace Okafor", email: "grace@fernhillmarket.example", role: "Manager" },
]

export default function StaffPermissionsScreen() {
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)

  function changeRole(id: string, nextRole: Role) {
    const member = staff.find((person) => person.id === id)
    if (!member || member.role === nextRole) return

    setStaff((current) =>
      current.map((person) =>
        person.id === id ? { ...person, role: nextRole } : person
      )
    )
    toast.success(`${member.name} is now ${nextRole}.`)
  }

  return (
    <TooltipProvider>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">Staff</h1>
          <p className="text-sm text-muted-foreground">
            Fernhill Market team and what each person can do.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Staff members</CardTitle>
            <CardDescription>
              Change a role from its menu. Use the info icon to see what a role can do.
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
                {staff.map((person) => (
                  <TableRow key={person.id}>
                    <TableCell className="font-medium">{person.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {person.email}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Select
                          value={person.role}
                          onValueChange={(value) =>
                            changeRole(person.id, value as Role)
                          }
                        >
                          <SelectTrigger
                            className="w-36"
                            aria-label={`Role for ${person.name}`}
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
                              aria-label={`About the ${person.role} role`}
                            >
                              <Info />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">
                            <span className="font-medium">{person.role}: </span>
                            {ROLE_DESCRIPTIONS[person.role]}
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

        <Card>
          <CardHeader>
            <CardTitle>Roles</CardTitle>
            <CardDescription>What each role can do at Fernhill Market.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3 text-sm">
              {ROLES.map((role) => (
                <li key={role} className="flex flex-col gap-0.5">
                  <span className="font-medium text-foreground">{role}</span>
                  <span className="text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  )
}
