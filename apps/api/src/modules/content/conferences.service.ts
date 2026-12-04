import { Inject, Injectable } from "@nestjs/common";
import { schema, type Database } from "@ritechs/db";
import type { eventRegistrationSchema } from "@ritechs/shared";
import { and, asc, count, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import type { z } from "zod";
import { ENV, type Env } from "../../config/env.js";
import { conflict, forbidden, notFound } from "../../common/errors.js";
import { likeEscape, offsetOf, paged, type ListQuery } from "../../common/http.js";
import { RevalidateService } from "../../common/revalidate.service.js";
import { sanitizeRichText } from "../../common/sanitize.js";
import { InjectDb } from "../../database/database.module.js";
import { MailService } from "../../mail/mail.service.js";
import { AuditService } from "../../security/audit.service.js";
import { StorageService } from "../../storage/storage.service.js";
import { toE164 } from "../members/members.service.js";
import type { ConferenceInput } from "./content.schemas.js";

const c = schema.conferences;
const ce = schema.conferenceEditors;

export const isUniqueViolation = (err: unknown) => (err as { code?: string; cause?: { code?: string } }).code === "23505" || (err as { cause?: { code?: string } }).cause?.code === "23505";

@Injectable()
export class ConferencesService {
  constructor(
    @InjectDb() private readonly db: Database,
    @Inject(ENV) private readonly env: Env,
    private readonly storage: StorageService,
    private readonly audit: AuditService,
    private readonly revalidate: RevalidateService,
    private readonly mail: MailService,
  ) {}

  /* ------------------------------ who may edit ----------------------------- */

  /**
   * Admins work on every conference. An editor works only on the ones an admin
   * has assigned to them, so the list they see and the records they may change
   * are the same set — there is no conference they can open but not save.
   */
  private scopedToEditor(role: string | null | undefined) {
    return role !== "admin";
  }

  /** The ids an editor is assigned to. Admins are never asked. */
  private async assignedIds(userId: string) {
    const rows = await this.db.select({ id: ce.conferenceId }).from(ce).where(eq(ce.userId, userId));
    return rows.map((r) => r.id);
  }

  /** Throws unless this user may edit this conference. */
  async assertMayEdit(user: { id: string; role?: string | null }, conferenceId: string) {
    if (!this.scopedToEditor(user.role)) return;
    const [row] = await this.db.select({ userId: ce.userId }).from(ce).where(and(eq(ce.conferenceId, conferenceId), eq(ce.userId, user.id))).limit(1);
    if (!row) throw forbidden("You are not assigned to this conference.", "NOT_ASSIGNED");
  }

  /** The staff assigned to a conference, for the admin panel. */
  async editors(conferenceId: string) {
    return this.db
      .select({ userId: ce.userId, name: schema.user.name, email: schema.user.email, role: schema.user.role, createdAt: ce.createdAt })
      .from(ce)
      .innerJoin(schema.user, eq(schema.user.id, ce.userId))
      .where(eq(ce.conferenceId, conferenceId))
      .orderBy(asc(schema.user.name));
  }

  /** Keeps a conference with the editor who created it; otherwise it would vanish from their own list. */
  async addEditor(conferenceId: string, userId: string, actorId: string) {
    await this.db.insert(ce).values({ conferenceId, userId, assignedBy: actorId }).onConflictDoNothing();
  }

  /** Replaces the assignment list. Admin-only at the route; only staff may be assigned. */
  async setEditors(conferenceId: string, userIds: string[], actorId: string) {
    const [conf] = await this.db.select({ id: c.id }).from(c).where(eq(c.id, conferenceId)).limit(1);
    if (!conf) throw notFound("Conference");
    const wanted = [...new Set(userIds)];
    // Silently dropping a non-staff id would look like it worked, so check and say so.
    const staff = wanted.length
      ? await this.db.select({ id: schema.user.id }).from(schema.user).where(and(inArray(schema.user.id, wanted), inArray(schema.user.role, ["admin", "editor"])))
      : [];
    if (staff.length !== wanted.length) throw conflict("Only staff accounts can be assigned to a conference.", "NOT_STAFF");
    await this.db.transaction(async (tx) => {
      await tx.delete(ce).where(eq(ce.conferenceId, conferenceId));
      if (staff.length) await tx.insert(ce).values(staff.map((u) => ({ conferenceId, userId: u.id, assignedBy: actorId })));
    });
    await this.audit.record({ action: "conference.editors_set", actorId, entityType: "conference", entityId: conferenceId, metadata: { count: staff.length } });
    return this.editors(conferenceId);
  }

  /** `viewer` scopes the staff list: an editor sees only the conferences assigned to them. */
  async list(q: ListQuery & { status?: string }, publicOnly: boolean, viewer?: { id: string; role?: string | null }) {
    const where: SQL[] = [];
    if (publicOnly) where.push(eq(c.status, "published"));
    else if (q.status) where.push(eq(c.status, q.status as "draft"));
    if (q.q) where.push(or(ilike(c.title, `%${likeEscape(q.q)}%`), ilike(c.acronym, `%${likeEscape(q.q)}%`))!);
    if (!publicOnly && viewer && this.scopedToEditor(viewer.role)) {
      const mine = await this.assignedIds(viewer.id);
      // No assignments means no conferences, not every conference.
      if (!mine.length) return paged([], 0, q);
      where.push(inArray(c.id, mine));
    }
    const cond = where.length ? and(...where) : undefined;
    const [items, [{ total }]] = await Promise.all([
      this.db
        .select({ id: c.id, slug: c.slug, acronym: c.acronym, title: c.title, location: c.location, mode: c.mode, startDate: c.startDate, endDate: c.endDate, externalUrl: c.externalUrl, status: c.status, featured: c.featured, spotlightOrder: c.spotlightOrder, updatedAt: c.updatedAt, coverKey: schema.media.storageKey, legacyCoverPath: c.legacyCoverPath })
        .from(c)
        .leftJoin(schema.media, eq(schema.media.id, c.coverId))
        .where(cond)
        .orderBy(sql`${c.startDate} DESC NULLS LAST`, desc(c.createdAt))
        .limit(q.pageSize)
        .offset(offsetOf(q)),
      this.db.select({ total: count() }).from(c).where(cond) as unknown as Promise<[{ total: number }]>,
    ]);
    return paged(items.map(({ coverKey, legacyCoverPath, ...i }) => ({ ...i, coverUrl: this.storage.urlOf(coverKey, legacyCoverPath) })), Number(total), q);
  }

  async get(slugOrId: string, publicOnly: boolean) {
    const isId = /^[0-9a-f-]{36}$/i.test(slugOrId);
    const row = await this.db.query.conferences.findFirst({
      where: { ...(isId ? { id: slugOrId } : { slug: slugOrId }), ...(publicOnly ? { status: "published" as const } : {}) },
      with: {
        cover: true,
        tracks: { orderBy: { position: "asc" } },
        dates: { orderBy: { position: "asc" } },
        fees: { orderBy: { position: "asc" } },
        committee: { orderBy: { position: "asc" } },
        awards: { orderBy: { position: "asc" } },
        sponsorship: { orderBy: { position: "asc" } },
        speakers: { with: { speaker: { with: { photo: true } } }, orderBy: { position: "asc" } },
        sponsors: { with: { organisation: { with: { logo: true } } }, orderBy: { position: "asc" } },
      },
    });
    if (!row) throw notFound("Conference");
    const { cover, speakers, sponsors, createdBy: _cb, legacyId: _l, legacyCoverPath, legacyCallForPapersPath, legacyCameraReadyPath, ...rest } = row;
    const cfp = rest.callForPapersId ? await this.db.query.media.findFirst({ where: { id: rest.callForPapersId } }) : null;
    // Committee portraits are stored as media ids beside the names; one query
    // turns the lot into URLs rather than one per member.
    const photoIds = [...new Set(rest.committee.flatMap((g) => g.memberPhotos).filter(Boolean))];
    const photos = photoIds.length ? await this.db.select({ id: schema.media.id, key: schema.media.storageKey }).from(schema.media).where(inArray(schema.media.id, photoIds)) : [];
    const photoUrl = new Map(photos.map((m) => [m.id, this.storage.urlOf(m.key, null)]));
    return {
      ...rest,
      committee: rest.committee.map((g) => ({ ...g, memberPhotoUrls: g.members.map((_, i) => photoUrl.get(g.memberPhotos[i] ?? "") ?? null) })),
      coverUrl: this.storage.urlOf(cover?.storageKey, legacyCoverPath),
      callForPapersUrl: this.storage.urlOf(cfp?.storageKey, legacyCallForPapersPath),
      cameraReadyFileUrl: legacyCameraReadyPath ? this.storage.legacyUrl(legacyCameraReadyPath) : null,
      speakers: speakers.map((s) => ({ id: s.speaker.id, slug: s.speaker.slug, name: s.speaker.name, designation: s.speaker.designation, organisation: s.speaker.organisation, role: s.role, photoUrl: this.storage.urlOf(s.speaker.photo?.storageKey, s.speaker.legacyPhotoPath) })),
      sponsors: sponsors.map((s) => ({ id: s.organisation.id, name: s.organisation.name, website: s.organisation.website, tier: s.tier, logoUrl: this.storage.urlOf(s.organisation.logo?.storageKey, s.organisation.legacyLogoPath) })),
    };
  }

  /** Create or fully replace a conference and all its sections in one transaction. */
  async save(input: ConferenceInput, actorId: string, id?: string) {
    const { tracks, dates, fees, committee, awards, sponsorship, speakerIds, sponsorIds, ...fields } = input;
    const values = {
      ...fields,
      about: fields.about ? sanitizeRichText(fields.about) : null,
      joinUs: fields.joinUs ? sanitizeRichText(fields.joinUs) : null,
      paperSubmission: fields.paperSubmission ? sanitizeRichText(fields.paperSubmission) : null,
      highlights: fields.highlights ? sanitizeRichText(fields.highlights) : null,
      cameraReady: fields.cameraReady ? sanitizeRichText(fields.cameraReady) : null,
    };
    try {
      const saved = await this.db.transaction(async (tx) => {
        let confId = id;
        if (id) {
          const [prev] = await tx.select({ publishedAt: c.publishedAt }).from(c).where(eq(c.id, id)).for("update");
          if (!prev) throw notFound("Conference");
          await tx.update(c).set({ ...values, publishedAt: values.status === "published" ? (prev.publishedAt ?? new Date()) : prev.publishedAt }).where(eq(c.id, id));
          for (const t of [schema.conferenceTracks, schema.conferenceDates, schema.conferenceFees, schema.conferenceCommittee, schema.conferenceAwards, schema.sponsorshipPackages, schema.conferenceSpeakers, schema.conferenceSponsors])
            await tx.delete(t).where(eq(t.conferenceId, id));
        } else {
          const [row] = await tx.insert(c).values({ ...values, createdBy: actorId, publishedAt: values.status === "published" ? new Date() : null }).returning({ id: c.id });
          confId = row!.id;
        }
        const cid = confId!;
        const at = <T>(xs: T[]) => xs.map((x, i) => ({ ...x, conferenceId: cid, position: i }));
        if (tracks.length) await tx.insert(schema.conferenceTracks).values(at(tracks));
        if (dates.length) await tx.insert(schema.conferenceDates).values(at(dates));
        if (fees.length) await tx.insert(schema.conferenceFees).values(at(fees).map((f) => ({ ...f, earlyAmount: f.earlyAmount ?? null, regularAmount: f.regularAmount ?? null, onlineAmount: f.onlineAmount ?? null, overseasAmount: f.overseasAmount ?? null, overseasCurrency: f.overseasAmount ? (f.overseasCurrency ?? f.currency) : null })));
        if (committee.length) await tx.insert(schema.conferenceCommittee).values(at(committee));
        if (awards.length) await tx.insert(schema.conferenceAwards).values(at(awards));
        if (sponsorship.length) await tx.insert(schema.sponsorshipPackages).values(at(sponsorship));
        if (speakerIds.length) await tx.insert(schema.conferenceSpeakers).values(speakerIds.map((s, i) => ({ conferenceId: cid, speakerId: s.id, role: s.role, position: i })));
        if (sponsorIds.length) await tx.insert(schema.conferenceSponsors).values(sponsorIds.map((s, i) => ({ conferenceId: cid, organisationId: s.id, tier: s.tier ?? null, position: i })));
        return cid;
      });
      await this.audit.record({ action: id ? "conference.updated" : "conference.created", actorId, entityType: "conference", entityId: saved, metadata: { slug: input.slug, status: input.status } });
      await this.revalidate.tags("conferences", `conference:${input.slug}`);
      return this.get(saved, false);
    } catch (err) {
      if (isUniqueViolation(err)) throw conflict("Another conference already uses this slug.", "SLUG_TAKEN");
      if ((err as { code?: string }).code === "23503" || (err as { cause?: { code?: string } }).cause?.code === "23503") throw conflict("A selected speaker, sponsor or file no longer exists.", "INVALID_REFERENCE");
      throw err;
    }
  }

  async remove(id: string, actorId: string) {
    const [row] = await this.db.delete(c).where(eq(c.id, id)).returning({ slug: c.slug });
    if (!row) throw notFound("Conference");
    await this.audit.record({ action: "conference.deleted", actorId, entityType: "conference", entityId: id, metadata: { slug: row.slug } });
    await this.revalidate.tags("conferences", `conference:${row.slug}`);
  }

  /** Expression of interest / registration for a conference that is upcoming and published. */
  async register(slug: string, input: z.infer<typeof eventRegistrationSchema>, userId?: string) {
    const [conf] = await this.db
      .select({ id: c.id, title: c.title, endDate: c.endDate })
      .from(c)
      .where(and(eq(c.slug, slug), eq(c.status, "published"), sql`(${c.endDate} IS NULL OR ${c.endDate} >= current_date)`, sql`${c.externalUrl} IS NULL`))
      .limit(1);
    if (!conf) throw notFound("Open conference");
    try {
      await this.db.insert(schema.registrations).values({
        conferenceId: conf.id,
        userId: userId ?? null,
        name: input.name,
        email: input.email,
        phoneE164: input.phone ? toE164(input.phone) : null,
        organisation: input.organisation ?? null,
        attendance: input.attendance ?? null,
        notes: input.notes ?? null,
      });
    } catch (err) {
      // Already registered: answer exactly as for a new registration.
      if (!isUniqueViolation(err)) throw err;
      return { status: "received" };
    }
    await this.mail.queue(input.email, "event-registration", { name: input.name, title: conf.title });
    return { status: "received" };
  }
}
