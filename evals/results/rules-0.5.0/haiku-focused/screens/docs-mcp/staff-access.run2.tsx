import { useState } from "react"
import { Users, UserX } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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

type TeamMember = {
  id: string
  name: string
  email: string
  role: Role
  lastSignIn: string | null
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "m-001",
    name: "Eleanor Hart",
    email: "eleanor@fernhillmarket.com",
    role: "Owner",
    lastSignIn: "2025-06-12T08:41:00Z",
  },
  {
    id: "m-002",
    name: "Marcus Oyelaran",
    email: "marcus@fernhillmarket.com",
    role: "Manager",
    lastSignIn: "2025-06-11T17:05:00Z",
  },
  {
    id: "m-003",
    name: "Dana Ortiz",
    email: "dana@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: "2025-06-10T13:22:00Z",
  },
  {
    id: "m-004",
    name: "Priya Raman",
    email: "priya@fernhillmarket.com",
    role: "Stock clerk",
    lastSignIn: "2025-05-28T09:14:00Z",
  },
  {
    id: "m-005",
    name: "Tomasz Nowak",
    email: "tomasz@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: null,
  },
]

const ROLE_VARIANT: Record<Role, "default" | "secondary" | "outline"> = {
  Owner: "default",
  Manager: "secondary",
  Cashier: "outline",
  "Stock clerk": "outline",
}

const lastSignInFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
})

function formatLastSignIn(value: string | null): string {
  if (!value) return "Never signed in"
  return `${lastSignInFormatter.format(new Date(value))} UTC`
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>(TEAM_MEMBERS)
  const [pendingRevoke, setPendingRevoke] = useState<TeamMember | null>(null)

  const handleRevoke = () => {
    if (!pendingRevoke) return
    const removed = pendingRevoke
    setMembers((current) => current.filter((m) => m.id !== removed.id))
    setPendingRevoke(null)
    toast.success(`Access revoked for ${removed.name}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Team</h1>
        <p className="text-sm text-muted-foreground">
          Staff with access to the Fernhill Market admin.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5 text-muted-foreground" aria-hidden="true" />
            Members
          </CardTitle>
          <CardDescription>
            {members.length} {members.length === 1 ? "person" : "people"} can sign in to the admin.
          </CardDescription>
          <CardAction>
            <Badge variant="outline">{members.length} active</Badge>
          </CardAction>
        </CardHeader>

        <CardContent>
          {members.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No team members have access.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Last sign-in</TableHead>
                  <TableHead className="text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{member.name}</span>
                        <span className="text-sm text-muted-foreground">{member.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={ROLE_VARIANT[member.role]}>{member.role}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatLastSignIn(member.lastSignIn)}
                    </TableCell>
                    <TableCell className="text-right">
                      {member.role === "Owner" ? (
                        <span className="text-sm text-muted-foreground">Owner access can't be revoked</span>
                      ) : (
                        <Button
                          variant="outline"
                          size="default"
                          onClick={() => setPendingRevoke(member)}
                        >
                          <UserX aria-hidden="true" />
                          Revoke access
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={pendingRevoke !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRevoke(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke access for {pendingRevoke?.name}?</DialogTitle>
            <DialogDescription>
              {pendingRevoke?.name} will be signed out and can't use the admin until access is granted
              again. Their past activity stays in the records.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep access</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleRevoke}>
              Revoke access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </main>
  )
}
