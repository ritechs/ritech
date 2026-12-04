import { MEMBER_STATUSES, MEMBER_TYPES, countryCode, line, membershipChangeSchema, profileUpdateSchema, richText } from "@ritechs/shared";
import { z } from "zod";
import { listQuery } from "../../common/http.js";

export const directoryQuery = listQuery.extend({
  country: countryCode.optional(),
  expertise: z.string().trim().max(100).regex(/^[a-z0-9-]+$/).optional(),
  featured: z.enum(["true", "false"]).optional().transform((v) => v === "true"),
});
export type DirectoryQuery = z.infer<typeof directoryQuery>;

export const memberListQuery = listQuery.extend({
  type: z.enum(MEMBER_TYPES).optional(),
  status: z.enum(MEMBER_STATUSES).optional(),
});
export type MemberListQuery = z.infer<typeof memberListQuery>;

export const reviewSchema = z.object({
  action: z.enum(["approve", "reject", "suspend", "reinstate"]),
  note: richText(500).optional(),
});
export type ReviewInput = z.infer<typeof reviewSchema>;

export const bulkReviewSchema = z.object({
  userIds: z.array(z.string().min(1).max(64)).min(1).max(100),
  action: z.enum(["approve", "reject"]),
  note: richText(500).optional(),
});

/**
 * What an admin may change about a member: every field the member can edit on
 * their own profile, plus the fields only staff ever set.
 *
 * Deliberately absent, and not accepted even if sent:
 *  - password — never stored on the profile and never read or written outside
 *    Better Auth, so staff can neither see one nor set one here;
 *  - email and role — the account owner's, changed through their own flows;
 *  - type and status — those go through the membership-change and review
 *    endpoints, so the audit record and the member's email are never skipped.
 */
export const memberUpdateSchema = profileUpdateSchema
  .extend({
    featured: z.boolean().optional(),
    gender: line(40, 0).optional(),
    /** Nullable columns the member's own form marks required; staff may clear them. */
    qualification: line(80, 0).optional(),
    country: countryCode.or(z.literal("")).optional(),
    /** Shown in place of the membership type, e.g. "Advisor". */
    membershipLabel: line(60, 0).optional(),
    /** A media id already uploaded to the library; "" removes the photo. */
    photoId: z.uuid().or(z.literal("")).optional(),
    /** Stored ready-formatted; the member's own form sends country + number instead. */
    phoneE164: z
      .string()
      .trim()
      .regex(/^\+[1-9]\d{6,14}$/, "Use the international format, e.g. +8801713672876.")
      .or(z.literal(""))
      .optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Nothing to update.");
export type MemberUpdate = z.infer<typeof memberUpdateSchema>;

export const changeReviewSchema = z.object({ action: z.enum(["approve", "reject"]), note: richText(500).optional() });
export const changeListQuery = listQuery.extend({ status: z.enum(["pending", "approved", "rejected"]).optional() });

export { membershipChangeSchema, profileUpdateSchema };
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;

/**
 * Multipart forms send strings; turn them into the shape the shared schema expects.
 * JSON requests pass through unchanged.
 */
export function registrationFromForm(body: Record<string, unknown>) {
  if (typeof body.phone === "object" && body.phone) return body;
  return {
    ...body,
    phone: { country: body.phoneCountry ?? body.country, number: body.phoneNumber ?? body.phone },
    privacy: body.privacy === true || body.privacy === "true" || body.privacy === "on",
  };
}
