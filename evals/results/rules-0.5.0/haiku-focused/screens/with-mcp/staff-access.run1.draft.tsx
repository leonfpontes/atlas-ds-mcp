import { useState } from "react"
import { CircleCheck, CircleOff, ShieldOff, Users } from "lucide-react"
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

type Member = {
  id: string
  name: string
  email: string
  role: "Owner" | "Manager" | "Cashier" | "Stock clerk"
  lastSignIn: string | null
  revoked: boolean
}

const INITIAL_MEMBERS: Member[] = [
  {
    id: "m-1",
    name: "Ava Thornton",
    email: "ava.thornton@fernhillmarket.com",
    role: "Owner",
    lastSignIn: "2025-06-12T08:42:00",
    revoked: false,
  },
  {
    id: "m-2",
    name: "Miguel Ortega",
    email: "miguel.ortega@fernhillmarket.com",
    role: "Manager",
    lastSignIn: "2025-06-11T17:15:00",
    revoked: false,
  },
  {
    id: "m-3",
    name: "Priya Raman",
    email: "priya.raman@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: "2025-06-10T13:03:00",
    revoked: false,
  },
  {
    id: "m-4",
    name: "Tom Becker",
    email: "tom.becker@fernhillmarket.com",
    role: "Stock clerk",
    lastSignIn: "2025-05-28T09:20:00",
    revoked: false,
  },
  {
    id: "m-5",
    name: "Lena Ibsen",
    email: "lena.ibsen@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: null,
    revoked: false,
  },
  {
    id: "m-6",
    name: "Samir Haddad",
    email: "samir.haddad@fernhillmarket.com",
    role: "Stock clerk",
    lastSignIn: "2025-03-02T16:48:00",
    revoked: true,
  },
]

function formatSignIn(value: string | null) {
  if (!value) return "Never signed in"
  return new Date(value).toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS)
  const [pending, setPending] = useState<Member | null>(null)

  const activeCount = members.filter((m) => !m.revoked).length

  function revokeAccess(id: string) {
    const target = members.find((m) => m.id === id)
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, revoked: true } : m)),
    )
    setPending(null)
    if (target) toast.success(`Access revoked for ${target.name}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Team</h1>
        <p className="text-sm text-muted-foreground">
          Staff who can sign in to the Fernhill Market admin.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5 text-muted-foreground" aria-hidden="true" />
            Staff members
          </CardTitle>
          <CardDescription>
            Revoking access signs the member out and blocks future sign-ins.
          </CardDescription>
          <CardAction>
            <Badge variant="outline">{activeCount} active</Badge>
          </CardAction>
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
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {member.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {member.email}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{member.role}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatSignIn(member.lastSignIn)}
                  </TableCell>
                  <TableCell>
                    {member.revoked ? (
                      <Badge variant="destructive">
                        <CircleOff aria-hidden="true" />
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
                    {member.revoked ? (
                      <span className="text-sm text-muted-foreground">
                        Access revoked
                      </span>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPending(member)}
                      >
                        <ShieldOff aria-hidden="true" />
                        Revoke access
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke access for {pending?.name}?</DialogTitle>
            <DialogDescription>
              {pending?.name} is signed out right away and can't use the admin
              again until access is restored. Their past activity stays in the
              records.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep access</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => pending && revokeAccess(pending.id)}
            >
              Revoke access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
