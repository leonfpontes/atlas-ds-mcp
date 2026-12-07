import { useState } from "react"
import { ShieldOff, Users } from "lucide-react"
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Role = "Owner" | "Manager" | "Cashier" | "Stock clerk"
type MemberStatus = "active" | "revoked"

type TeamMember = {
  id: string
  name: string
  email: string
  role: Role
  lastSignIn: string | null
  status: MemberStatus
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "m-001",
    name: "Eleanor Hart",
    email: "eleanor@fernhillmarket.com",
    role: "Owner",
    lastSignIn: "2025-06-12T08:42:00Z",
    status: "active",
  },
  {
    id: "m-002",
    name: "Marcus Bell",
    email: "marcus@fernhillmarket.com",
    role: "Manager",
    lastSignIn: "2025-06-11T17:05:00Z",
    status: "active",
  },
  {
    id: "m-003",
    name: "Priya Raman",
    email: "priya@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: "2025-06-12T09:15:00Z",
    status: "active",
  },
  {
    id: "m-004",
    name: "Tom Okafor",
    email: "tom@fernhillmarket.com",
    role: "Stock clerk",
    lastSignIn: "2025-05-28T13:20:00Z",
    status: "active",
  },
  {
    id: "m-005",
    name: "Lena Voss",
    email: "lena@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: null,
    status: "active",
  },
  {
    id: "m-006",
    name: "Daniel Kim",
    email: "daniel@fernhillmarket.com",
    role: "Stock clerk",
    lastSignIn: "2025-03-02T10:00:00Z",
    status: "revoked",
  },
]

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

function formatLastSignIn(iso: string | null): string {
  return iso ? dateFormatter.format(new Date(iso)) : "Never"
}

const roleBadgeVariant: Record<Role, "default" | "secondary" | "outline"> = {
  Owner: "default",
  Manager: "secondary",
  Cashier: "outline",
  "Stock clerk": "outline",
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>(TEAM_MEMBERS)
  const [pendingRevoke, setPendingRevoke] = useState<TeamMember | null>(null)

  const activeCount = members.filter((m) => m.status === "active").length

  function handleConfirmRevoke() {
    if (!pendingRevoke) return

    const target = pendingRevoke
    setMembers((current) =>
      current.map((m) =>
        m.id === target.id ? { ...m, status: "revoked" } : m,
      ),
    )
    setPendingRevoke(null)
    toast.success(`Access revoked for ${target.name}`)
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
        <p className="text-sm text-muted-foreground">
          Staff with access to the Fernhill Market admin.
        </p>
      </header>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <CardTitle className="flex items-center gap-2">
              <Users className="size-4" aria-hidden="true" />
              Members
            </CardTitle>
            <CardDescription>
              {activeCount} active of {members.length} total
            </CardDescription>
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
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {members.map((member) => {
                const isRevoked = member.status === "revoked"
                const isOwner = member.role === "Owner"

                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{member.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {member.email}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant={roleBadgeVariant[member.role]}>
                        {member.role}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-muted-foreground">
                      {formatLastSignIn(member.lastSignIn)}
                    </TableCell>

                    <TableCell>
                      {isRevoked ? (
                        <Badge variant="destructive">Access revoked</Badge>
                      ) : (
                        <Badge variant="secondary">Active</Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      {!isRevoked && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isOwner}
                          title={
                            isOwner
                              ? "The owner's access cannot be revoked here"
                              : undefined
                          }
                          onClick={() => setPendingRevoke(member)}
                        >
                          <ShieldOff className="size-4" aria-hidden="true" />
                          Revoke access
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
              the Fernhill Market admin. This can be undone by an owner later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={handleConfirmRevoke}
            >
              Revoke access
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
