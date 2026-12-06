"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPage, Badge, Confirm, DataTable, Empty, ErrorNote, Loading, Panel, useToast } from "@/components/admin/ui";
import { FormGrid, RichTextArea, Select, TextInput, focusFirstError } from "@/components/admin/form";
import { ImageField, Thumb } from "@/components/admin/media";
import { EditDialog } from "@/components/admin/views/library";
import { send, useApi } from "@/lib/admin/use-api";

type Errors = Record<string, string>;
const orNull = (v: string) => (v.trim() ? v.trim() : null);

interface TeamMember {
  id: string;
  name: string;
  role: string;
  since: string | null;
  bio: string | null;
  photoUrl: string | null;
  position: number;
  status: "draft" | "published";
}
interface Form {
  name: string;
  role: string;
  since: string;
  bio: string;
  status: string;
  photo: { id: string | null; url: string | null; changed: boolean };
}

/** The About → Team page. Order is what the public page uses, top to bottom. */
export function TeamView() {
  const toast = useToast();
  const list = useApi<TeamMember[]>("/admin/team");
  const [edit, setEdit] = useState<{ id: string | null; form: Form } | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [del, setDel] = useState<TeamMember | null>(null);
  const [saving, startSaving] = useTransition();

  const rows = list.data ?? [];

  const open = (m?: TeamMember) => {
    setErrors({});
    setEdit({
      id: m?.id ?? null,
      form: {
        name: m?.name ?? "",
        role: m?.role ?? "",
        since: m?.since ?? "",
        bio: m?.bio ?? "",
        status: m?.status ?? "published",
        photo: { id: null, url: m?.photoUrl ?? null, changed: false },
      },
    });
  };

  function save() {
    if (!edit) return;
    const f = edit.form;
    startSaving(async () => {
      const res = await send(edit.id ? `/admin/team/${edit.id}` : "/admin/team", edit.id ? "PUT" : "POST", {
        name: f.name.trim(),
        role: f.role.trim(),
        since: orNull(f.since),
        bio: f.bio || null,
        status: f.status,
        // New entries go to the end; an existing one keeps the place it has.
        ...(edit.id ? {} : { position: rows.length }),
        ...(f.photo.changed ? { photoId: f.photo.id } : {}),
      });
      if (!res.ok) {
        setErrors(res.fields ?? {});
        focusFirstError(res.fields ?? {});
        if (!res.fields) toast("error", res.message);
        return;
      }
      toast("success", edit.id ? "Team member updated." : "Team member added.");
      setEdit(null);
      void list.reload();
    });
  }

  /** Swaps a row with its neighbour. Both are saved, so the order is never half-applied. */
  async function move(index: number, by: -1 | 1) {
    const a = rows[index];
    const b = rows[index + by];
    if (!a || !b) return;
    const results = await Promise.all([
      send(`/admin/team/${a.id}`, "PUT", { name: a.name, role: a.role, since: a.since, bio: a.bio, status: a.status, position: b.position }),
      send(`/admin/team/${b.id}`, "PUT", { name: b.name, role: b.role, since: b.since, bio: b.bio, status: b.status, position: a.position }),
    ]);
    const bad = results.find((r) => !r.ok);
    if (bad && !bad.ok) toast("error", bad.message);
    void list.reload();
  }

  const set = (patch: Partial<Form>) => edit && setEdit({ ...edit, form: { ...edit.form, ...patch } });

  return (
    <AdminPage
      title="Team"
      description="The people shown on the About → Team page, in this order."
      actions={
        <Button onClick={() => open()}>
          <Plus aria-hidden /> Add Person
        </Button>
      }
    >
      <Panel>
        {list.error && <ErrorNote message={list.error.message} onRetry={list.reload} />}
        {list.loading && !list.data && <Loading />}
        {list.data && rows.length === 0 && <Empty title="Nobody listed yet" text="Add the first person and they appear on the Team page." />}
        {rows.length > 0 && (
          <DataTable
            caption="Team"
            rows={rows}
            rowKey={(r) => r.id}
            columns={[
              {
                key: "name",
                header: "Person",
                cell: (r) => (
                  <span className="flex items-center gap-3">
                    <Thumb src={r.photoUrl} name={r.name} />
                    <span className="min-w-0">
                      <span className="block font-medium text-ink">{r.name}</span>
                      <span className="block text-xs text-muted-ink">{r.role}</span>
                    </span>
                  </span>
                ),
              },
              { key: "since", header: "Period", cell: (r) => r.since ?? "—", hideBelow: "md" },
              { key: "status", header: "Status", cell: (r) => (r.status === "published" ? <Badge tone="success">Published</Badge> : <Badge>Draft</Badge>) },
              {
                key: "order",
                header: "Order",
                cell: (r) => {
                  const i = rows.findIndex((x) => x.id === r.id);
                  return (
                    <span className="flex gap-1">
                      <Button variant="ghost" size="sm" disabled={i === 0} onClick={() => void move(i, -1)} aria-label={`Move ${r.name} up`}>
                        <ArrowUp aria-hidden />
                      </Button>
                      <Button variant="ghost" size="sm" disabled={i === rows.length - 1} onClick={() => void move(i, 1)} aria-label={`Move ${r.name} down`}>
                        <ArrowDown aria-hidden />
                      </Button>
                    </span>
                  );
                },
                hideBelow: "sm",
              },
              {
                key: "edit",
                header: "",
                className: "text-right",
                cell: (r) => (
                  <Button variant="ghost" size="sm" onClick={() => open(r)} aria-label={`Edit ${r.name}`}>
                    <Pencil aria-hidden /> Edit
                  </Button>
                ),
              },
            ]}
          />
        )}
      </Panel>

      {edit && (
        <EditDialog
          open
          onOpenChange={(v) => !v && setEdit(null)}
          title={edit.id ? "Edit Team Member" : "Add Team Member"}
          saving={saving}
          onSave={save}
          onDelete={edit.id ? () => setDel(rows.find((r) => r.id === edit.id) ?? null) : undefined}
        >
          <ImageField
            label="Photo"
            purpose="avatar"
            url={edit.form.photo.url}
            name={edit.form.name}
            onChange={(v) => set({ photo: { ...v, changed: true } })}
            hint="A square portrait works best. Without one, their initials are shown."
          />
          <FormGrid>
            <TextInput id="name" label="Name" value={edit.form.name} onChange={(v) => set({ name: v })} errors={errors} autoComplete="off" placeholder="e.g. Dr. Nadia Refat…" />
            <TextInput id="role" label="Role" value={edit.form.role} onChange={(v) => set({ role: v })} errors={errors} placeholder="e.g. Director…" />
            <TextInput id="since" label="Period (optional)" value={edit.form.since} onChange={(v) => set({ since: v })} errors={errors} placeholder="e.g. 2021 – Present" />
            <Select id="status" label="Status" value={edit.form.status} onChange={(v) => set({ status: v })} options={[["published", "Published"], ["draft", "Draft (hidden)"]]} errors={errors} />
          </FormGrid>
          <RichTextArea id="bio" label="Short biography (optional)" value={edit.form.bio} onChange={(v) => set({ bio: v })} errors={errors} rows={4} max={2000} />
        </EditDialog>
      )}

      <Confirm
        open={!!del}
        onOpenChange={(v) => !v && setDel(null)}
        title="Remove This Person?"
        description={`${del?.name ?? ""} is removed from the Team page. Their photo stays in the media library. Setting them to Draft hides them instead, and can be undone.`}
        confirmLabel="Remove"
        pendingLabel="Removing…"
        destructive
        onConfirm={async () => {
          if (!del) return false;
          const res = await send(`/admin/team/${del.id}`, "DELETE");
          if (!res.ok) {
            toast("error", res.message);
            return false;
          }
          setDel(null);
          setEdit(null);
          toast("success", "Removed.");
          void list.reload();
        }}
      />
    </AdminPage>
  );
}
