import { useState } from "react"
import { CircleCheck, ShieldOff } from "lucide-react"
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
import { Toaster } from "@/components/ui/sonner"

type Role = "Owner" | "Manager" | "Cashier" | "Stock clerk"

type Member = {
  id: string
  name: string
  email: string
  role: Role
  lastSignIn: string | null
  revoked: boolean
}

const INITIAL_MEMBERS: Member[] = [
  {
    id: "m-1",
    name: "Amara Okafor",
    email: "amara@fernhillmarket.com",
    role: "Owner",
    lastSignIn: "2025-06-02T08:41:00Z",
    revoked: false,
  },
  {
    id: "m-2",
    name: "Tomás Read",
    email: "tomas@fernhillmarket.com",
    role: "Manager",
    lastSignIn: "2025-06-01T17:12:00Z",
    revoked: false,
  },
  {
    id: "m-3",
    name: "Priya Nair",
    email: "priya@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: "2025-05-28T09:03:00Z",
    revoked: false,
  },
  {
    id: "m-4",
    name: "Lukas Brandt",
    email: "lukas@fernhillmarket.com",
    role: "Stock clerk",
    lastSignIn: null,
    revoked: false,
  },
  {
    id: "m-5",
    name: "Hana Visser",
    email: "hana@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: "2025-04-14T13:27:00Z",
    revoked: true,
  },
]

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
})

function formatSignIn(iso: string | null) {
  return iso ? dateFormatter.format(new Date(iso)) : "Never signed in"
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS)
  const [target, setTarget] = useState<Member | null>(null)
  const [open, setOpen] = useState(false)

  function openRevoke(member: Member) {
    setTarget(member)
    setOpen(true)
  }

  function revokeAccess() {
    if (!target) return
    setMembers((current) =>
      current.map((m) => (m.id === target.id ? { ...m, revoked: true } : m)),
    )
    toast.success(`Access revoked for ${target.name}`)
    setOpen(false)
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Toaster />

      <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
          <p className="text-sm text-muted-foreground">
            Staff who can sign in to the Fernhill Market admin.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Members</CardTitle>
            <CardDescription>
              {members.filter((m) => !m.revoked).length} active of{" "}
              {members.length} members
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Last sign-in</TableHead>
                  <TableHead>Status</TableHead>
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
                        <span className="font-medium">{member.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {member.email}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline">{member.role}</Badge>
                    </TableCell>

                    <TableCell
                      className={
                        member.lastSignIn
                          ? ""
                          : "text-muted-foreground"
                      }
                    >
                      {formatSignIn(member.lastSignIn)}
                    </TableCell>

                    <TableCell>
                      {member.revoked ? (
                        <Badge variant="destructive">
                          <ShieldOff aria-hidden="true" />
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
                      {member.role === "Owner" ? (
                        <span className="text-sm text-muted-foreground">
                          Owner access can't be revoked
                        </span>
                      ) : member.revoked ? null : (
                        <Button
                          variant="outline"
                          size="default"
                          onClick={() => openRevoke(member)}
                        >
                          Revoke access
                          <span className="sr-only">
                            {" "}
                            for {member.name}
                          </span>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setTarget(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {target ? `Revoke ${target.name}'s access?` : "Revoke access?"}
            </DialogTitle>
            <DialogDescription>
              {target?.name ?? "This member"} will be signed out now and can't
              open the admin until access is restored. Their past activity
              stays in the log.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep access</Button>
            </DialogClose>
            <Button variant="destructive" onClick={revokeAccess}>
              Revoke access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
