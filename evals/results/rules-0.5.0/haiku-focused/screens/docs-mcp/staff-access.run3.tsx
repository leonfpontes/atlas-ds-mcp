import { useMemo, useState } from "react"
import { CircleCheck, CircleX, UserX } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type Role = "Owner" | "Manager" | "Cashier" | "Stock clerk"
type MemberStatus = "active" | "revoked"

type Member = {
  id: string
  name: string
  email: string
  role: Role
  lastSignIn: string | null
  status: MemberStatus
}

const INITIAL_MEMBERS: Member[] = [
  {
    id: "m-001",
    name: "Eleanor Hart",
    email: "eleanor.hart@fernhillmarket.example",
    role: "Owner",
    lastSignIn: "2025-06-14T08:42:00Z",
    status: "active",
  },
  {
    id: "m-002",
    name: "Marcus Bell",
    email: "marcus.bell@fernhillmarket.example",
    role: "Manager",
    lastSignIn: "2025-06-13T17:05:00Z",
    status: "active",
  },
  {
    id: "m-003",
    name: "Priya Raman",
    email: "priya.raman@fernhillmarket.example",
    role: "Cashier",
    lastSignIn: "2025-06-12T09:18:00Z",
    status: "active",
  },
  {
    id: "m-004",
    name: "Tomás Ruiz",
    email: "tomas.ruiz@fernhillmarket.example",
    role: "Stock clerk",
    lastSignIn: "2025-05-27T14:30:00Z",
    status: "active",
  },
  {
    id: "m-005",
    name: "Hannah Okafor",
    email: "hannah.okafor@fernhillmarket.example",
    role: "Cashier",
    lastSignIn: null,
    status: "active",
  },
  {
    id: "m-006",
    name: "Liam Novak",
    email: "liam.novak@fernhillmarket.example",
    role: "Stock clerk",
    lastSignIn: "2025-03-02T11:11:00Z",
    status: "revoked",
  },
]

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
})

function formatLastSignIn(value: string | null): string {
  return value ? `${dateFormatter.format(new Date(value))} UTC` : "Never"
}

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const pending = useMemo(
    () => members.find((member) => member.id === pendingId) ?? null,
    [members, pendingId]
  )

  const activeCount = members.filter((m) => m.status === "active").length

  function openRevoke(id: string) {
    setPendingId(id)
    setDialogOpen(true)
  }

  function handleDialogOpenChange(open: boolean) {
    setDialogOpen(open)
    if (!open) setPendingId(null)
  }

  function confirmRevoke() {
    if (!pending) return
    const name = pending.name
    setMembers((current) =>
      current.map((member) =>
        member.id === pending.id ? { ...member, status: "revoked" } : member
      )
    )
    setDialogOpen(false)
    setPendingId(null)
    toast.success(`Access revoked for ${name}`)
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground">Team</h1>
        <p className="text-sm text-muted-foreground">
          {activeCount} of {members.length} staff members can sign in to the
          Fernhill Market admin.
        </p>
      </header>

      <div className="overflow-hidden rounded-md border border-border bg-card">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Last sign-in</TableHead>
              <TableHead>Access</TableHead>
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
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-medium text-secondary-foreground"
                      >
                        {initialsOf(member.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {member.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{member.role}</Badge>
                  </TableCell>
                  <TableCell
                    className={
                      member.lastSignIn
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {formatLastSignIn(member.lastSignIn)}
                  </TableCell>
                  <TableCell>
                    {isRevoked ? (
                      <Badge variant="destructive">
                        <CircleX aria-hidden="true" />
                        Revoked
                      </Badge>
                    ) : (
                      <Badge variant="success">
                        <CircleCheck aria-hidden="true" />
                        Active
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {isOwner ? (
                      <span className="text-xs text-muted-foreground">
                        Owner access can't be revoked
                      </span>
                    ) : isRevoked ? (
                      <span className="text-xs text-muted-foreground">
                        No active access
                      </span>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openRevoke(member.id)}
                        aria-label={`Revoke access for ${member.name}`}
                        className="text-destructive hover:text-destructive"
                      >
                        <UserX aria-hidden="true" />
                        Revoke access
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Revoke access for {pending?.name ?? "this member"}?
            </DialogTitle>
            <DialogDescription>
              {pending?.name ?? "This member"} is signed out everywhere and
              can't sign in until a member of the team restores access. Their
              role and history stay on record.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep access</Button>
            </DialogClose>
            <Button variant="destructive" onClick={confirmRevoke}>
              Revoke access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster position="bottom-right" />
    </main>
  )
}
