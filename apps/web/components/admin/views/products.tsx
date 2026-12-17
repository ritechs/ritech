"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPage, Badge, Confirm, DataTable, Empty, ErrorNote, Loading, Panel, Tabs, useToast } from "@/components/admin/ui";
import { Check, FormGrid, Repeater, Select, TextArea, TextInput, focusFirstError } from "@/components/admin/form";
import { ImageField } from "@/components/admin/media";
import { EditDialog } from "@/components/admin/views/library";
import { ICON_CHOICES } from "@/components/products/product-bits";
import { send, useApi } from "@/lib/admin/use-api";
import { parseVideo } from "@/lib/video";
import { apiRaw } from "@/lib/api/client";

type Errors = Record<string, string>;
const orNull = (v: string) => (v.trim() ? v.trim() : null);
const slugify = (v: string) =>
  v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);

type Stage = "available" | "beta" | "development" | "prototype";

interface Row {
  id: string;
  slug: string;
  name: string;
  category: string;
  stage: Stage;
  status: "draft" | "published";
  featured: boolean;
  tagline: string;
  terms: string | null;
  icon: string;
  position: number;
}

interface Stat { value: string; label: string }
interface Feature { title: string; text: string; icon?: string }
interface Step { title: string; text: string; code?: string }
interface Audience { title: string; text: string }
interface Pair { label: string; value: string }
interface Faq { question: string; answer: string }
interface Video { url: string; title?: string }
interface Tier { name: string; price: string; per?: string; features: string[]; action?: string; featured?: boolean }
/** One validation-table row, edited as bar-separated cells. */
interface VRow { cells: string }

interface Form {
  slug: string;
  name: string;
  category: string;
  stage: Stage;
  status: string;
  featured: boolean;
  tagline: string;
  terms: string;
  icon: string;
  showGroundTrack: boolean;
  photo: { id: string | null; url: string | null; changed: boolean };

  eyebrow: string;
  headline: string;
  summary: string;
  ctaLabel: string;
  ctaHref: string;
  highlights: string;
  heroStats: Stat[];

  problemHeading: string;
  problemBody: string;
  problemLead: string;
  features: Feature[];

  methodHeading: string;
  methodLead: string;
  steps: Step[];

  validationHeading: string;
  validationText: string;
  validationSource: string;
  validationLimitations: string;
  validationColumns: string;
  validationRows: { cells: string }[];

  audiences: Audience[];
  specs: Pair[];
  release: Pair[];
  citation: string;

  tiers: Tier[];
  accessNote: string;
  videos: Video[];
  faqs: Faq[];
}

const blankForm = (): Form => ({
  slug: "", name: "", category: "Software", stage: "development", status: "draft", featured: false,
  tagline: "", terms: "", icon: "package", showGroundTrack: false,
  photo: { id: null, url: null, changed: false },
  eyebrow: "", headline: "", summary: "", ctaLabel: "", ctaHref: "", highlights: "", heroStats: [],
  problemHeading: "", problemBody: "", problemLead: "", features: [],
  methodHeading: "", methodLead: "", steps: [],
  validationHeading: "", validationText: "", validationSource: "", validationLimitations: "",
  validationColumns: "", validationRows: [],
  audiences: [], specs: [], release: [], citation: "",
  tiers: [], accessNote: "", videos: [], faqs: [],
});

/** One product in full, as the API returns it. */
interface Detail extends Row {
  showGroundTrack: boolean;
  heroUrl: string | null;
  eyebrow: string | null; headline: string | null; summary: string | null;
  ctaLabel: string | null; ctaHref: string | null;
  highlights: string[]; heroStats: Stat[];
  problemHeading: string | null; problemBody: string | null; problemLead: string | null;
  features: Feature[];
  methodHeading: string | null; methodLead: string | null; steps: Step[];
  validationHeading: string | null; validationText: string | null;
  validationSource: string | null; validationLimitations: string | null;
  validationColumns: string[]; validationRows: string[][];
  audiences: Audience[]; specs: Pair[]; release: Pair[]; citation: string | null;
  tiers: Tier[]; accessNote: string | null; videos: Video[]; faqs: Faq[];
}

