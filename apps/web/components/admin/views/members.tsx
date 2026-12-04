"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { richToPlainText } from "@ritechs/shared";
import { FormGrid, RichTextArea, Select, TextInput, focusFirstError } from "@/components/admin/form";
import { ImageField } from "@/components/admin/media";
import { RichContent } from "@/components/page/rich-text";
import { useAdmin } from "@/components/admin/shell";
import { AdminPage, Badge, Confirm, DataTable, Empty, ErrorNote, Labeled, Loading, Pager, Panel, fmtDate, label, statusTone, useToast } from "@/components/admin/ui";
import { qs, send, useApi, type Paged } from "@/lib/admin/use-api";
import { useUrlState } from "@/lib/admin/url-state";
import { routes } from "@/lib/site";
import { cn } from "@/lib/utils";

interface MemberRow {
  userId: string;
  slug: string;
  type: "mentor" | "mentee";
  status: string;
  name: string;
  email: string;
  emailVerified: boolean;
  banned: boolean | null;
  affiliation: string;
  country: string | null;
  featured: boolean;
  createdAt: string;
}
interface ChangeRow {
  id: string;
  userId: string;
  name: string;
  email: string;
  fromType: string;
  toType: string;
  reason: string;
  status: string;
  createdAt: string;
}

function Tabs({ tab, onTab }: { tab: string; onTab: (t: string) => void }) {
  const tabs = [
    ["members", "Members"],
    ["changes", "Type Change Requests"],
  ] as const;
  return (
    <div role="tablist" aria-label="Members" className="flex gap-1 border-b border-rule">
      {tabs.map(([id, text]) => (
        <button
          key={id}
          role="tab"
          aria-selected={tab === id}
          onClick={() => onTab(id)}
          className={`-mb-px min-h-11 border-b-2 px-3 text-sm font-medium transition-colors ${tab === id ? "border-brand text-brand" : "border-transparent text-muted-ink hover:text-ink"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function MembersView() {
  const url = useUrlState();
  const tab = url.get("tab", "members");
  const [q, setQ] = useState(url.get("q"));
  const path = `/admin/members${qs({ type: url.get("type"), status: url.get("status"), q: url.get("q"), page: url.page, pageSize: 25 })}`;
  const members = useApi<Paged<MemberRow>>(tab === "members" ? path : null);
  const changes = useApi<Paged<ChangeRow>>(tab === "changes" ? `/admin/members/change-requests${qs({ status: url.get("cstatus", "pending"), page: url.page })}` : null);
  const toast = useToast();
  const [selected, setSelected] = useState<string[]>([]);
  const [bulk, setBulk] = useState<"approve" | "reject" | null>(null);
  const [bulkNote, setBulkNote] = useState("");
  const selectable = url.get("status") === "pending";
  const rows = members.data?.items ?? [];
  const allOnPage = rows.length > 0 && rows.every((r) => selected.includes(r.userId));

  return (
    <AdminPage title="Members" description="Review applications, approve mentors and mentees, and manage memberships.">
      <Tabs tab={tab} onTab={(t) => url.set({ tab: t === "members" ? null : t })} />
      {tab === "members" ? (
        <Panel>
          <form
            className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              url.set({ q });
            }}
          >
            <label className="sr-only" htmlFor="m-q">
              Search members
            </label>
            <Input id="m-q" type="search" name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email or affiliation…" spellCheck={false} />
            <label className="sr-only" htmlFor="m-type">
              Type
            </label>
            <NativeSelect id="m-type" value={url.get("type")} onChange={(e) => url.set({ type: e.target.value })}>
              <option value="">All types</option>
              <option value="mentor">Mentors</option>
              <option value="mentee">Mentees</option>
            </NativeSelect>
            <label className="sr-only" htmlFor="m-status">
              Status
            </label>
            <NativeSelect id="m-status" value={url.get("status")} onChange={(e) => url.set({ status: e.target.value })}>
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="suspended">Suspended</option>
            </NativeSelect>
            <Button type="submit" variant="outline">
              Search
            </Button>
          </form>
          <div className="mt-5">
            {members.error && <ErrorNote message={members.error.message} onRetry={members.reload} />}
            {members.loading && !members.data && <Loading />}
            {members.data && members.data.items.length === 0 && <Empty title="No members match" text="Try a different search or clear the filters." />}
            {members.data && members.data.items.length > 0 && (
              <>
                {selectable && (
                  <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-rule bg-paper px-4 py-2.5">
                    <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink md:min-h-9">
                      <input type="checkbox" className="size-4 accent-[var(--brand)]" checked={allOnPage} onChange={(e) => setSelected(e.target.checked ? rows.map((r) => r.userId) : [])} />
                      Select all on this page
                    </label>
                    <span className="text-sm text-muted-ink numerals-tabular">{selected.length} selected</span>
                    <div className="ml-auto flex gap-2">
                      <Button size="sm" variant="outline" disabled={!selected.length} onClick={() => { setBulkNote(""); setBulk("reject"); }}>
                        Reject Selected
                      </Button>
                      <Button size="sm" disabled={!selected.length} onClick={() => { setBulkNote(""); setBulk("approve"); }}>
                        Approve Selected
                      </Button>
                    </div>
                  </div>
                )}
                <DataTable
                  caption="Members"
                  rows={members.data.items}
                  rowKey={(r) => r.userId}
                  onRowHref={(r) => `/admin/members/${r.userId}`}
                  linkKey="name"
                  columns={[
                    ...(selectable
                      ? [{
                          key: "sel",
                          header: "Select",
                          className: "w-12",
                          cell: (r: MemberRow) => (
                            <input
                              type="checkbox"
                              aria-label={`Select ${r.name}`}
                              className="size-4 accent-[var(--brand)]"
                              checked={selected.includes(r.userId)}
                              onChange={(e) => setSelected(e.target.checked ? [...selected, r.userId] : selected.filter((x) => x !== r.userId))}
                            />
                          ),
                        }]
                      : []),
                    { key: "name", header: "Name", cell: (r) => r.name },
                    { key: "email", header: "Email", cell: (r) => <span className="break-all text-muted-ink">{r.email}</span>, hideBelow: "lg" },
                    { key: "type", header: "Type", cell: (r) => label(r.type) },
                    {
                      key: "status",
                      header: "Status",
                      cell: (r) => (
                        <span className="flex flex-wrap gap-1">
                          <Badge tone={statusTone(r.status)}>{label(r.status)}</Badge>
                          {!r.emailVerified && <Badge tone="neutral">Email unconfirmed</Badge>}
                          {r.featured && <Badge tone="brand">Featured</Badge>}
                        </span>
                      ),
                    },
                    { key: "aff", header: "Affiliation", cell: (r) => r.affiliation || "—", hideBelow: "md" },
                    { key: "joined", header: "Joined", cell: (r) => fmtDate(r.createdAt), hideBelow: "sm" },
                  ]}
                />
                <Pager page={members.data.page} pages={members.data.pages} total={members.data.total} onPage={(p) => url.set({ page: p })} />
              </>
            )}
          </div>
        </Panel>
      ) : (
        <Panel>
          <div className="max-w-xs">
            <Labeled id="c-status" label="Show">
              <NativeSelect id="c-status" value={url.get("cstatus", "pending")} onChange={(e) => url.set({ cstatus: e.target.value })}>
                <option value="pending">Waiting for review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </NativeSelect>
            </Labeled>
          </div>
          <div className="mt-5">
            {changes.error && <ErrorNote message={changes.error.message} onRetry={changes.reload} />}
            {changes.loading && !changes.data && <Loading />}
            {changes.data && changes.data.items.length === 0 && <Empty title="No requests" text="Members can ask to switch between mentor and mentee from their account." />}
            {changes.data?.items.map((c) => (
              <article key={c.id} className="border-b border-rule py-4 last:border-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/admin/members/${c.userId}`} className="font-medium text-brand hover:underline">
                    {c.name}
                  </Link>
                  <Badge tone={statusTone(c.status)}>{label(c.status)}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-ink">
                  {label(c.fromType)} → {label(c.toType)} · {fmtDate(c.createdAt)}
                </p>
                <RichContent value={c.reason} compact className="mt-2 max-w-[70ch] text-[0.9375rem] text-ink" />
                {c.status === "pending" && (
                  <div className="mt-3 flex gap-2">
                    {(["approve", "reject"] as const).map((action) => (
                      <Button
                        key={action}
                        size="sm"
                        variant={action === "approve" ? "default" : "outline"}
                        onClick={async () => {
                          const res = await send(`/admin/members/change-requests/${c.id}/review`, "POST", { action });
                          if (res.ok) {
                            toast("success", action === "approve" ? `${c.name} is now a ${c.toType}.` : "Request rejected.");
                            void changes.reload();
                          } else toast("error", res.message);
                        }}
                      >
                        {action === "approve" ? "Approve" : "Reject"}
                      </Button>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </Panel>
      )}
      {bulk && (
        <Confirm
          open
          onOpenChange={(v) => !v && setBulk(null)}
          title={bulk === "reject" ? `Reject ${selected.length} Application${selected.length === 1 ? "" : "s"}?` : `Approve ${selected.length} Member${selected.length === 1 ? "" : "s"}?`}
          description={bulk === "reject" ? "Each person gets the polite rejection email. Use this to clear spam sign-ups too." : "Each person gets an approval email. Approved mentors appear in the public directory."}
          confirmLabel={bulk === "reject" ? "Reject" : "Approve"}
          pendingLabel={bulk === "reject" ? "Rejecting…" : "Approving…"}
          destructive={bulk === "reject"}
          onConfirm={async () => {
            const res = await send<{ done: number; failed: { userId: string; message: string }[] }>("/admin/members/review-bulk", "POST", { userIds: selected, action: bulk, ...(bulkNote ? { note: bulkNote } : {}) });
            if (!res.ok) {
              toast("error", res.message);
              return true;
            }
            toast(res.data.failed.length ? "error" : "success", `${res.data.done} done${res.data.failed.length ? `, ${res.data.failed.length} not changed (${res.data.failed[0]!.message})` : "."}`);
            setSelected([]);
            void members.reload();
          }}
        >
          {bulk === "reject" && (
            <RichTextArea id="bulk-note" label="Note (optional, included in the email)" value={bulkNote} onChange={setBulkNote} rows={2} max={500} />
          )}
        </Confirm>
      )}
    </AdminPage>
  );
}

/* --------------------------------- detail -------------------------------- */

interface MemberDetail {
  user: { id: string; name: string; email: string; emailVerified: boolean; role: string; twoFactorEnabled: boolean | null; createdAt: string };
  profile: null | {
    type: string;
    status: string;
    slug: string;
    firstName: string;
    lastName: string;
    gender: string | null;
    phoneE164: string | null;
    position: string;
    qualification: string | null;
    affiliation: string;
    country: string | null;
    city: string | null;
    bio: string;
    researchField: string | null;
    links: Record<string, string>;
    membershipLabel: string | null;
    featured: boolean;
    showInDirectory: boolean;
    photoId: string | null;
    photoUrl: string | null;
    reviewedAt: string | null;
    reviewNote: string | null;
    legacyId: number | null;
    expertise: { id: string; name: string }[];
  };
  account: { banned: boolean | null; banReason: string | null; lastLoginAt: string | null };
}

type Action = "approve" | "reject" | "suspend" | "reinstate";
const ACTION_TEXT: Record<Action, { title: string; description: string; confirm: string; pending: string; destructive?: boolean }> = {
  approve: { title: "Approve This Member?", description: "They get an email saying they are approved. Approved mentors appear in the public directory.", confirm: "Approve", pending: "Approving…" },
  reject: { title: "Reject This Application?", description: "They get a polite email. Add a note if you want to explain why (it is included in the email).", confirm: "Reject", pending: "Rejecting…", destructive: true },
  suspend: { title: "Suspend This Member?", description: "They are signed out everywhere and cannot sign in until reinstated. The note is kept internally.", confirm: "Suspend", pending: "Suspending…", destructive: true },
  reinstate: { title: "Reinstate This Member?", description: "Their account works again and their membership becomes approved.", confirm: "Reinstate", pending: "Reinstating…" },
};

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[10rem_1fr]">
      <dt className="text-sm text-faint-ink">{k}</dt>
      <dd className="text-[0.9375rem] break-words text-ink">{v || "—"}</dd>
    </div>
  );
}

const LINK_FIELDS: [string, string][] = [
  ["orcid", "ORCID"],
  ["scholar", "Google Scholar"],
  ["scopus", "Scopus"],
  ["researchgate", "ResearchGate"],
  ["website", "Website"],
];
const MAX_EXPERTISE = 12;

type MemberProfile = NonNullable<MemberDetail["profile"]>;

/**
 * The editable copy of a member's record. There is no password field here and
 * the API refuses one: staff correct a member's details, they never hold the
 * member's credentials. Membership type and status are missing on purpose too —
 * those move through the Decision buttons, which record the change and email
 * the member.
 */
function draftOf(p: MemberProfile) {
  return {
    firstName: p.firstName,
    lastName: p.lastName,
    membershipLabel: p.membershipLabel ?? "",
    position: p.position,
    qualification: p.qualification ?? "",
    affiliation: p.affiliation,
    country: p.country ?? "",
    city: p.city ?? "",
    phoneE164: p.phoneE164 ?? "",
    gender: p.gender ?? "",
    researchField: p.researchField ?? "",
    bio: p.bio ?? "",
    links: Object.fromEntries(LINK_FIELDS.map(([k]) => [k, p.links?.[k] ?? ""])) as Record<string, string>,
    expertiseIds: p.expertise.map((e) => e.id).sort(),
    photoId: p.photoId ?? "",
    // Display only; the API is sent photoId. An old-site photo has a url but no id.
    photoUrl: p.photoUrl,
  };
}
type Draft = ReturnType<typeof draftOf>;

function MemberProfileForm({ userId, profile, onCancel, onSaved }: { userId: string; profile: MemberProfile; onCancel: () => void; onSaved: () => Promise<void> }) {
  const toast = useToast();
  const original = useMemo(() => draftOf(profile), [profile]);
  const [form, setForm] = useState<Draft>(original);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const topics = useApi<{ id: string; name: string }[]>("/expertise");
  const set = (patch: Partial<Draft>) => setForm((f) => ({ ...f, ...patch }));

  /** Only what changed: sending the whole record would overwrite a field edited elsewhere meanwhile. */
  function changes() {
    const body: Record<string, unknown> = {};
    for (const key of Object.keys(original) as (keyof Draft)[]) {
      if (key === "links" || key === "expertiseIds" || key === "photoUrl") continue;
      if (form[key] !== original[key]) body[key] = form[key];
    }
    // A photo imported from the old site has a url but no id, so removing it changes
    // neither side's photoId. Send it anyway, or the legacy path would survive the save.
    if (!form.photoUrl && original.photoUrl) body.photoId = "";
    if (LINK_FIELDS.some(([k]) => form.links[k] !== original.links[k])) body.links = form.links;
    const now = [...form.expertiseIds].sort();
    if (now.length !== original.expertiseIds.length || now.some((id, i) => id !== original.expertiseIds[i])) body.expertiseIds = now;
    return body;
  }

  async function save() {
    const body = changes();
    if (!Object.keys(body).length) return onCancel();
    setSaving(true);
    const res = await send(`/admin/members/${userId}`, "PATCH", body);
    setSaving(false);
    if (!res.ok) {
      setErrors(res.fields ?? {});
      if (res.fields) focusFirstError(res.fields);
      return toast("error", res.message);
    }
    setErrors({});
    toast("success", "Member updated.");
    await onSaved();
  }

  function toggleTopic(id: string) {
    setForm((f) => {
      if (f.expertiseIds.includes(id)) return { ...f, expertiseIds: f.expertiseIds.filter((x) => x !== id) };
      if (f.expertiseIds.length >= MAX_EXPERTISE) return f;
      return { ...f, expertiseIds: [...f.expertiseIds, id] };
    });
  }

  // Keep a value the old site recorded (or anything outside the list) selectable, so saving never changes it silently.
  const genderOptions: [string, string][] = [["", "Not recorded"], ["Male", "Male"], ["Female", "Female"]];
  if (form.gender && !genderOptions.some(([v]) => v === form.gender)) genderOptions.push([form.gender, form.gender]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className="space-y-5"
    >
      <ImageField
        label="Photo"
        purpose="avatar"
        url={form.photoUrl}
        name={`${form.firstName} ${form.lastName}`.trim()}
        hint="JPEG, PNG, WebP or GIF. Replacing it deletes the old file."
        onChange={({ id, url }) => set({ photoId: id ?? "", photoUrl: url })}
      />

      <FormGrid>
        <TextInput id="firstName" label="First name" value={form.firstName} onChange={(v) => set({ firstName: v })} errors={errors} autoComplete="off" />
        <TextInput id="lastName" label="Last name" value={form.lastName} onChange={(v) => set({ lastName: v })} errors={errors} autoComplete="off" />
        <TextInput id="position" label="Position" value={form.position} onChange={(v) => set({ position: v })} errors={errors} />
        <TextInput id="qualification" label="Qualification" value={form.qualification} onChange={(v) => set({ qualification: v })} errors={errors} />
        <TextInput id="affiliation" label="Affiliation" value={form.affiliation} onChange={(v) => set({ affiliation: v })} errors={errors} className="sm:col-span-2" />
        <TextInput id="city" label="Location" value={form.city} onChange={(v) => set({ city: v })} errors={errors} hint="Free text, e.g. Dhaka, Bangladesh" />
        <TextInput id="country" label="Country" value={form.country} onChange={(v) => set({ country: v.toUpperCase().slice(0, 2) })} errors={errors} hint="Two-letter code, e.g. BD" maxLength={2} spellCheck={false} />
        <TextInput id="phoneE164" label="Phone" value={form.phoneE164} onChange={(v) => set({ phoneE164: v })} errors={errors} hint="International format, e.g. +8801713672876" inputMode="tel" />
        <Select id="gender" label="Gender" value={form.gender} onChange={(v) => set({ gender: v })} options={genderOptions} errors={errors} />
        <TextInput id="researchField" label="Research field" value={form.researchField} onChange={(v) => set({ researchField: v })} errors={errors} />
        <TextInput id="membershipLabel" label="Membership label" value={form.membershipLabel} onChange={(v) => set({ membershipLabel: v })} errors={errors} hint='Shown instead of the type, e.g. "Advisor"' />
      </FormGrid>

      <RichTextArea id="bio" label="Biography" value={form.bio} onChange={(v) => set({ bio: v })} errors={errors} variant="short" />

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm text-faint-ink">Links</legend>
        <FormGrid>
          {LINK_FIELDS.map(([key, text]) => (
            <TextInput key={key} id={`links.${key}`} label={text} value={form.links[key] ?? ""} onChange={(v) => set({ links: { ...form.links, [key]: v } })} errors={errors} placeholder="https://…" inputMode="url" spellCheck={false} />
          ))}
        </FormGrid>
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm text-faint-ink">
          Expertise <span className="numerals-tabular">({form.expertiseIds.length}/{MAX_EXPERTISE})</span>
        </legend>
        {!topics.data ? (
          <p className="text-sm text-faint-ink">Loading areas…</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {topics.data.map((t) => {
              const on = form.expertiseIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleTopic(t.id)}
                  className={cn("rounded-full border px-3 py-1.5 text-sm transition-colors", on ? "border-brand bg-brand text-white" : "border-rule bg-surface text-muted-ink hover:border-brand/50")}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center gap-2 border-t border-rule pt-4">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save Changes"}</Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <p className="w-full text-xs text-faint-ink">
          Membership type and status are changed with the Decision buttons. Passwords are never shown here and cannot be set — ask the member to use the reset link on the sign-in page.
        </p>
      </div>
    </form>
  );
}

export function MemberDetailView({ userId }: { userId: string }) {
  const me = useAdmin();
  const router = useRouter();
  const toast = useToast();
  const m = useApi<MemberDetail>(`/admin/members/${userId}`);
  const [action, setAction] = useState<Action | null>(null);
  const [note, setNote] = useState("");
  const [del, setDel] = useState(false);
  const [editing, setEditing] = useState(false);

  if (m.error) return <AdminPage title="Member"><ErrorNote message={m.error.message} onRetry={m.reload} /></AdminPage>;
  if (!m.data) return <AdminPage title="Member"><Loading /></AdminPage>;
  const { user, profile: p, account } = m.data;
  const actions: Action[] = !p ? [] : p.status === "pending" ? ["approve", "reject"] : p.status === "approved" ? ["suspend"] : p.status === "rejected" ? ["approve"] : ["reinstate"];

  async function toggle(field: "featured" | "showInDirectory", value: boolean) {
    const res = await send(`/admin/members/${userId}`, "PATCH", { [field]: value });
    if (res.ok) {
      toast("success", "Saved.");
      void m.reload();
    } else toast("error", res.message);
  }

  return (
    <AdminPage
      title={user.name}
      description={user.email}
      actions={
        <>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/members">
              <ArrowLeft aria-hidden /> All Members
            </Link>
          </Button>
          {p?.status === "approved" && p.type === "mentor" && (
            <Button asChild variant="outline" size="sm">
              <Link href={routes.mentor(p.slug)} target="_blank" rel="noopener">
                Public Profile <ExternalLink aria-hidden />
              </Link>
            </Button>
          )}
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Panel
          title="Profile"
          actions={
            p && !editing ? (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Pencil aria-hidden /> Edit
              </Button>
            ) : null
          }
        >
          {!p ? (
            <Empty title="No member profile" text="This account was created on the old site but the member never completed the registration form." />
          ) : editing ? (
            <MemberProfileForm
              userId={userId}
              profile={p}
              onCancel={() => setEditing(false)}
              onSaved={async () => {
                setEditing(false);
                await m.reload();
              }}
            />
          ) : (
            <dl className="divide-y divide-rule">
              <Row k="Membership" v={<span className="flex flex-wrap gap-1.5"><Badge tone="brand">{p.membershipLabel ?? label(p.type)}</Badge><Badge tone={statusTone(p.status)}>{label(p.status)}</Badge></span>} />
              <Row k="Position" v={p.position} />
              <Row k="Qualification" v={p.qualification} />
              <Row k="Affiliation" v={p.affiliation} />
              <Row k="Location" v={p.city && p.country && !p.city.toLowerCase().includes(new Intl.DisplayNames(["en-GB"], { type: "region" }).of(p.country)?.toLowerCase() ?? "~") ? `${p.city} · ${p.country}` : (p.city ?? p.country)} />
              <Row k="Phone" v={p.phoneE164} />
              <Row k="Gender" v={p.gender} />
              <Row k="Research field" v={p.researchField} />
              <Row k="Expertise" v={p.expertise.map((e) => e.name).join(", ")} />
              <Row
                k="Links"
                v={
                  Object.keys(p.links ?? {}).length ? (
                    <ul className="space-y-1">
                      {Object.entries(p.links).map(([k, href]) => (
                        <li key={k}>
                          <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="text-brand underline-offset-4 hover:underline">
                            {({ orcid: "ORCID", scholar: "Google Scholar", scopus: "Scopus", researchgate: "ResearchGate", website: "Website" } as Record<string, string>)[k] ?? label(k)}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null
                }
              />
              <Row k="Biography" v={p.bio ? <RichContent value={p.bio} compact /> : null} />
              {p.legacyId && <Row k="Old site id" v={<span className="numerals-tabular">{p.legacyId}</span>} />}
            </dl>
          )}
        </Panel>

        <div className="space-y-6">
          {p && (
            <Panel title="Decision">
              <p className="text-sm text-muted-ink">
                {p.reviewedAt ? `Last reviewed ${fmtDate(p.reviewedAt)}.` : "Not reviewed yet."}
                {p.reviewNote ? ` Note: ${richToPlainText(p.reviewNote)}` : ""}
              </p>
              {!user.emailVerified && !p.legacyId && <p className="mt-2 text-sm text-warning">Email not confirmed yet — approval is possible once they confirm.</p>}
              {!user.emailVerified && p.legacyId && <p className="mt-2 text-sm text-muted-ink">Applied on the old site, which did not confirm email addresses. Approving also marks their email as confirmed.</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {actions.map((a) => (
                  <Button key={a} variant={a === "approve" || a === "reinstate" ? "default" : "outline"} onClick={() => { setNote(""); setAction(a); }}>
                    {label(a)}
                  </Button>
                ))}
              </div>
              <div className="mt-5 space-y-2 border-t border-rule pt-4">
                <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink">
                  <input type="checkbox" className="size-4 accent-[var(--brand)]" checked={p.featured} onChange={(e) => void toggle("featured", e.target.checked)} />
                  Featured on the homepage
                </label>
                <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink">
                  <input type="checkbox" className="size-4 accent-[var(--brand)]" checked={p.showInDirectory} onChange={(e) => void toggle("showInDirectory", e.target.checked)} />
                  Shown in the mentoring directory
                </label>
              </div>
            </Panel>
          )}
          <Panel title="Account">
            <dl className="divide-y divide-rule">
              <Row k="Email" v={user.emailVerified ? <Badge tone="success">Confirmed</Badge> : <Badge tone="warning">Not confirmed</Badge>} />
              <Row k="Two-factor" v={user.twoFactorEnabled ? "On" : "Off"} />
              <Row k="Last sign-in" v={fmtDate(account.lastLoginAt, true)} />
              <Row k="Joined" v={fmtDate(user.createdAt)} />
              {account.banned && <Row k="Suspended" v={account.banReason} />}
            </dl>
            {me.role === "admin" && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-rule pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const res = await send<{ revoked: number }>(`/admin/security/users/${userId}/revoke-sessions`, "POST");
                    toast(res.ok ? "success" : "error", res.ok ? `Signed out of ${res.data.revoked} session(s).` : res.message);
                  }}
                >
                  Sign Out Everywhere
                </Button>
                {user.role === "user" && (
                  <Button variant="outline" size="sm" className="border-destructive/40 text-destructive hover:border-destructive hover:bg-destructive-wash" onClick={() => setDel(true)}>
                    Delete Account
                  </Button>
                )}
              </div>
            )}
          </Panel>
        </div>
      </div>

      {action && (
        <Confirm
          open
          onOpenChange={(v) => !v && setAction(null)}
          title={ACTION_TEXT[action].title}
          description={ACTION_TEXT[action].description}
          confirmLabel={ACTION_TEXT[action].confirm}
          pendingLabel={ACTION_TEXT[action].pending}
          destructive={ACTION_TEXT[action].destructive}
          onConfirm={async () => {
            const res = await send(`/admin/members/${userId}/review`, "POST", { action, ...(note ? { note } : {}) });
            if (!res.ok) {
              toast("error", res.message);
              return true;
            }
            toast("success", `${user.name}: ${ACTION_TEXT[action].confirm.toLowerCase()}d.`.replace("ed d.", "ed."));
            void m.reload();
          }}
        >
          {action !== "approve" && action !== "reinstate" && (
            <RichTextArea id="review-note" label="Note (optional)" value={note} onChange={setNote} rows={3} max={500} />
          )}
        </Confirm>
      )}
      <Confirm
        open={del}
        onOpenChange={setDel}
        title="Delete This Account?"
        description="The account, profile and photo are deleted permanently. Their event sign-ups stay, without the link to the account. This cannot be undone."
        confirmLabel="Delete Permanently"
        pendingLabel="Deleting…"
        destructive
        onConfirm={async () => {
          const res = await send(`/admin/members/${userId}`, "DELETE");
          if (!res.ok) {
            toast("error", res.message);
            return true;
          }
          toast("success", "Account deleted.");
          router.replace("/admin/members");
        }}
      />
    </AdminPage>
  );
}
