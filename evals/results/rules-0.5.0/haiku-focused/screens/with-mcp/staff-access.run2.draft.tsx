import { useState } from "react"
import { UserX } from "lucide-react"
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

// The Toaster is mounted once at the app root.

type Member = {
  id: string
  name: string
  email: string
  role: "Owner" | "Manager" | "Cashier" | "Stock clerk"
  lastSignIn: string | null
}

const MEMBERS: Member[] = [
  {
    id: "m-1",
    name: "Eleanor Hughes",
    email: "eleanor@fernhillmarket.com",
    role: "Owner",
    lastSignIn: "2025-06-12T08:41:00",
  },
  {
    id: "m-2",
    name: "Dana Ortiz",
    email: "dana@fernhillmarket.com",
    role: "Manager",
    lastSignIn: "2025-06-12T07:15:00",
  },
  {
    id: "m-3",
    name: "Marcus Chen",
    email: "marcus@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: "2025-06-11T17:02:00",
  },
  {
    id: "m-4",
    name: "Priya Raman",
    email: "priya@fernhillmarket.com",
    role: "Stock clerk",
    lastSignIn: "2025-06-09T10:30:00",
  },
  {
    id: "m-5",
    name: "Tom Becker",
    email: "tom@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: null,
  },
]

const signInFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

function formatSignIn(value: string | null): string {
  return value ? signInFormatter.format(new Date(value)) : "Never signed in"
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(MEMBERS)
  const [pending, setPending] = useState<Member | null>(null)

  function revokeAccess(member: Member) {
    setMembers((current) => current.filter((m) => m.id !== member.id))
    setPending(null)
    toast.success(`Access revoked for ${member.name}`)
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
        <p className="text-sm text-muted-foreground">
          Staff with access to the Fernhill Market admin.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            {members.length} {members.length === 1 ? "person has" : "people have"} access.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last sign-in</TableHead>
                <TableHead className="text-right">Access</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No one has access to the admin.
                  </TableCell>
                </TableRow>
              ) : (
                members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{member.name}</span>
                        <span className="text-sm text-muted-foreground">{member.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{member.role}</Badge>
                    </TableCell>
                    <TableCell
                      className={member.lastSignIn ? "" : "text-muted-foreground"}
                    >
                      {formatSignIn(member.lastSignIn)}
                    </TableCell>
                    <TableCell className="text-right">
                      {member.role === "Owner" ? (
                        <span className="text-sm text-muted-foreground">
                          Owner access stays on
                        </span>
                      ) : (
                        <Button
                          variant="outline"
                          size="default"
                          onClick={() => setPending(member)}
                        >
                          <UserX />
                          Revoke access
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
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
              {pending?.name} won't be able to sign in to the Fernhill Market admin.
              Their past activity stays on record, and you can invite them again later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep access</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                if (pending) revokeAccess(pending)
              }}
            >
              Revoke access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