const toForm = (d: Detail): Form => ({
  slug: d.slug, name: d.name, category: d.category, stage: d.stage, status: d.status,
  featured: d.featured, tagline: d.tagline, terms: d.terms ?? "", icon: d.icon,
  showGroundTrack: d.showGroundTrack,
  photo: { id: null, url: d.heroUrl, changed: false },
  eyebrow: d.eyebrow ?? "", headline: d.headline ?? "", summary: d.summary ?? "",
  ctaLabel: d.ctaLabel ?? "", ctaHref: d.ctaHref ?? "",
  highlights: d.highlights.join("\n"), heroStats: d.heroStats,
  problemHeading: d.problemHeading ?? "", problemBody: d.problemBody ?? "", problemLead: d.problemLead ?? "",
  features: d.features,
  methodHeading: d.methodHeading ?? "", methodLead: d.methodLead ?? "", steps: d.steps,
  validationHeading: d.validationHeading ?? "", validationText: d.validationText ?? "",
  validationSource: d.validationSource ?? "", validationLimitations: d.validationLimitations ?? "",
  validationColumns: d.validationColumns.join(" | "),
  validationRows: d.validationRows.map((cells) => ({ cells: cells.join(" | ") })),
  audiences: d.audiences, specs: d.specs, release: d.release, citation: d.citation ?? "",
  tiers: d.tiers, accessNote: d.accessNote ?? "", videos: d.videos ?? [], faqs: d.faqs,
});

const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);
const cells = (v: string) => v.split("|").map((s) => s.trim());

const MEDIA_ORIGINS = [process.env.NEXT_PUBLIC_MEDIA_URL, process.env.NEXT_PUBLIC_LEGACY_ASSET_BASE].flatMap((v) => {
  try {
    return v && /^https:\/\//.test(v) ? [new URL(v).origin] : [];
  } catch {
    return [];
  }
});

/** What the pasted address will do on the page, said plainly. */
function videoHint(url: string): string {
  if (!url.trim()) return "Paste a YouTube or Vimeo address, or a video file from your media library.";
  const v = parseVideo(url, MEDIA_ORIGINS);
  if (!v) return "That is not a valid https address, so nothing will be shown.";
  if (v.kind === "youtube") return "YouTube — plays on the page, no cookies until the visitor presses play.";
  if (v.kind === "vimeo") return "Vimeo — plays on the page.";
  if (v.kind === "file") return "Video file — plays on the page.";
  return "This address cannot be embedded, so the page will show a link to it instead.";
}

const ICON_OPTIONS: [string, string][] = ICON_CHOICES.map((k) => [k, k]);

const STAGES: [string, string][] = [
  ["available", "Available"],
  ["beta", "Public beta"],
  ["development", "In development"],
  ["prototype", "Research prototype"],
];

