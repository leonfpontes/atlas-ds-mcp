import { useState } from "react"
import { CircleCheck, CircleSlash, UserX } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Toaster } from "@/components/ui/sonner"

type Role = "Owner" | "Manager" | "Cashier" | "Stock clerk"
type Access = "active" | "revoked"

type Member = {
  id: string
  name: string
  email: string
  role: Role
  lastSignIn: string
  lastSignInDetail: string
  access: Access
}

const MEMBERS: Member[] = [
  { id: "m1", name: "Rosa Fernhill", email: "rosa@fernhillmarket.com", role: "Owner", lastSignIn: "Today, 08:12", lastSignInDetail: "2025-06-12T08:12", access: "active" },
  { id: "m2", name: "Daniel Okafor", email: "daniel@fernhillmarket.com", role: "Manager", lastSignIn: "Yesterday, 17:45", lastSignInDetail: "2025-06-11T17:45", access: "active" },
  { id: "m3", name: "Mei Tanaka", email: "mei@fernhillmarket.com", role: "Cashier", lastSignIn: "Jun 10, 2025, 09:03", lastSignInDetail: "2025-06-10T09:03", access: "active" },
  { id: "m4", name: "Luis Romero", email: "luis@fernhillmarket.com", role: "Stock clerk", lastSignIn: "Jun 9, 2025, 06:30", lastSignInDetail: "2025-06-09T06:30", access: "active" },
  { id: "m5", name: "Hannah Weiss", email: "hannah@fernhillmarket.com", role: "Cashier", lastSignIn: "May 28, 2025, 14:20", lastSignInDetail: "2025-05-28T14:20", access: "active" },
  { id: "m6", name: "Tom Becker", email: "tom@fernhillmarket.com", role: "Stock clerk", lastSignIn: "Apr 2, 2025, 07:55", lastSignInDetail: "2025-04-02T07:55", access: "revoked" },
]

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(MEMBERS)
  const [pending, setPending] = useState<Member | null>(null)

  const activeCount = members.filter((m) => m.access === "active").length

  function setAccess(id: string, access: Access) {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, access } : m)))
  }

  function confirmRevoke() {
    if (!pending) return
    const member = pending
    setAccess(member.id, "revoked")
    setPending(null)
    toast.success(`Access revoked for ${member.name}`, {
      action: {
        label: "Undo",
        onClick: () => setAccess(member.id, "active"),
      },
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Team</h1>
        <p className="text-sm text-muted-foreground">
          People who can sign in to the Fernhill Market admin.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Staff members</CardTitle>
          <CardDescription>
            {activeCount} of {members.length} members have access
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last sign-in</TableHead>
                <TableHead>Access</TableHead>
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
                    <Badge variant="outline">{member.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <time dateTime={member.lastSignInDetail} className="text-sm text-foreground">
                      {member.lastSignIn}
                    </time>
                  </TableCell>
                  <TableCell>
                    {member.access === "active" ? (
                      <Badge variant="success">
                        <CircleCheck aria-hidden="true" />
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <CircleSlash aria-hidden="true" />
                        Revoked
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {member.role === "Owner" ? (
                      <span className="text-sm text-muted-foreground">Owner can't be removed</span>
                    ) : member.access === "active" ? (
                      <Button variant="outline" onClick={() => setPending(member)}>
                        <UserX aria-hidden="true" />
                        Revoke access
                      </Button>
                    ) : (
                      <span className="text-sm text-muted-foreground">No access</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke access for {pending?.name}?</DialogTitle>
            <DialogDescription>
              {pending?.name} ({pending?.role}) will be signed out right away and can no longer sign
              in to the admin with {pending?.email}. Their past orders and activity stay on record.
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

      <Toaster />
    </main>
  )
}
