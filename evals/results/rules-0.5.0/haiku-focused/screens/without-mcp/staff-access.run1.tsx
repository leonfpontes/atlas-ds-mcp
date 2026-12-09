import { useState } from "react";
import { ShieldCheck, UserX, Users } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Role = "Owner" | "Manager" | "Cashier" | "Stock Clerk";
type MemberStatus = "active" | "revoked";

type Member = {
  id: string;
  name: string;
  email: string;
  role: Role;
  lastSignIn: string | null;
  status: MemberStatus;
};

const MEMBERS: Member[] = [
  {
    id: "m-1",
    name: "Alice Hartley",
    email: "alice@fernhillmarket.com",
    role: "Owner",
    lastSignIn: "2025-06-14T08:42:00Z",
    status: "active",
  },
  {
    id: "m-2",
    name: "Ben Okafor",
    email: "ben@fernhillmarket.com",
    role: "Manager",
    lastSignIn: "2025-06-13T17:05:00Z",
    status: "active",
  },
  {
    id: "m-3",
    name: "Carmen Ortiz",
    email: "carmen@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: "2025-06-12T09:30:00Z",
    status: "active",
  },
  {
    id: "m-4",
    name: "Dev Patel",
    email: "dev@fernhillmarket.com",
    role: "Stock Clerk",
    lastSignIn: "2025-05-28T12:18:00Z",
    status: "active",
  },
  {
    id: "m-5",
    name: "Erin Walsh",
    email: "erin@fernhillmarket.com",
    role: "Cashier",
    lastSignIn: null,
    status: "active",
  },
  {
    id: "m-6",
    name: "Farid Nasser",
    email: "farid@fernhillmarket.com",
    role: "Stock Clerk",
    lastSignIn: "2025-03-02T10:11:00Z",
    status: "revoked",
  },
];

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

function formatLastSignIn(value: string | null): string {
  return value ? dateFormatter.format(new Date(value)) : "Never";
}

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(MEMBERS);

  const activeCount = members.filter((m) => m.status === "active").length;
  const revokedCount = members.length - activeCount;

  function revokeAccess(id: string) {
    const target = members.find((m) => m.id === id);
    if (!target) return;

    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: "revoked" } : m)),
    );
    toast.success(`Access revoked for ${target.name}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
        <p className="text-sm text-muted-foreground">
          People with access to the Fernhill Market admin.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardDescription>Total members</CardDescription>
            <Users className="size-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{members.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardDescription>Active</CardDescription>
            <ShieldCheck className="size-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{activeCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardDescription>Revoked</CardDescription>
            <UserX className="size-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{revokedCount}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            Revoking access signs the member out and blocks future sign-ins.
          </CardDescription>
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
                const isOwner = member.role === "Owner";
                const isRevoked = member.status === "revoked";

                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback>{initialsOf(member.name)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium">{member.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {member.email}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant={isOwner ? "default" : "secondary"}>
                        {member.role}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-muted-foreground">
                      {formatLastSignIn(member.lastSignIn)}
                    </TableCell>

                    <TableCell>
                      {isRevoked ? (
                        <Badge variant="destructive">Revoked</Badge>
                      ) : (
                        <Badge variant="outline">Active</Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      {isOwner ? (
                        <span className="text-xs text-muted-foreground">
                          Owner access can't be revoked
                        </span>
                      ) : (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isRevoked}
                            >
                              <UserX className="size-4" aria-hidden="true" />
                              {isRevoked ? "Revoked" : "Revoke access"}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Revoke access for {member.name}?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                {member.name} will be signed out immediately and
                                won't be able to sign in until access is restored.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => revokeAccess(member.id)}
                              >
                                Revoke access
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
