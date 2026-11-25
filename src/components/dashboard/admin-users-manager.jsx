"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import DataCollection from "@/components/dashboard/data-collection";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAdminUsers, updateUserRole } from "@/lib/admin-users-api";
import { ROLE_LABELS, ROLE_VALUES } from "@/lib/constants";
import { formatDate } from "@/lib/format";

const initialsFor = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "FM";

function RoleSelect({ user, currentUserId, busy, onChange }) {
  const isSelf = user.id === currentUserId;
  const disabled = isSelf || busy;

  return (
    <div className="flex items-center gap-2">
      <Select value={user.role} onValueChange={(role) => onChange(user, role)} disabled={disabled}>
        <SelectTrigger size="sm" aria-label={`Role for ${user.name}`} className="w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ROLE_VALUES.map((role) => (
            <SelectItem key={role} value={role}>
              {ROLE_LABELS[role]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isSelf ? <Badge variant="outline">You</Badge> : null}
      {busy ? <Loader2 className="size-3.5 animate-spin text-muted-foreground" /> : null}
    </div>
  );
}

export default function AdminUsersManager({ initialUsers = [], currentUserId }) {
  const [users, setUsers] = useState(initialUsers);
  const [roleTarget, setRoleTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const promptRoleChange = (user, role) => {
    if (user.id === currentUserId || role === user.role) return;
    setError("");
    setRoleTarget({ user, role });
  };

  const confirmRoleChange = async () => {
    if (!roleTarget) return;

    setBusyId(roleTarget.user.id);
    try {
      const updated = await updateUserRole(roleTarget.user.id, roleTarget.role);
      setUsers((current) =>
        current.map((user) =>
          user.id === roleTarget.user.id
            ? { ...user, role: updated?.role ?? roleTarget.role }
            : user,
        ),
      );
      toast.success(`${roleTarget.user.name} is now a ${ROLE_LABELS[roleTarget.role]}.`);
      setRoleTarget(null);
      void getAdminUsers()
        .then((data) => setUsers(data))
        .catch(() => {});
    } catch (changeError) {
      toast.error(changeError.message || "Could not change this role.");
      setError(changeError.message || "Could not change this role.");
    } finally {
      setBusyId(null);
    }
  };

  const columns = [
    {
      key: "name",
      label: "User",
      render: (user) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar size="sm">
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {initialsFor(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-semibold">
              {user.name}
              {user.id === currentUserId ? <Badge variant="outline">You</Badge> : null}
            </p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (user) => (
        <RoleSelect
          user={user}
          currentUserId={currentUserId}
          busy={busyId === user.id}
          onChange={promptRoleChange}
        />
      ),
    },
    {
      key: "phone",
      label: "Contact",
      render: (user) => (
        <div>
          <p>{user.phone || "—"}</p>
          <p className="text-xs text-muted-foreground">{user.area || "—"}</p>
        </div>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (user) => formatDate(user.createdAt),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Administrator workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Manage users</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Review every account and change roles when needed. Your own role cannot be changed here.
        </p>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <DataCollection
        columns={columns}
        data={users}
        emptyTitle="No users found"
        emptyDescription="Accounts will appear here once people sign up."
        renderCardHeader={(user) => (
          <div className="flex items-center gap-3 pr-8">
            <Avatar size="sm">
              {user.image ? <AvatarImage src={user.image} alt="" /> : null}
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {initialsFor(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-heading text-base font-semibold">
                {user.name}
                {user.id === currentUserId ? <Badge variant="outline">You</Badge> : null}
              </p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
        )}
      />

      <Dialog open={Boolean(roleTarget)} onOpenChange={(open) => !open && setRoleTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change this role?</DialogTitle>
            <DialogDescription>
              {roleTarget
                ? `${roleTarget.user.name} will change from ${ROLE_LABELS[roleTarget.user.role]} to ${ROLE_LABELS[roleTarget.role]}. This takes effect on their next request.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRoleTarget(null)}
              disabled={Boolean(busyId)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={confirmRoleChange} disabled={Boolean(busyId)}>
              {busyId ? <Loader2 className="animate-spin" /> : null}
              Change role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
