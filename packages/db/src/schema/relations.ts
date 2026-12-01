import { defineRelations } from "drizzle-orm";
import * as schema from "./index.js";

export const relations = defineRelations(schema, (r) => ({
  user: {
    profile: r.one.memberProfiles({ from: r.user.id, to: r.memberProfiles.userId }),
    sessions: r.many.session(),
    accounts: r.many.account(),
  },
  session: {
    user: r.one.user({ from: r.session.userId, to: r.user.id, optional: false }),
  },
  account: {
    user: r.one.user({ from: r.account.userId, to: r.user.id, optional: false }),
  },
  memberProfiles: {
    user: r.one.user({ from: r.memberProfiles.userId, to: r.user.id, optional: false }),
    photo: r.one.media({ from: r.memberProfiles.photoId, to: r.media.id }),
    expertise: r.many.memberExpertise(),
  },
  memberExpertise: {
    member: r.one.memberProfiles({ from: r.memberExpertise.userId, to: r.memberProfiles.userId, optional: false }),
    expertise: r.one.expertise({ from: r.memberExpertise.expertiseId, to: r.expertise.id, optional: false }),
  },
  conferences: {
    cover: r.one.media({ from: r.conferences.coverId, to: r.media.id }),
    tracks: r.many.conferenceTracks(),
    dates: r.many.conferenceDates(),
    fees: r.many.conferenceFees(),
    committee: r.many.conferenceCommittee(),
    awards: r.many.conferenceAwards(),
    sponsorship: r.many.sponsorshipPackages(),
    speakers: r.many.conferenceSpeakers(),
    sponsors: r.many.conferenceSponsors(),
  },
  conferenceTracks: {
    conference: r.one.conferences({ from: r.conferenceTracks.conferenceId, to: r.conferences.id, optional: false }),
  },
  conferenceDates: {
    conference: r.one.conferences({ from: r.conferenceDates.conferenceId, to: r.conferences.id, optional: false }),
  },
  conferenceFees: {
    conference: r.one.conferences({ from: r.conferenceFees.conferenceId, to: r.conferences.id, optional: false }),
  },
  conferenceCommittee: {
    conference: r.one.conferences({ from: r.conferenceCommittee.conferenceId, to: r.conferences.id, optional: false }),
  },
  conferenceAwards: {
    conference: r.one.conferences({ from: r.conferenceAwards.conferenceId, to: r.conferences.id, optional: false }),
  },
  sponsorshipPackages: {
    conference: r.one.conferences({ from: r.sponsorshipPackages.conferenceId, to: r.conferences.id, optional: false }),
  },
  conferenceSpeakers: {
    conference: r.one.conferences({ from: r.conferenceSpeakers.conferenceId, to: r.conferences.id, optional: false }),
    speaker: r.one.speakers({ from: r.conferenceSpeakers.speakerId, to: r.speakers.id, optional: false }),
  },
  conferenceSponsors: {
    conference: r.one.conferences({ from: r.conferenceSponsors.conferenceId, to: r.conferences.id, optional: false }),
    organisation: r.one.organisations({ from: r.conferenceSponsors.organisationId, to: r.organisations.id, optional: false }),
  },
  speakers: {
    photo: r.one.media({ from: r.speakers.photoId, to: r.media.id }),
  },
  organisations: {
    logo: r.one.media({ from: r.organisations.logoId, to: r.media.id }),
  },
  events: {
    cover: r.one.media({ from: r.events.coverId, to: r.media.id }),
    speakers: r.many.eventSpeakers(),
    registrations: r.many.registrations(),
  },
  eventSpeakers: {
    event: r.one.events({ from: r.eventSpeakers.eventId, to: r.events.id, optional: false }),
    speaker: r.one.speakers({ from: r.eventSpeakers.speakerId, to: r.speakers.id, optional: false }),
  },
  registrations: {
    event: r.one.events({ from: r.registrations.eventId, to: r.events.id }),
    conference: r.one.conferences({ from: r.registrations.conferenceId, to: r.conferences.id }),
  },
  newsPosts: {
    cover: r.one.media({ from: r.newsPosts.coverId, to: r.media.id }),
  },
  galleryAlbums: {
    items: r.many.galleryItems(),
  },
  galleryItems: {
    album: r.one.galleryAlbums({ from: r.galleryItems.albumId, to: r.galleryAlbums.id, optional: false }),
    media: r.one.media({ from: r.galleryItems.mediaId, to: r.media.id }),
  },
  mailGroups: {
    members: r.many.mailGroupMembers(),
  },
  mailGroupMembers: {
    group: r.one.mailGroups({ from: r.mailGroupMembers.groupId, to: r.mailGroups.id, optional: false }),
  },
}));
