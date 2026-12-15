"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPage, Badge, Confirm, DataTable, Empty, ErrorNote, Labeled, Loading, Panel, useToast } from "@/components/admin/ui";
import { FormGrid, RichTextArea, Select, TextInput, focusFirstError } from "@/components/admin/form";
import { ImageField, Thumb } from "@/components/admin/media";
import { EditDialog } from "@/components/admin/views/library";
import { qs, send, useApi, type Paged } from "@/lib/admin/use-api";
import { apiRaw } from "@/lib/api/client";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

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


interface MemberHit {
  userId: string;
  name: string;
  email: string;
  type: string;
  affiliation: string;
}
/** The member record behind a hit, for filling the rest of the form. */
interface MemberDetail {
  profile: null | { position: string; membershipLabel: string | null; bio: string; photoId: string | null; photoUrl: string | null };
}

/**
 * The name field, with existing mentors and mentees offered as you type.
 *
 * Most of the team are already members, so retyping their details invites
 * mistakes. Picking one fills the rest of the form from their profile; the
 * field stays a plain text box, so anyone who is not a member is typed in as
 * before and the suggestions are simply ignored.
 */
function NameField({
  value,
  onChange,
  onPick,
  errors,
}: {
  value: string;
  onChange: (v: string) => void;
  onPick: (m: MemberHit) => void | Promise<void>;
  errors: Errors;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);

  // Debounced, so a search is not fired on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setQuery(value.trim()), 250);
    return () => clearTimeout(t);
  }, [value]);

  const hits = useApi<Paged<MemberHit>>(open && query.length >= 2 ? `/admin/members${qs({ q: query, pageSize: 6 })}` : null);
  const items = hits.data?.items ?? [];

  // A click anywhere else closes the list; a blur alone would fire before the click lands.
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);

  function choose(m: MemberHit) {
    setOpen(false);
    setActive(-1);
    void onPick(m);
  }

  const error = errors.name;
  return (
    <div ref={box} className="relative">
      <Labeled id={`f-${id}`} label="Name" error={error} hint="Start typing to find an existing mentor or mentee, or type a new name.">
        <Input
          id={`f-${id}`}
          name="name"
          value={value}
          autoComplete="off"
          placeholder="e.g. Dr. Nadia Refat…"
          role="combobox"
          aria-expanded={open && items.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-invalid={!!error || undefined}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") return setOpen(false);
            if (!items.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((i) => (i + 1) % items.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
            } else if (e.key === "Enter" && active >= 0) {
              e.preventDefault();
              choose(items[active]!);
            }
          }}
        />
      </Labeled>
      {hits.loading && <Spinner className="absolute top-[2.6rem] right-3 text-faint-ink" />}
      {open && items.length > 0 && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-md border border-rule bg-surface py-1 shadow-[0_18px_40px_-20px_rgba(32,33,36,0.45)]"
        >
          <li className="flex items-center gap-2 px-3 py-1.5 text-xs text-faint-ink">
            <Search className="size-3.5" aria-hidden /> Existing members
          </li>
          {items.map((m, i) => (
            <li key={m.userId} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(m)}
                className={cn("block w-full px-3 py-2 text-left", i === active ? "bg-brand-wash" : "hover:bg-paper")}
              >
                <span className="block text-sm font-medium text-ink">{m.name}</span>
                <span className="block truncate text-xs text-muted-ink">
                  {m.affiliation || m.email} · {m.type}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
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
            <NameField
              value={edit.form.name}
              onChange={(v) => set({ name: v })}
              errors={errors}
              onPick={async (hit) => {
                // The list has only name and affiliation; the rest comes from the member's own record.
                set({ name: hit.name });
                const res = await apiRaw<MemberDetail>(`/admin/members/${hit.userId}`);
                if (!res.ok) {
                  toast("error", res.message);
                  return;
                }
                const prof = res.data.profile;
                if (!prof) {
                  toast("error", "That account has no member profile to copy from.");
                  return;
                }
                set({
                  name: hit.name,
                  role: prof.membershipLabel || prof.position || edit.form.role,
                  bio: prof.bio || edit.form.bio,
                  // Both records point at the same media row; nothing here deletes it.
                  photo: { id: prof.photoId, url: prof.photoUrl, changed: !!prof.photoId },
                });
                toast("success", `Filled from ${hit.name}'s member profile.`);
              }}
            />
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