/** Products on /products and /products/<slug>. */
export function ProductsView() {
  const toast = useToast();
  const list = useApi<Row[]>("/admin/products");
  const [edit, setEdit] = useState<{ id: string | null; form: Form } | null>(null);
  const [tab, setTab] = useState("basics");
  const [errors, setErrors] = useState<Errors>({});
  const [del, setDel] = useState<Row | null>(null);
  const [saving, startSaving] = useTransition();
  const [loadingOne, setLoadingOne] = useState(false);

  const rows = list.data ?? [];

  function openNew() {
    setErrors({});
    setTab("basics");
    setEdit({ id: null, form: blankForm() });
  }

  /** The list carries card fields only, so the full record is fetched to edit. */
  async function openExisting(row: Row) {
    setErrors({});
    setTab("basics");
    setLoadingOne(true);
    const res = await apiRaw<Detail>(`/admin/products/${row.id}`);
    setLoadingOne(false);
    if (!res.ok) {
      toast("error", res.message);
      return;
    }
    setEdit({ id: row.id, form: toForm(res.data) });
  }

  function save() {
    if (!edit) return;
    const f = edit.form;
    startSaving(async () => {
      const res = await send(edit.id ? `/admin/products/${edit.id}` : "/admin/products", edit.id ? "PUT" : "POST", {
        slug: slugify(f.slug || f.name),
        name: f.name.trim(),
        category: f.category.trim() || "Software",
        stage: f.stage,
        status: f.status,
        featured: f.featured,
        tagline: f.tagline.trim(),
        terms: orNull(f.terms),
        icon: f.icon,
        showGroundTrack: f.showGroundTrack,
        eyebrow: orNull(f.eyebrow),
        headline: orNull(f.headline),
        summary: orNull(f.summary),
        ctaLabel: orNull(f.ctaLabel),
        ctaHref: orNull(f.ctaHref),
        highlights: lines(f.highlights),
        heroStats: f.heroStats,
        problemHeading: orNull(f.problemHeading),
        problemBody: orNull(f.problemBody),
        problemLead: orNull(f.problemLead),
        features: f.features,
        methodHeading: orNull(f.methodHeading),
        methodLead: orNull(f.methodLead),
        steps: f.steps,
        validationHeading: orNull(f.validationHeading),
        validationText: orNull(f.validationText),
        validationSource: orNull(f.validationSource),
        validationLimitations: orNull(f.validationLimitations),
        validationColumns: f.validationColumns.trim() ? cells(f.validationColumns) : [],
        validationRows: f.validationRows.map((r) => cells(r.cells)).filter((r) => r.some(Boolean)),
        audiences: f.audiences,
        specs: f.specs,
        release: f.release,
        citation: orNull(f.citation),
        tiers: f.tiers,
        accessNote: orNull(f.accessNote),
        videos: f.videos
          .filter((v) => v.url.trim())
          .map((v) => ({ url: v.url.trim(), title: v.title?.trim() || undefined })),
        faqs: f.faqs,
        ...(edit.id ? {} : { position: rows.length }),
        ...(f.photo.changed ? { heroImageId: f.photo.id } : {}),
      });
      if (!res.ok) {
        setErrors(res.fields ?? {});
        focusFirstError(res.fields ?? {});
        if (!res.fields) toast("error", res.message);
        return;
      }
      toast("success", edit.id ? "Product updated." : "Product added.");
      setEdit(null);
      void list.reload();
    });
  }

  /** Swaps a row with its neighbour; both are saved so the order is never half-applied. */
  async function move(index: number, by: -1 | 1) {
    const a = rows[index];
    const b = rows[index + by];
    if (!a || !b) return;
    const one = await apiRaw<Detail>(`/admin/products/${a.id}`);
    const two = await apiRaw<Detail>(`/admin/products/${b.id}`);
    if (!one.ok || !two.ok) {
      toast("error", "Could not reorder just now.");
      return;
    }
    const results = await Promise.all([
      send(`/admin/products/${a.id}`, "PUT", { ...one.data, position: b.position }),
      send(`/admin/products/${b.id}`, "PUT", { ...two.data, position: a.position }),
    ]);
    const bad = results.find((r) => !r.ok);
    if (bad && !bad.ok) toast("error", bad.message);
    void list.reload();
  }

  const set = (patch: Partial<Form>) => edit && setEdit({ ...edit, form: { ...edit.form, ...patch } });
  const f = edit?.form;

  return (
    <AdminPage
      title="Products"
      description="What appears on the Products page and each product's own page."
      actions={
        <Button onClick={openNew}>
          <Plus aria-hidden /> Add Product
        </Button>
      }
    >
      <Panel>
        {list.error && <ErrorNote message={list.error.message} onRetry={list.reload} />}
        {(list.loading && !list.data) || loadingOne ? <Loading /> : null}
        {list.data && rows.length === 0 && (
          <Empty title="No products yet" text="Add the first product and it appears on the Products page." />
        )}
        {rows.length > 0 && (
          <DataTable
            caption="Products"
            rows={rows}
            rowKey={(r) => r.id}
            columns={[
              {
                key: "name",
                header: "Product",
                cell: (r) => (
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 font-medium text-ink">
                      {r.name}
                      {r.featured && <Star aria-label="Flagship" className="size-3.5 fill-highlight text-highlight" />}
                    </span>
                    <span className="block truncate text-xs text-muted-ink">{r.tagline}</span>
                  </span>
                ),
              },
              { key: "category", header: "Category", cell: (r) => r.category, hideBelow: "md" },
              {
                key: "stage",
                header: "Stage",
                cell: (r) => <Badge tone={r.stage === "available" ? "success" : undefined}>{STAGES.find(([v]) => v === r.stage)?.[1] ?? r.stage}</Badge>,
                hideBelow: "sm",
              },
              {
                key: "status",
                header: "Status",
                cell: (r) => (r.status === "published" ? <Badge tone="success">Published</Badge> : <Badge>Draft</Badge>),
              },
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
                hideBelow: "md",
              },
              {
                key: "edit",
                header: "",
                className: "text-right",
                cell: (r) => (
                  <Button variant="ghost" size="sm" onClick={() => void openExisting(r)} aria-label={`Edit ${r.name}`}>
                    <Pencil aria-hidden /> Edit
                  </Button>
                ),
              },
            ]}
          />
        )}
      </Panel>

      {edit && f && (
        <EditDialog
          open
          onOpenChange={(v) => !v && setEdit(null)}
          title={edit.id ? `Edit ${f.name || "Product"}` : "Add Product"}
          saving={saving}
          onSave={save}
          onDelete={edit.id ? () => setDel(rows.find((r) => r.id === edit.id) ?? null) : undefined}
        >
          <Tabs
            label="Product sections"
            value={tab}
            onChange={setTab}
            tabs={[
              ["basics", "Basics"],
              ["hero", "Hero"],
              ["sections", "Sections"],
              ["evidence", "Evidence"],
              ["access", "Access"],
              ["faq", "FAQ"],
            ]}
          />

          {tab === "basics" && (
            <div className="space-y-4 pt-4">
              <FormGrid>
                <TextInput id="name" label="Name" value={f.name} onChange={(v) => set({ name: v })} errors={errors} placeholder="e.g. OrbitFL" />
                <TextInput id="slug" label="Address (slug)" value={f.slug} onChange={(v) => set({ slug: v })} errors={errors} hint={`/products/${slugify(f.slug || f.name) || "…"}`} />
                <TextInput id="category" label="Category" value={f.category} onChange={(v) => set({ category: v })} errors={errors} placeholder="Software, Course, Toolkit…" />
                <Select id="stage" label="Readiness" value={f.stage} onChange={(v) => set({ stage: v as Stage })} options={STAGES} errors={errors} />
                <Select id="status" label="Status" value={f.status} onChange={(v) => set({ status: v })} options={[["published", "Published"], ["draft", "Draft (hidden)"]]} errors={errors} />
                <TextInput id="terms" label="Price or access (optional)" value={f.terms} onChange={(v) => set({ terms: v })} errors={errors} placeholder="From £35 · Free · Partnership" />
              </FormGrid>
              <TextArea id="tagline" label="One-line description" value={f.tagline} onChange={(v) => set({ tagline: v })} errors={errors} rows={2} hint="Shown on the product card. Write it so a non-specialist understands it." />
              <FormGrid>
                <Select id="icon" label="Card icon" value={f.icon} onChange={(v) => set({ icon: v })} options={ICON_OPTIONS} errors={errors} />
                <div className="flex flex-col justify-end gap-1">
                  <Check id="featured" label="Flagship — show large at the top" checked={f.featured} onChange={(v) => set({ featured: v })} />
                  <Check id="ground" label="Draw the orbital ground track" checked={f.showGroundTrack} onChange={(v) => set({ showGroundTrack: v })} />
                </div>
              </FormGrid>
              <ImageField
                label="Hero image"
                purpose="cover"
                url={f.photo.url}
                name={f.name}
                onChange={(v) => set({ photo: { ...v, changed: true } })}
                hint="Used unless the ground track is on. Without either, the card icon is shown."
              />
            </div>
          )}

          {tab === "hero" && (
            <div className="space-y-4 pt-4">
              <FormGrid>
                <TextInput id="eyebrow" label="Eyebrow (optional)" value={f.eyebrow} onChange={(v) => set({ eyebrow: v })} errors={errors} placeholder="RiTECHS Products · Orbital Analysis" />
                <TextInput id="headline" label="Headline (optional)" value={f.headline} onChange={(v) => set({ headline: v })} errors={errors} />
              </FormGrid>
              <TextArea id="summary" label="Hero paragraph" value={f.summary} onChange={(v) => set({ summary: v })} errors={errors} rows={3} />
              <FormGrid>
                <TextInput id="ctaLabel" label="Button text" value={f.ctaLabel} onChange={(v) => set({ ctaLabel: v })} errors={errors} placeholder="Request access" />
                <TextInput id="ctaHref" label="Button link" value={f.ctaHref} onChange={(v) => set({ ctaHref: v })} errors={errors} placeholder="/contact" />
              </FormGrid>
              <TextArea id="highlights" label="Flagship bullet points" value={f.highlights} onChange={(v) => set({ highlights: v })} errors={errors} rows={4} hint="One per line. Shown only when this is the flagship product." />
              <Repeater<Stat>
                title="Hero figures"
                items={f.heroStats}
                onChange={(heroStats) => set({ heroStats })}
                blank={() => ({ value: "", label: "" })}
                addLabel="Add figure"
                render={(item, update, i) => (
                  <FormGrid>
                    <TextInput id={`stat-v-${i}`} label="Figure" value={item.value} onChange={(v) => update({ value: v })} placeholder="<1.2 km" />
                    <TextInput id={`stat-l-${i}`} label="Caption" value={item.label} onChange={(v) => update({ label: v })} placeholder="Position RMS at epoch" />
                  </FormGrid>
                )}
              />
            </div>
          )}

          {tab === "sections" && (
            <div className="space-y-6 pt-4">
              <div className="space-y-4">
                <TextInput id="problemHeading" label="Problem heading" value={f.problemHeading} onChange={(v) => set({ problemHeading: v })} errors={errors} />
                <TextArea id="problemBody" label="Problem paragraph" value={f.problemBody} onChange={(v) => set({ problemBody: v })} errors={errors} rows={4} />
                <TextArea id="problemLead" label="Closing line" value={f.problemLead} onChange={(v) => set({ problemLead: v })} errors={errors} rows={2} />
              </div>
              <Repeater<Feature>
                title="Capabilities"
                items={f.features}
                onChange={(features) => set({ features })}
                blank={() => ({ title: "", text: "", icon: "package" })}
                addLabel="Add capability"
                render={(item, update, i) => (
                  <div className="space-y-3">
                    <FormGrid>
                      <TextInput id={`feat-t-${i}`} label="Title" value={item.title} onChange={(v) => update({ title: v })} />
                      <Select id={`feat-i-${i}`} label="Icon" value={item.icon ?? "package"} onChange={(v) => update({ icon: v })} options={ICON_OPTIONS} />
                    </FormGrid>
                    <TextArea id={`feat-x-${i}`} label="Description" value={item.text} onChange={(v) => update({ text: v })} rows={3} />
                  </div>
                )}
              />
              <div className="space-y-4">
                <FormGrid>
                  <TextInput id="methodHeading" label="Method heading" value={f.methodHeading} onChange={(v) => set({ methodHeading: v })} errors={errors} placeholder="How it works" />
                </FormGrid>
                <TextArea id="methodLead" label="Method introduction" value={f.methodLead} onChange={(v) => set({ methodLead: v })} errors={errors} rows={3} />
              </div>
              <Repeater<Step>
                title="Method stages"
                items={f.steps}
                onChange={(steps) => set({ steps })}
                blank={() => ({ title: "", text: "" })}
                addLabel="Add stage"
                render={(item, update, i) => (
                  <div className="space-y-3">
                    <TextInput id={`step-t-${i}`} label="Title" value={item.title} onChange={(v) => update({ title: v })} />
                    <TextArea id={`step-x-${i}`} label="Description" value={item.text} onChange={(v) => update({ text: v })} rows={3} />
                    <TextInput id={`step-c-${i}`} label="Code line (optional)" value={item.code ?? ""} onChange={(v) => update({ code: v })} />
                  </div>
                )}
              />
              <Repeater<Video>
                title="Videos"
                items={f.videos}
                onChange={(videos) => set({ videos })}
                blank={() => ({ url: "", title: "" })}
                addLabel="Add video"
                render={(item, update, i) => (
                  <div className="space-y-3">
                    <TextInput
                      id={`vid-u-${i}`}
                      label="Video address"
                      value={item.url}
                      onChange={(v) => update({ url: v })}
                      placeholder="https://www.youtube.com/watch?v=…"
                      hint={videoHint(item.url)}
                    />
                    <TextInput
                      id={`vid-t-${i}`}
                      label="Caption (optional)"
                      value={item.title ?? ""}
                      onChange={(v) => update({ title: v })}
                      placeholder="e.g. Tracking the ISS in two minutes"
                    />
                  </div>
                )}
              />
              <Repeater<Audience>
                title="Who it is for"
                items={f.audiences}
                onChange={(audiences) => set({ audiences })}
                blank={() => ({ title: "", text: "" })}
                addLabel="Add audience"
                render={(item, update, i) => (
                  <div className="space-y-3">
                    <TextInput id={`aud-t-${i}`} label="Audience" value={item.title} onChange={(v) => update({ title: v })} />
                    <TextArea id={`aud-x-${i}`} label="Why it suits them" value={item.text} onChange={(v) => update({ text: v })} rows={2} />
                  </div>
                )}
              />
            </div>
          )}

          {tab === "evidence" && (
            <div className="space-y-6 pt-4">
              <div className="space-y-4">
                <TextInput id="validationHeading" label="Validation heading" value={f.validationHeading} onChange={(v) => set({ validationHeading: v })} errors={errors} />
                <TextArea id="validationText" label="How it was checked" value={f.validationText} onChange={(v) => set({ validationText: v })} errors={errors} rows={4} />
                <TextArea id="validationLimitations" label="Known limitations" value={f.validationLimitations} onChange={(v) => set({ validationLimitations: v })} errors={errors} rows={4} hint="Saying what the product cannot do reads as confidence. Leave empty to hide the box." />
                <TextInput id="validationSource" label="Source note" value={f.validationSource} onChange={(v) => set({ validationSource: v })} errors={errors} />
                <TextInput id="validationColumns" label="Table headings" value={f.validationColumns} onChange={(v) => set({ validationColumns: v })} errors={errors} hint="Separate each column with a vertical bar: Time from epoch | Along-track RMS | Radial RMS" />
              </div>
              <Repeater<VRow>
                title="Table rows"
                items={f.validationRows}
                onChange={(validationRows) => set({ validationRows })}
                blank={() => ({ cells: "" })}
                addLabel="Add row"
                render={(item, update, i) => (
                  <TextInput id={`vrow-${i}`} label={`Row ${i + 1}`} value={item.cells} onChange={(v) => update({ cells: v })} hint="Cells separated by a vertical bar." />
                )}
              />
              <Repeater<Pair>
                title="Specifications"
                items={f.specs}
                onChange={(specs) => set({ specs })}
                blank={() => ({ label: "", value: "" })}
                addLabel="Add specification"
                render={(item, update, i) => (
                  <FormGrid>
                    <TextInput id={`spec-l-${i}`} label="Label" value={item.label} onChange={(v) => update({ label: v })} />
                    <TextInput id={`spec-v-${i}`} label="Value" value={item.value} onChange={(v) => update({ value: v })} />
                  </FormGrid>
                )}
              />
              <Repeater<Pair>
                title="Release details"
                items={f.release}
                onChange={(release) => set({ release })}
                blank={() => ({ label: "", value: "" })}
                addLabel="Add detail"
                render={(item, update, i) => (
                  <FormGrid>
                    <TextInput id={`rel-l-${i}`} label="Label" value={item.label} onChange={(v) => update({ label: v })} />
                    <TextInput id={`rel-v-${i}`} label="Value" value={item.value} onChange={(v) => update({ value: v })} />
                  </FormGrid>
                )}
              />
              <TextArea id="citation" label="Citation (optional)" value={f.citation} onChange={(v) => set({ citation: v })} errors={errors} rows={3} hint="Academic users expect a copy-ready reference." />
            </div>
          )}

          {tab === "access" && (
            <div className="space-y-6 pt-4">
              <Repeater<Tier>
                title="Licence tiers"
                items={f.tiers}
                onChange={(tiers) => set({ tiers })}
                blank={() => ({ name: "", price: "", per: "", features: [], action: "", featured: false })}
                addLabel="Add tier"
                render={(item, update, i) => (
                  <div className="space-y-3">
                    <FormGrid>
                      <TextInput id={`tier-n-${i}`} label="Name" value={item.name} onChange={(v) => update({ name: v })} placeholder="Academic" />
                      <TextInput id={`tier-p-${i}`} label="Price" value={item.price} onChange={(v) => update({ price: v })} placeholder="Free · £420 · On request" />
                      <TextInput id={`tier-u-${i}`} label="Under the price" value={item.per ?? ""} onChange={(v) => update({ per: v })} placeholder="Per department, per year" />
                      <TextInput id={`tier-a-${i}`} label="Button text" value={item.action ?? ""} onChange={(v) => update({ action: v })} placeholder="Request a quote" />
                    </FormGrid>
                    <TextArea id={`tier-f-${i}`} label="What it includes" value={item.features.join("\n")} onChange={(v) => update({ features: lines(v) })} rows={4} hint="One per line." />
                    <Check id={`tier-h-${i}`} label="Highlight this tier" checked={!!item.featured} onChange={(v) => update({ featured: v })} />
                  </div>
                )}
              />
              <TextArea id="accessNote" label="Note under the tiers" value={f.accessNote} onChange={(v) => set({ accessNote: v })} errors={errors} rows={2} />
            </div>
          )}

          {tab === "faq" && (
            <div className="pt-4">
              <Repeater<Faq>
                title="Questions"
                items={f.faqs}
                onChange={(faqs) => set({ faqs })}
                blank={() => ({ question: "", answer: "" })}
                addLabel="Add question"
                render={(item, update, i) => (
                  <div className="space-y-3">
                    <TextInput id={`faq-q-${i}`} label="Question" value={item.question} onChange={(v) => update({ question: v })} />
                    <TextArea id={`faq-a-${i}`} label="Answer" value={item.answer} onChange={(v) => update({ answer: v })} rows={3} />
                  </div>
                )}
              />
            </div>
          )}
        </EditDialog>
      )}

      <Confirm
        open={!!del}
        onOpenChange={(v) => !v && setDel(null)}
        title="Remove This Product?"
        description={`${del?.name ?? ""} and its page are removed from the site. Any image stays in the media library. Setting it to Draft hides it instead, and can be undone.`}
        confirmLabel="Remove"
        pendingLabel="Removing…"
        destructive
        onConfirm={async () => {
          if (!del) return false;
          const res = await send(`/admin/products/${del.id}`, "DELETE");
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
