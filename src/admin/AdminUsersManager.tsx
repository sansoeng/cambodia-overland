import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api, ROLE_LABELS, type AdminRole, type AdminUser } from "./adminApi";
import {
  Badge,
  Banner,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FieldShell,
  Modal,
  Select,
  Spinner,
  TextInput,
  Toggle,
  formatDate,
} from "./ui";

const ROLE_OPTIONS: { value: AdminRole; label: string; hint: string }[] = [
  { value: "owner", label: ROLE_LABELS.owner, hint: "Controls everything, including adding, editing and removing admin users and roles." },
  { value: "admin", label: ROLE_LABELS.admin, hint: "Can edit content and use the rest of the admin console, but cannot add, edit or remove admin users or roles." },
  { value: "viewer", label: ROLE_LABELS.viewer, hint: "Can only view content in read-only mode. Cannot edit content or open other admin sections." },
];

const roleMeta = (role: AdminUser["role"]) =>
  ROLE_OPTIONS.find((option) => option.value === role) ?? ROLE_OPTIONS[ROLE_OPTIONS.length - 1];

const roleTone = (role: AdminUser["role"]): "blue" | "green" | "slate" => {
  if (role === "owner") return "blue";
  if (role === "admin") return "green";
  return "slate";
};

const displayPhone = (phone: string) => {
  const match = phone.match(/^855(\d+)$/);
  if (!match) return phone;
  const local = `0${match[1]}`;
  if (local.length === 9) return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  if (local.length === 10) return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  return local;
};

type FormState = {
  name: string;
  phoneNumber: string;
  role: AdminRole;
  active: boolean;
};

export default function AdminUsersManager() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<FormState>({ name: "", phoneNumber: "", role: "viewer", active: true });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api.listAdminUsers();
      setUsers(result.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load admin users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", phoneNumber: "", role: "viewer", active: true });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (user: AdminUser) => {
    setEditing(user);
    setForm({ name: user.name, phoneNumber: displayPhone(user.phoneNumber), role: user.role, active: user.active });
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditing(null);
    setFormError("");
  };

  const save = async () => {
    if (!form.name.trim()) {
      setFormError("Full name is required.");
      return;
    }
    if (!form.phoneNumber.trim()) {
      setFormError("A Cambodian phone number is required.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await api.patchAdminUser(editing.id, {
          name: form.name.trim(),
          phoneNumber: form.phoneNumber.trim(),
          role: form.role,
          active: form.active,
        });
        toast.success("Admin user updated.");
      } else {
        await api.createAdminUser({
          name: form.name.trim(),
          phoneNumber: form.phoneNumber.trim(),
          role: form.role,
          active: form.active,
        });
        toast.success("Admin user added.");
      }
      setModalOpen(false);
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save this admin user");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (user: AdminUser) => {
    setBusyId(user.id);
    setError("");
    try {
      await api.deleteAdminUser(user.id);
      toast.success(`Removed ${user.name}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove this admin user");
    } finally {
      setBusyId(null);
    }
  };

  const roleHint = roleMeta(form.role).hint;

  return (
    <div className="adm-page">
      <header className="adm-page-head">
        <div>
          <p className="adm-eyebrow">Admin <em>·</em> Access</p>
          <h1 className="adm-title">Admin Users</h1>
          <p className="adm-sub">
            Add team members with their Cambodian phone number and role. At sign-in they must enter that same phone number and
            confirm it with Telegram. Super admins control everything; admins can edit content but cannot manage users or roles;
            viewers can only view content.
          </p>
        </div>
        <div className="adm-actions">
          <Button onClick={() => void load()} disabled={loading}>Refresh</Button>
          <Button variant="primary" onClick={openCreate}>Add admin</Button>
        </div>
      </header>

      {error && <Banner tone="error">{error}</Banner>}

      <Banner tone="info">
        Shared-whitelist super admins configured on the server (such as @thendLP) always keep Super admin access and are not listed here.
        Changes to users made here apply immediately; removing or disabling a user signs them out on their next request.
      </Banner>

      {loading ? (
        <div className="py-10"><Spinner label="Loading admin users" /></div>
      ) : users.length === 0 ? (
        <EmptyState title="No admin users yet">
          <p className="mt-1 text-sm text-[var(--base-content-tertiary)]">
            Use <strong>Add admin</strong> to register a team member's name, Cambodian phone number and role.
          </p>
        </EmptyState>
      ) : (
        <div className="grid gap-3">
          {users.map((user) => (
            <Card key={user.id}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-base font-semibold">{user.name}</h2>
                    <Badge tone={roleTone(user.role)}>{roleMeta(user.role).label}</Badge>
                    <Badge tone={user.active ? "green" : "red"}>{user.active ? "Active" : "Disabled"}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-[var(--base-content-secondary)]">
                    {displayPhone(user.phoneNumber)}
                    <span className="text-[var(--base-content-tertiary)]"> · {user.phoneNumber}</span>
                  </p>
                  <p className="mt-1 text-xs text-[var(--base-content-tertiary)]">
                    {user.username ? `Telegram @${user.username}` : user.telegramId ? `Telegram ID ${user.telegramId}` : "Telegram not linked yet"}
                    {" · "}Added {formatDate(user.createdAt)}
                    {user.createdBy ? ` by ${user.createdBy}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button size="sm" onClick={() => openEdit(user)} disabled={busyId === user.id}>Edit</Button>
                  <Button size="sm" variant="danger" onClick={() => setDeleteTarget(user)} disabled={busyId === user.id}>Remove</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? "Edit admin user" : "Add admin user"} onClose={closeModal}>
        <div className="flex flex-col gap-4">
          {formError && <Banner tone="error">{formError}</Banner>}
          <FieldShell label="Full name" required>
            <TextInput
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="e.g. Sokha Chan"
              maxLength={120}
            />
          </FieldShell>
          <FieldShell
            label="Cambodian phone number"
            required
            hint="Local format like 070 733 994 or +855 70 733 994. Only Cambodian numbers are accepted, and this must match the Telegram account's verified phone number."
          >
            <TextInput
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={form.phoneNumber}
              onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))}
              placeholder="070 733 994"
            />
          </FieldShell>
          <FieldShell label="Role" required hint={roleHint}>
            <Select
              value={form.role}
              onChange={(event) => setForm((current) => ({ ...current, role: event.target.value as AdminRole }))}
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Select>
          </FieldShell>
          <Toggle
            checked={form.active}
            onChange={(value) => setForm((current) => ({ ...current, active: value }))}
            label="Active — allow this admin to sign in"
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button onClick={closeModal} disabled={saving}>Cancel</Button>
            <Button variant="primary" onClick={() => void save()} disabled={saving}>
              {saving ? "Saving…" : editing ? "Save changes" : "Add admin"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Remove ${deleteTarget?.name ?? "this admin"}?`}
        description="They will no longer be able to sign in to the admin console. This cannot be undone."
        confirmLabel="Remove admin"
        destructive
        onConfirm={() => {
          if (deleteTarget) void remove(deleteTarget);
          setDeleteTarget(null);
        }}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      />
    </div>
  );
}
