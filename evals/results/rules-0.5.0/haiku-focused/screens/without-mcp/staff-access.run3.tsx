import { useMemo, useState } from "react"
import { Search, ShieldOff } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

type Role = "Owner" | "Manager" | "Cashier" | "Stock Clerk"
type MemberStatus = "active" | "revoked"

type Member = {
  id: string
  name: string
  email: string
  role: Role
  lastSignIn: string | null
  status: MemberStatus
}

const MEMBERS: Member[] = [
  {
    id: "m-001",
    name: "Eleanor Hartley",
    email: "eleanor@fernhillmarket.com",
    role: "Owner",
    lastSignIn: "2025-06-12T08:42:00Z",
    status: "active",
  },
  {
    id: "m-002",
    name: "Tomás Reyes",
    email: "tomas@fernhillmarket.com",
    role: "Manager",
    lastSignIn: "2025-06-11T17:05:00Z",
    status: "active",
  },
  {
    id: "m-003",
    name: "Priya Raman",
    email: "priya@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: "2025-06-10T13:20:00Z",
    status: "active",
  },
  {
    id: "m-004",
    name: "Owen Mitchell",
    email: "owen@fernhillmarket.com",
    role: "Stock Clerk",
    lastSignIn: "2025-05-28T09:14:00Z",
    status: "active",
  },
  {
    id: "m-005",
    name: "Grace Okafor",
    email: "grace@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: null,
    status: "active",
  },
  {
    id: "m-006",
    name: "Liam Brennan",
    email: "liam@fernhillmarket.com",
    role: "Stock Clerk",
    lastSignIn: "2025-03-02T11:37:00Z",
    status: "revoked",
  },
]

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
})

function formatLastSignIn(value: string | null): string {
  return value ? dateFormatter.format(new Date(value)) : "Never"
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(MEMBERS)
  const [query, setQuery] = useState("")
  const [pendingRevoke, setPendingRevoke] = useState<Member | null>(null)

  const filteredMembers = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return members
    return members.filter(
      (member) =>
        member.name.toLowerCase().includes(term) ||
        member.email.toLowerCase().includes(term) ||
        member.role.toLowerCase().includes(term)
    )
  }, [members, query])

  const activeCount = members.filter((m) => m.status === "active").length

  function confirmRevoke() {
    if (!pendingRevoke) return
    const target = pendingRevoke
    setMembers((prev) =>
      prev.map((m) => (m.id === target.id ? { ...m, status: "revoked" } : m))
    )
    setPendingRevoke(null)
    toast.success(`Access revoked for ${target.name}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Team
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage who can access the Fernhill Market admin.
        </p>
      </header>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle>Staff members</CardTitle>
            <CardDescription>
              {activeCount} active of {members.length} total
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, email or role"
              aria-label="Search team members"
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last sign-in</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Access</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No team members match your search.
                  </TableCell>
                </TableRow>
              )}

              {filteredMembers.map((member) => {
                const isOwner = member.role === "Owner"
                const isRevoked = member.status === "revoked"

                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarFallback>
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">
                            {member.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {member.email}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline">{member.role}</Badge>
                    </TableCell>

                    <TableCell className="text-muted-foreground">
                      {formatLastSignIn(member.lastSignIn)}
                    </TableCell>

                    <TableCell>
                      {isRevoked ? (
                        <Badge variant="secondary">Revoked</Badge>
                      ) : (
                        <Badge>Active</Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      {isOwner ? (
                        <span className="text-xs text-muted-foreground">
                          Owner access cannot be revoked
                        </span>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isRevoked}
                          onClick={() => setPendingRevoke(member)}
                        >
                          <ShieldOff className="size-4" />
                          {isRevoked ? "Revoked" : "Revoke access"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog
        open={pendingRevoke !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRevoke(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Revoke access for {pendingRevoke?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingRevoke?.name} will be signed out and can no longer access
              the admin. Their history and records are kept. You can restore
              access later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRevoke}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Revoke access
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
