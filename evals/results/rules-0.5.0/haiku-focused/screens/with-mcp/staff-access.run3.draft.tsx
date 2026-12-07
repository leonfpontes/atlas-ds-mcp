import { useState } from "react"
import { ShieldCheck, ShieldOff, UserPlus, Users } from "lucide-react"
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

type Role = "Owner" | "Manager" | "Cashier" | "Stock clerk"

type Member = {
  id: string
  name: string
  email: string
  role: Role
  lastSignIn: string | null
}

const MEMBERS: Member[] = [
  { id: "m1", name: "Amélie Laurent", email: "amelie@fernhillmarket.com", role: "Owner", lastSignIn: "2025-03-14T08:42:00" },
  { id: "m2", name: "Tomás Herrera", email: "tomas@fernhillmarket.com", role: "Manager", lastSignIn: "2025-03-14T07:15:00" },
  { id: "m3", name: "Priya Raman", email: "priya@fernhillmarket.com", role: "Cashier", lastSignIn: "2025-03-13T17:58:00" },
  { id: "m4", name: "Owen Mackay", email: "owen@fernhillmarket.com", role: "Stock clerk", lastSignIn: "2025-03-10T09:21:00" },
  { id: "m5", name: "Lena Okafor", email: "lena@fernhillmarket.com", role: "Cashier", lastSignIn: null },
  { id: "m6", name: "Jun Park", email: "jun@fernhillmarket.com", role: "Manager", lastSignIn: "2025-02-27T12:04:00" },
]

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
})

function formatLastSignIn(value: string | null): string {
  if (value === null) return "Never signed in"
  return dateFormatter.format(new Date(value))
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(MEMBERS)
  const [revokedIds, setRevokedIds] = useState<string[]>([])
  const [pendingMember, setPendingMember] = useState<Member | null>(null)

  const activeCount = members.filter((m) => !revokedIds.includes(m.id)).length

  function confirmRevoke() {
    if (pendingMember === null) return
    setRevokedIds((ids) => [...ids, pendingMember.id])
    toast.success(`Access revoked for ${pendingMember.name}`)
    setPendingMember(null)
  }

  function restoreAccess(member: Member) {
    setRevokedIds((ids) => ids.filter((id) => id !== member.id))
    toast.success(`Access restored for ${member.name}`)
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
          <CardTitle>Members</CardTitle>
          <CardDescription>
            {activeCount} of {members.length} members have access.
          </CardDescription>
          <CardAction>
            <Button>
              <UserPlus />
              Invite member
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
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
                const revoked = revokedIds.includes(member.id)
                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{member.name}</span>
                        <span className="text-xs text-muted-foreground">{member.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{member.role}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatLastSignIn(member.lastSignIn)}
                    </TableCell>
                    <TableCell>
                      {revoked ? (
                        <Badge variant="destructive">
                          <ShieldOff />
                          Revoked
                        </Badge>
                      ) : (
                        <Badge variant="success">
                          <ShieldCheck />
                          Active
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {member.role === "Owner" ? (
                        <span className="text-sm text-muted-foreground">Protected</span>
                      ) : revoked ? (
                        <Button variant="outline" size="sm" onClick={() => restoreAccess(member)}>
                          Restore access
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPendingMember(member)}
                        >
                          <ShieldOff />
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

      <Dialog
        open={pendingMember !== null}
        onOpenChange={(open) => {
          if (!open) setPendingMember(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke access for {pendingMember?.name}?</DialogTitle>
            <DialogDescription>
              {pendingMember?.name} won&apos;t be able to sign in to the admin until access is
              restored. Their past activity stays in the records.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep access</Button>
            </DialogClose>
            <Button variant="destructive" onClick={confirmRevoke}>
              <Users />
              Revoke access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
