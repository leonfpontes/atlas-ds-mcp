import { useMemo, useState } from "react";
import { toast } from "sonner";
import { MoreHorizontal, Search, ShieldOff, ShieldCheck, Copy, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Role = "Owner" | "Admin" | "Store manager" | "Cashier" | "Stock clerk";
type Status = "active" | "revoked";

interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  lastSignIn: string | null;
  status: Status;
}

const CURRENT_USER_ID = "m1";

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

const INITIAL_MEMBERS: Member[] = [
  { id: "m1", name: "Rosa Delgado", email: "rosa@fernhillmarket.com", role: "Owner", lastSignIn: minutesAgo(4), status: "active" },
  { id: "m2", name: "Tobias Wren", email: "tobias@fernhillmarket.com", role: "Admin", lastSignIn: minutesAgo(95), status: "active" },
  { id: "m3", name: "Priya Natarajan", email: "priya@fernhillmarket.com", role: "Store manager", lastSignIn: minutesAgo(60 * 26), status: "active" },
  { id: "m4", name: "Marcus Oyelaran", email: "marcus@fernhillmarket.com", role: "Cashier", lastSignIn: minutesAgo(60 * 5), status: "active" },
  { id: "m5", name: "Hannah Kowalski", email: "hannah@fernhillmarket.com", role: "Cashier", lastSignIn: minutesAgo(60 * 24 * 3), status: "active" },
  { id: "m6", name: "Diego Alvarez", email: "diego@fernhillmarket.com", role: "Stock clerk", lastSignIn: minutesAgo(60 * 24 * 12), status: "active" },
  { id: "m7", name: "Lena Fischer", email: "lena@fernhillmarket.com", role: "Stock clerk", lastSignIn: null, status: "active" },
  { id: "m8", name: "Sam Whitlock", email: "sam@fernhillmarket.com", role: "Cashier", lastSignIn: minutesAgo(60 * 24 * 48), status: "revoked" },
];

const ROLES: Role[] = ["Owner", "Admin", "Store manager", "Cashier", "Stock clerk"];

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const dtf = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

function relativeTime(iso: string) {
  const diffSec = (new Date(iso).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diffSec);
  if (abs < 60) return "Just now";
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(diffSec / 86400), "day");
  return rtf.format(Math.round(diffSec / (86400 * 30)), "month");
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function roleVariant(role: Role): "default" | "secondary" | "outline" {
  if (role === "Owner" || role === "Admin") return "default";
  if (role === "Store manager") return "secondary";
  return "outline";
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("active");
  const [revokeTarget, setRevokeTarget] = useState<Member | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter(
      (m) =>
        (roleFilter === "all" || m.role === roleFilter) &&
        (statusFilter === "all" || m.status === statusFilter) &&
        (q === "" || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)),
    );
  }, [members, query, roleFilter, statusFilter]);

  const activeCount = members.filter((m) => m.status === "active").length;
  const revokedCount = members.length - activeCount;

  const setStatus = (id: string, status: Status) =>
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));

  const confirmRevoke = () => {
    if (!revokeTarget) return;
    const target = revokeTarget;
    setStatus(target.id, "revoked");
    setRevokeTarget(null);
    toast.success(`Access revoked for ${target.name}`, {
      description: "They've been signed out of all devices.",
      action: { label: "Undo", onClick: () => setStatus(target.id, "active") },
    });
  };

  const restore = (m: Member) => {
    setStatus(m.id, "active");
    toast.success(`Access restored for ${m.name}`);
  };

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      toast("Email copied", { description: email });
    } catch {
      toast.error("Couldn't copy email");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
        <p className="text-sm text-muted-foreground">
          People with access to the Fernhill Market admin. {activeCount} active
          {revokedCount > 0 ? `, ${revokedCount} revoked` : ""}.
        </p>
      </header>

      <Card>
        <CardHeader className="gap-4 space-y-0 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <CardTitle>Staff members</CardTitle>
            <CardDescription>Roles and recent sign-in activity.</CardDescription>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                placeholder="Search name or email"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-8 sm:w-60"
                aria-label="Search team members"
              />
            </div>
            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as "all" | Role)}>
              <SelectTrigger className="sm:w-40" aria-label="Filter by role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as "all" | Status)}>
              <SelectTrigger className="sm:w-36" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="revoked">Revoked</SelectItem>
                <SelectItem value="all">All statuses</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-12 text-center">
              <Users className="size-8 text-muted-foreground" aria-hidden="true" />
              <p className="font-medium">No team members found</p>
              <p className="text-sm text-muted-foreground">Try a different search or filter.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setQuery("");
                  setRoleFilter("all");
                  setStatusFilter("all");
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Last sign-in</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((m) => {
                    const isSelf = m.id === CURRENT_USER_ID;
                    const isOwner = m.role === "Owner";
                    const revoked = m.status === "revoked";
                    return (
                      <TableRow key={m.id} className={revoked ? "text-muted-foreground" : undefined}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-9">
                              <AvatarFallback>{initials(m.name)}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 font-medium">
                                <span className="truncate">{m.name}</span>
                                {isSelf && (
                                  <Badge variant="outline" className="text-xs">
                                    You
                                  </Badge>
                                )}
                              </div>
                              <div className="truncate text-sm text-muted-foreground">{m.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={roleVariant(m.role)}>{m.role}</Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm">
                          {m.lastSignIn ? (
                            <time dateTime={m.lastSignIn} title={dtf.format(new Date(m.lastSignIn))}>
                              {relativeTime(m.lastSignIn)}
                            </time>
                          ) : (
                            <span className="text-muted-foreground">Never signed in</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {revoked ? (
                            <Badge variant="destructive">Revoked</Badge>
                          ) : (
                            <Badge variant="secondary">Active</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" aria-label={`Actions for ${m.name}`}>
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>{m.name}</DropdownMenuLabel>
                              <DropdownMenuItem onSelect={() => copyEmail(m.email)}>
                                <Copy className="size-4" />
                                Copy email
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {revoked ? (
                                <DropdownMenuItem onSelect={() => restore(m)}>
                                  <ShieldCheck className="size-4" />
                                  Restore access
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  variant="destructive"
                                  disabled={isSelf || isOwner}
                                  onSelect={() => setRevokeTarget(m)}
                                >
                                  <ShieldOff className="size-4" />
                                  {isSelf ? "Can't revoke yourself" : isOwner ? "Owner can't be revoked" : "Revoke access"}
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={revokeTarget !== null} onOpenChange={(open) => !open && setRevokeTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke access for {revokeTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              {revokeTarget?.name} ({revokeTarget?.email}) will be signed out immediately and won't be able to
              access the Fernhill Market admin. You can restore their access later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRevoke}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Revoke access
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
