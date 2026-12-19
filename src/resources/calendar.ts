import type { HttpClientLike, RequestOptions } from "../http";
import { AtribuApiError } from "../errors";

export type CalendarReadinessResult =
  | { state: "blocked"; reason: string; checked_at: string }
  | { state: "ready"; checked_at: string; valid_until: string;
      scope: CalendarIntentionScope & { workspace_id: string; profile_id: string; account_id: string };
      evidence: {
        partner: { app_id: string; grant_id: string };
        lifecycle: { observed_at: string };
        watch: { channel_id: string; receipt_ref: string; expires_at: string };
        sync: { fence: number; generation: number; completed_at: string; completed_pages: number };
        google: { checked_at: string; metadata_ref: string; calendar_id: string; time_zone: string | null; meet_supported: true; metadata_readable: true };
      } };

// ---------------------------------------------------------------------------
// Wire types — all snake_case to match the /api/v1/calendar/* route bodies.
// Hand-declared (rather than derived from the generated `paths`) so the public
// input/output surface is stable and self-documenting; it mirrors the route
// contract in `src/app/api/v1/calendar/shared.ts` exactly.
// ---------------------------------------------------------------------------

/** A timed (`date_time`) OR all-day (`date`) point. `time_zone` is an IANA id. */
export interface CalendarEventDateTimeInput {
  date_time?: string;
  date?: string;
  time_zone?: string;
}

export interface CalendarAttendeeInput {
  email: string;
  display_name?: string;
  /** An optional guest (Google `optional`). */
  optional?: boolean;
}

/** Whether Google emails attendees about the change. */
export type CalendarSendUpdates = "all" | "externalOnly" | "none";

/**
 * `opaque` (Google's default) marks the time busy to anyone reading free/busy;
 * `transparent` leaves it free (e.g. an all-day task).
 */
export type CalendarEventTransparency = "opaque" | "transparent";

/**
 * The event's own reminders (Google `reminders`). A calendar Atribu creates has
 * no default reminders, so an event on it is silent unless it sets `overrides`
 * with `use_default: false`. At most 5 overrides; `minutes` 0–40320. Overrides
 * with `use_default: true` are rejected (422). `overrides: []` means none.
 */
export interface CalendarEventRemindersInput {
  use_default: boolean;
  overrides?: Array<{ method: "popup" | "email"; minutes: number }>;
}

/** Google's event color ids, `"1"`..`"11"`: see {@link CalendarResource.listColors}. */
export type CalendarEventColorId = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "11";

export type CalendarEventVisibility = "default" | "public" | "private" | "confidential";

/** Fields create and update share beyond the booking basics. */
export interface CalendarEventExtraInput {
  /**
   * RFC 5545 lines, each starting `RRULE:`, `EXRULE:`, `RDATE` or `EXDATE` (max 20),
   * e.g. `["RRULE:FREQ=WEEKLY;BYDAY=MO;COUNT=10"]`. A recurring timed event needs
   * `start.time_zone` and `end.time_zone`.
   */
  recurrence?: string[];
  color_id?: CalendarEventColorId;
  visibility?: CalendarEventVisibility;
  guests_can_modify?: boolean;
  guests_can_invite_others?: boolean;
  guests_can_see_other_guests?: boolean;
}

/**
 * Body for `POST /api/v1/calendar/events`. `start`/`end` are required.
 * `extended_private` round-trips back on the inbound `calendar.event.changed`
 * fan-out — tag your own link id (e.g. `vitrina_appointment_id`) here.
 */
export interface CalendarCreateEventInput extends CalendarEventExtraInput {
  connection_id: string;
  /**
   * The calendar to create the event on (required): an Atribu booking calendar,
   * or, with full calendar access (`calendar_full`), any calendar the person can
   * edit, `"primary"` included.
   */
  calendar_id: string;
  summary?: string;
  description?: string;
  location?: string;
  start: CalendarEventDateTimeInput;
  end: CalendarEventDateTimeInput;
  attendees?: CalendarAttendeeInput[];
  extended_private?: Record<string, string>;
  send_updates?: CalendarSendUpdates;
  transparency?: CalendarEventTransparency;
  reminders?: CalendarEventRemindersInput;
  /** Ask Google for a fresh Meet room on the event; read it back as `hangout_link`. */
  conference?: "google_meet";
  /**
   * With `conference`: open the room so anyone with the link joins without
   * knocking. Best-effort; the created event's `conference_access` reports it.
   */
  conference_access?: "open";
}

/**
 * Body for `PATCH /api/v1/calendar/events/{id}` — partial update (Google
 * events.patch). Identical to create, but `start`/`end` are optional; only the
 * supplied fields change.
 */
export interface CalendarUpdateEventInput extends CalendarEventExtraInput {
  connection_id: string;
  /** The calendar the event lives on (required); any calendar under full access. */
  calendar_id: string;
  summary?: string;
  description?: string;
  location?: string;
  start?: CalendarEventDateTimeInput;
  end?: CalendarEventDateTimeInput;
  attendees?: CalendarAttendeeInput[];
  extended_private?: Record<string, string>;
  send_updates?: CalendarSendUpdates;
  transparency?: CalendarEventTransparency;
  /** Replaces the event's reminders as a whole. */
  reminders?: CalendarEventRemindersInput;
  /** Add a Google Meet room to an event that has none (read it back as `hangout_link`). */
  conference?: "google_meet";
}

/** The `start`/`end` shape on a returned event (always all-keys-present, nullable). */
export interface CalendarEventDateTime {
  date_time: string | null;
  date: string | null;
  time_zone: string | null;
}

/** The create/update response shape (the unwrapped `data`). */
export interface CalendarEvent {
  id: string;
  /** The Atribu booking calendar the event lives on. */
  calendar_id: string;
  status: string;
  html_link: string | null;
  /** The event's Google Meet link, or null when it has none. */
  hangout_link: string | null;
  /**
   * Create only: `"open"` when `conference_access: "open"` took and anyone with
   * the link can join; null/absent otherwise.
   */
  conference_access?: "open" | null;
  ical_uid: string | null;
  updated: string | null;
  start: CalendarEventDateTime | null;
  end: CalendarEventDateTime | null;
  summary: string | null;
  description: string | null;
  location: string | null;
  created: string | null;
  all_day: boolean;
  attendees: CalendarEventAttendee[];
  organizer: CalendarEventActor | null;
  creator: CalendarEventActor | null;
  /** RRULE/EXDATE lines on a series master; null on a single event or an occurrence. */
  recurrence: string[] | null;
  /** On an occurrence: the series master's id. */
  recurring_event_id: string | null;
  /** On an occurrence: where it would start had it not been moved. */
  original_start_time: CalendarEventDateTime | null;
  color_id: string | null;
  transparency: CalendarEventTransparency;
  visibility: string;
  /** Google's `eventType`: `default`, `birthday`, `focusTime`, `outOfOffice`, `workingLocation`, `fromGmail`. */
  event_type: string;
  reminders: { use_default: boolean; overrides: Array<{ method: string; minutes: number }> } | null;
  extended_private: Record<string, string>;
  guests_can_modify: boolean;
  guests_can_invite_others: boolean;
  guests_can_see_other_guests: boolean;
}

export interface CalendarEventAttendee {
  email: string;
  display_name: string | null;
  /** `needsAction`, `accepted`, `declined`, `tentative`. */
  response_status: string | null;
  organizer: boolean;
  /** True for the connected Google account. */
  self: boolean;
  optional: boolean;
  resource: boolean;
  comment: string | null;
}

export interface CalendarEventActor {
  email: string | null;
  display_name: string | null;
  self: boolean;
}

/** The unwrapped `data` from a successful DELETE. */
export interface CalendarEventDeleted {
  deleted: true;
  event_id: string;
}

export interface CalendarMutationOptions {
  idempotencyKey?: string;
  signal?: AbortSignal;
}

export interface CalendarDeleteOptions {
  connectionId: string;
  /** The calendar the event lives on (required); any calendar under full access. */
  calendarId: string;
  sendUpdates?: CalendarSendUpdates;
  idempotencyKey?: string;
  signal?: AbortSignal;
}

// ---------------------------------------------------------------------------
// Booking-calendar management + ACL sharing (scope: calendar.manage)
// ---------------------------------------------------------------------------

/** An Atribu-created booking calendar. */
export interface CalendarSummary {
  id: string;
  summary: string;
  description: string | null;
  time_zone: string | null;
}

/** Body for `createCalendar`. */
export interface CalendarCreateInput {
  connection_id: string;
  summary: string;
  description?: string;
  time_zone?: string;
}

/** An ACL rule on a booking calendar. */
export interface AclRule {
  id: string;
  role: string;
  email: string | null;
}

/** Body for `shareCalendar`. */
export interface ShareCalendarInput {
  connection_id: string;
  email: string;
  role: "reader" | "writer";
}

export interface CalendarListOptions {
  signal?: AbortSignal;
}

export interface CalendarRevokeShareOptions {
  connectionId: string;
  idempotencyKey?: string;
  signal?: AbortSignal;
}


/** Opaque booking identity survives HTTP retries, process restarts and API-key rotation. */
export interface CalendarIntentionScope { connection_id: string; calendar_id: string }
export interface CalendarIntentionMutation extends CalendarIntentionScope {
  operation_id: string;
  summary?: string;
  start?: { date_time: string; time_zone: string };
  end?: { date_time: string; time_zone: string };
  attendees?: Array<{ email: string }>;
}
export interface CalendarIntentionEvent {
  id: string; calendar_id: string; ical_uid: string | null; meet_link: string | null;
  status: string; start: { date_time: string; time_zone: string } | null;
  end: { date_time: string; time_zone: string } | null; attendees: string[];
}
export type CalendarIntentionResult =
  | { status: "confirmed"; intention_id: string; event: CalendarIntentionEvent }
  | { status: "rejected"; intention_id: string; reason: string }
  | { status: "uncertain"; intention_id: string; event_id: string | null; reason: string };

// ---------------------------------------------------------------------------
// Full calendar access (connect scope `calendar_full`, key scope `calendar.full`)
// ---------------------------------------------------------------------------

/** Query for {@link CalendarResource.listEvents}. */
export interface CalendarListEventsInput {
  connectionId: string;
  calendarId: string;
  /** Free-text search over summary, description, location, attendees. Not with `syncToken`. */
  q?: string;
  timeMin?: string;
  timeMax?: string;
  /** Only events changed since (RFC 3339). Not with `syncToken`. */
  updatedMin?: string;
  /**
   * The change feed: the `nextSyncToken` of an earlier full listing. Returns only
   * what changed since, cancelled events included. Not with `q`, `timeMin`,
   * `timeMax`, `updatedMin`, `orderBy`, `icalUid` or `extendedPrivate`. An
   * expired token answers 410: list again from scratch.
   */
  syncToken?: string;
  pageToken?: string;
  /** 1–2500, default 250. */
  limit?: number;
  /** Expand recurring events into occurrences (default true). */
  singleEvents?: boolean;
  /** `start_time` needs `singleEvents`. */
  orderBy?: "start_time" | "updated";
  showDeleted?: boolean;
  timeZone?: string;
  icalUid?: string;
  /** Match events by private extended properties, e.g. `{ vitrina_appointment_id: "123" }`. */
  extendedPrivate?: Record<string, string>;
  signal?: AbortSignal;
}

export interface CalendarEventsPage {
  data: CalendarEvent[];
  nextPageToken: string | null;
  /** Set on the last page of a listing; pass it back as `syncToken`. */
  nextSyncToken: string | null;
}

export interface CalendarEventRef {
  connectionId: string;
  calendarId: string;
  signal?: AbortSignal;
}

export interface CalendarQuickAddInput {
  connection_id: string;
  calendar_id: string;
  /** One sentence, read by Google in the calendar's language and time zone. */
  text: string;
  send_updates?: CalendarSendUpdates;
}

export interface CalendarAddAttendeesInput {
  connection_id: string;
  calendar_id: string;
  attendees: CalendarAttendeeInput[];
  send_updates?: CalendarSendUpdates;
}

export type CalendarEventWithAdded = CalendarEvent & {
  /** The emails actually added (already-present guests are kept as they were). */
  added: string[];
};

export interface CalendarRespondInput {
  connection_id: string;
  calendar_id: string;
  response: "accepted" | "declined" | "tentative";
  comment?: string;
  send_updates?: CalendarSendUpdates;
}

export interface CalendarMoveEventInput {
  connection_id: string;
  calendar_id: string;
  destination_calendar_id: string;
  send_updates?: CalendarSendUpdates;
}

export interface CalendarListInstancesInput extends CalendarEventRef {
  timeMin?: string;
  timeMax?: string;
  pageToken?: string;
  limit?: number;
  showDeleted?: boolean;
  timeZone?: string;
}

export interface CalendarInstancesPage {
  data: CalendarEvent[];
  nextPageToken: string | null;
}

/** Body for {@link CalendarResource.updateFollowing}: the fields the new series takes. */
export interface CalendarUpdateFollowingInput extends CalendarEventExtraInput {
  connection_id: string;
  calendar_id: string;
  summary?: string;
  description?: string;
  location?: string;
  /** `start` and `end` change together. */
  start?: CalendarEventDateTimeInput;
  end?: CalendarEventDateTimeInput;
  attendees?: CalendarAttendeeInput[];
  extended_private?: Record<string, string>;
  transparency?: CalendarEventTransparency;
  reminders?: CalendarEventRemindersInput;
  send_updates?: CalendarSendUpdates;
}

export interface CalendarUpdateFollowingResult {
  /** The original series, now ending before the chosen occurrence; null when it was the first. */
  previous_series: CalendarEvent | null;
  following_series: CalendarEvent;
}

export interface CalendarFreeBusyInput {
  connection_id: string;
  /** 1–50 calendar ids or email addresses (other people's too). */
  calendar_ids: string[];
  time_min: string;
  time_max: string;
  time_zone?: string;
}

export interface CalendarFreeBusyResult {
  time_min: string;
  time_max: string;
  /** True when no calendar is busy and none answered an error. */
  is_free: boolean;
  calendars: Array<{
    calendar_id: string;
    busy: Array<{ start: string; end: string }>;
    /** Google's reasons, e.g. `notFound`, `internalError`. */
    errors: string[];
  }>;
}

/** One calendar in the person's calendar list. */
export interface CalendarListEntry {
  id: string;
  summary: string;
  summary_override: string | null;
  description: string | null;
  time_zone: string | null;
  primary: boolean;
  /** `freeBusyReader`, `reader`, `writer`, `owner`. */
  access_role: string | null;
  background_color: string | null;
  foreground_color: string | null;
  color_id: string | null;
  /** True for an Atribu booking calendar of this connection. */
  atribu_created: boolean;
}

export interface CalendarListAllInput {
  connectionId: string;
  pageToken?: string;
  /** 1–250. */
  limit?: number;
  minAccessRole?: "freeBusyReader" | "reader" | "writer" | "owner";
  signal?: AbortSignal;
}

export interface CalendarListPage {
  data: CalendarListEntry[];
  nextPageToken: string | null;
}

export interface CalendarColor {
  id: string;
  background: string;
  foreground: string;
}

export interface CalendarColors {
  updated: string | null;
  /** What an event's `color_id` means. */
  event: CalendarColor[];
  calendar: CalendarColor[];
}

/** {@link CalendarResource.me}: who the connection is, and whether full access is on. */
export interface CalendarMe {
  connection_id: string;
  /** The connected Google account (the primary calendar's id); null without full access. */
  email: string | null;
  time_zone: string | null;
  primary_calendar: CalendarListEntry | null;
  /** The person's calendar settings (`timezone`, `weekStart`, `defaultEventLength`, …). */
  settings: Record<string, string> | null;
  full_access: boolean;
  /** Key scope and Google scopes still missing for full access; empty when on. */
  missing_scopes: string[];
  /** The connect scope that adds them: `"calendar_full"`. */
  connect_scope_for_full_access: string;
  granted_google_scopes: string[];
}

interface DataEnvelope<T> {
  data: T;
}

/**
 * Google Calendar management surface — backs an agent's create / reschedule /
 * cancel tools on Atribu booking calendars, plus calendar creation + ACL
 * sharing. Atribu creates dedicated booking calendars in the connected Google
 * account (never the user's primary) and CRUDs events only on those. Changes
 * made through the Atribu UI or directly on Google fan out as
 * `calendar.event.changed` webhook events.
 *
 * Event CRUD requires the `calendar` scope; create/list/share (the
 * `createCalendar`/`listCalendars`/`shareCalendar`/`listCalendarShares`/
 * `revokeCalendarShare` methods) require the `calendar.manage` scope.
 */
export class CalendarResource {
  constructor(private readonly http: HttpClientLike) {}

  private async intentionRequest(intentionId: string, request: RequestOptions): Promise<CalendarIntentionResult> {
    try { return (await this.http.request<DataEnvelope<CalendarIntentionResult>>(request)).data; }
    catch (error) {
      if (error instanceof AtribuApiError && error.status >= 400 && error.status < 500 && ![408, 429].includes(error.status))
        return { status: "rejected", intention_id: intentionId, reason: error.code };
      return { status: "uncertain", intention_id: intentionId, event_id: null, reason: "transport_outcome_unknown" };
    }
  }

  /** Read finite provider/lifecycle evidence; never activates or books. */
  async readiness(input: CalendarIntentionScope, opts: CalendarListOptions = {}): Promise<CalendarReadinessResult> {
    const response = await this.http.request<DataEnvelope<CalendarReadinessResult>>({
      method: "GET", path: "/api/v1/calendar/readiness", query: { ...input }, signal: opts.signal,
    });
    return response.data;
  }

  /** Timed event + new Meet + invitations, claimed durably before Google is called. */
  async createIntention(intentionId: string, input: CalendarIntentionMutation & {
    start: { date_time: string; time_zone: string }; end: { date_time: string; time_zone: string };
    attendees: Array<{ email: string }>;
  }, opts: CalendarMutationOptions = {}): Promise<CalendarIntentionResult> {
    return this.intentionRequest(intentionId, {
      method: "POST", path: `/api/v1/calendar/intents/${encodeURIComponent(intentionId)}`,
      body: input, signal: opts.signal, retryable: false,
    });
  }

  /** Reconcile the durable intention with Google; an uncertain result never authorizes a blind mutation. */
  async readIntention(intentionId: string, input: CalendarIntentionScope,
    opts: CalendarListOptions = {}): Promise<CalendarIntentionResult> {
    return this.intentionRequest(intentionId, {
      method: "GET", path: `/api/v1/calendar/intents/${encodeURIComponent(intentionId)}`,
      query: { ...input }, signal: opts.signal,
    });
  }

  async updateIntention(intentionId: string, input: CalendarIntentionMutation,
    opts: CalendarMutationOptions = {}): Promise<CalendarIntentionResult> {
    return this.intentionRequest(intentionId, {
      method: "PATCH", path: `/api/v1/calendar/intents/${encodeURIComponent(intentionId)}`,
      body: input, signal: opts.signal, retryable: false,
    });
  }

  async cancelIntention(intentionId: string, input: CalendarIntentionScope & { operation_id: string },
    opts: CalendarMutationOptions = {}): Promise<CalendarIntentionResult> {
    return this.intentionRequest(intentionId, {
      method: "DELETE", path: `/api/v1/calendar/intents/${encodeURIComponent(intentionId)}`,
      body: input, signal: opts.signal, retryable: false,
    });
  }


  /** Create an event. `start`/`end` required (timed via `date_time` or all-day via `date`). */
  async createEvent(
    input: CalendarCreateEventInput,
    opts: CalendarMutationOptions = {},
  ): Promise<CalendarEvent> {
    const res = await this.http.request<DataEnvelope<CalendarEvent>>({
      method: "POST",
      path: "/api/v1/calendar/events",
      body: input,
      idempotencyKey: opts.idempotencyKey,
      signal: opts.signal,
    });
    return res.data;
  }

  /** Partial update — only the supplied fields change (Google events.patch). */
  async updateEvent(
    eventId: string,
    input: CalendarUpdateEventInput,
    opts: CalendarMutationOptions = {},
  ): Promise<CalendarEvent> {
    const res = await this.http.request<DataEnvelope<CalendarEvent>>({
      method: "PATCH",
      path: `/api/v1/calendar/events/${encodeURIComponent(eventId)}`,
      body: input,
      idempotencyKey: opts.idempotencyKey,
      signal: opts.signal,
    });
    return res.data;
  }

  /**
   * Cancel an event. `connectionId` (+ optional `sendUpdates`) are query params,
   * not a body — Google emails attendees per `sendUpdates`.
   */
  async deleteEvent(
    eventId: string,
    opts: CalendarDeleteOptions,
  ): Promise<CalendarEventDeleted> {
    const params = new URLSearchParams({
      connection_id: opts.connectionId,
      calendar_id: opts.calendarId,
    });
    if (opts.sendUpdates) params.set("send_updates", opts.sendUpdates);
    const res = await this.http.request<DataEnvelope<CalendarEventDeleted>>({
      method: "DELETE",
      path: `/api/v1/calendar/events/${encodeURIComponent(eventId)}?${params.toString()}`,
      idempotencyKey: opts.idempotencyKey,
      signal: opts.signal,
    });
    return res.data;
  }

  /**
   * Create a dedicated Atribu booking calendar (the user's primary is never
   * touched). Pass `idempotencyKey` to make creation idempotent — a duplicate
   * key for the connection returns the existing calendar. Needs `calendar.manage`.
   */
  async createCalendar(
    input: CalendarCreateInput,
    opts: CalendarMutationOptions = {},
  ): Promise<CalendarSummary> {
    const res = await this.http.request<DataEnvelope<CalendarSummary>>({
      method: "POST",
      path: "/api/v1/calendar/calendars",
      body: input,
      idempotencyKey: opts.idempotencyKey,
      signal: opts.signal,
    });
    return res.data;
  }

  /** List the Atribu booking calendars for a connection. Needs `calendar.manage`. */
  async listCalendars(
    connectionId: string,
    opts: CalendarListOptions = {},
  ): Promise<CalendarSummary[]> {
    const params = new URLSearchParams({ connection_id: connectionId });
    const res = await this.http.request<DataEnvelope<CalendarSummary[]>>({
      method: "GET",
      path: `/api/v1/calendar/calendars?${params.toString()}`,
      signal: opts.signal,
    });
    return res.data;
  }

  /**
   * Share a booking calendar with a team member (`reader` or `writer`).
   * Idempotent — re-sharing the same email updates the role. Needs `calendar.manage`.
   */
  async shareCalendar(
    calendarId: string,
    input: ShareCalendarInput,
    opts: CalendarMutationOptions = {},
  ): Promise<AclRule> {
    const res = await this.http.request<DataEnvelope<AclRule>>({
      method: "POST",
      path: `/api/v1/calendar/calendars/${encodeURIComponent(calendarId)}/acl`,
      body: input,
      idempotencyKey: opts.idempotencyKey,
      signal: opts.signal,
    });
    return res.data;
  }

  /** List the ACL shares on a booking calendar. Needs `calendar.manage`. */
  async listCalendarShares(
    calendarId: string,
    connectionId: string,
    opts: CalendarListOptions = {},
  ): Promise<AclRule[]> {
    const params = new URLSearchParams({ connection_id: connectionId });
    const res = await this.http.request<DataEnvelope<AclRule[]>>({
      method: "GET",
      path: `/api/v1/calendar/calendars/${encodeURIComponent(calendarId)}/acl?${params.toString()}`,
      signal: opts.signal,
    });
    return res.data;
  }

  /**
   * Revoke a team member's access by the ACL `ruleId` (from share/list).
   * Idempotent — an already-removed rule still resolves. Needs `calendar.manage`.
   */
  async revokeCalendarShare(
    calendarId: string,
    ruleId: string,
    opts: CalendarRevokeShareOptions,
  ): Promise<void> {
    const params = new URLSearchParams({ connection_id: opts.connectionId });
    await this.http.request<DataEnvelope<{ deleted: true; rule_id: string }>>({
      method: "DELETE",
      path: `/api/v1/calendar/calendars/${encodeURIComponent(calendarId)}/acl/${encodeURIComponent(ruleId)}?${params.toString()}`,
      idempotencyKey: opts.idempotencyKey,
      signal: opts.signal,
    });
  }
  // -------------------------------------------------------------------------
  // Full calendar access. On a calendar Atribu did not create these need the
  // `calendar_full` connect (key scope `calendar.full` + the Google grant);
  // otherwise 403 `calendar_scope_missing`, whose `connect_scope` says what to
  // re-consent with.
  // -------------------------------------------------------------------------

  /** List or search events, or read the change feed with `syncToken`. */
  async listEvents(input: CalendarListEventsInput): Promise<CalendarEventsPage> {
    const params = new URLSearchParams({ connection_id: input.connectionId, calendar_id: input.calendarId });
    const set = (k: string, v: string | number | boolean | undefined) => {
      if (v !== undefined) params.set(k, String(v));
    };
    set("q", input.q);
    set("time_min", input.timeMin);
    set("time_max", input.timeMax);
    set("updated_min", input.updatedMin);
    set("sync_token", input.syncToken);
    set("page_token", input.pageToken);
    set("limit", input.limit);
    set("single_events", input.singleEvents);
    set("order_by", input.orderBy);
    set("show_deleted", input.showDeleted);
    set("time_zone", input.timeZone);
    set("ical_uid", input.icalUid);
    for (const [k, v] of Object.entries(input.extendedPrivate ?? {})) params.append("extended_private", `${k}=${v}`);
    const res = await this.http.request<{
      data: CalendarEvent[];
      next_page_token: string | null;
      next_sync_token: string | null;
    }>({ method: "GET", path: `/api/v1/calendar/events?${params.toString()}`, signal: input.signal });
    return { data: res.data, nextPageToken: res.next_page_token ?? null, nextSyncToken: res.next_sync_token ?? null };
  }

  /** One event by id (an occurrence id works too). */
  async getEvent(eventId: string, ref: CalendarEventRef): Promise<CalendarEvent> {
    const params = new URLSearchParams({ connection_id: ref.connectionId, calendar_id: ref.calendarId });
    const res = await this.http.request<DataEnvelope<CalendarEvent>>({
      method: "GET",
      path: `/api/v1/calendar/events/${encodeURIComponent(eventId)}?${params.toString()}`,
      signal: ref.signal,
    });
    return res.data;
  }

  /** Create an event from one sentence (Google quick add). Pass `idempotencyKey` to make retries safe. */
  async quickAddEvent(input: CalendarQuickAddInput, opts: CalendarMutationOptions = {}): Promise<CalendarEvent> {
    const res = await this.http.request<DataEnvelope<CalendarEvent>>({
      method: "POST",
      path: "/api/v1/calendar/events/quick-add",
      body: input,
      idempotencyKey: opts.idempotencyKey,
      signal: opts.signal,
    });
    return res.data;
  }

  /** Add guests, keeping every existing guest and their answer. Nobody new: nothing written. */
  async addAttendees(
    eventId: string,
    input: CalendarAddAttendeesInput,
    opts: CalendarMutationOptions = {},
  ): Promise<CalendarEventWithAdded> {
    const res = await this.http.request<DataEnvelope<CalendarEventWithAdded>>({
      method: "POST",
      path: `/api/v1/calendar/events/${encodeURIComponent(eventId)}/attendees`,
      body: input,
      signal: opts.signal,
    });
    return res.data;
  }

  /** Accept, decline or tentatively accept an invitation as the connected account. */
  async respondToEvent(
    eventId: string,
    input: CalendarRespondInput,
    opts: CalendarMutationOptions = {},
  ): Promise<CalendarEvent> {
    const res = await this.http.request<DataEnvelope<CalendarEvent>>({
      method: "POST",
      path: `/api/v1/calendar/events/${encodeURIComponent(eventId)}/respond`,
      body: input,
      signal: opts.signal,
    });
    return res.data;
  }

  /** Move an event to another calendar (keeps its id). Always needs full access. */
  async moveEvent(
    eventId: string,
    input: CalendarMoveEventInput,
    opts: CalendarMutationOptions = {},
  ): Promise<CalendarEvent> {
    const res = await this.http.request<DataEnvelope<CalendarEvent>>({
      method: "POST",
      path: `/api/v1/calendar/events/${encodeURIComponent(eventId)}/move`,
      body: input,
      signal: opts.signal,
    });
    return res.data;
  }

  /** The occurrences of a recurring event. Update one with `updateEvent(occurrence.id, …)`. */
  async listInstances(eventId: string, input: CalendarListInstancesInput): Promise<CalendarInstancesPage> {
    const params = new URLSearchParams({ connection_id: input.connectionId, calendar_id: input.calendarId });
    if (input.timeMin) params.set("time_min", input.timeMin);
    if (input.timeMax) params.set("time_max", input.timeMax);
    if (input.pageToken) params.set("page_token", input.pageToken);
    if (input.limit !== undefined) params.set("limit", String(input.limit));
    if (input.showDeleted !== undefined) params.set("show_deleted", String(input.showDeleted));
    if (input.timeZone) params.set("time_zone", input.timeZone);
    const res = await this.http.request<{ data: CalendarEvent[]; next_page_token: string | null }>({
      method: "GET",
      path: `/api/v1/calendar/events/${encodeURIComponent(eventId)}/instances?${params.toString()}`,
      signal: input.signal,
    });
    return { data: res.data, nextPageToken: res.next_page_token ?? null };
  }

  /**
   * Change this and the following occurrences: splits the series at the given
   * occurrence id, the way Google Calendar does. Pass `idempotencyKey` so a retry
   * never splits twice.
   */
  async updateFollowing(
    occurrenceId: string,
    input: CalendarUpdateFollowingInput,
    opts: CalendarMutationOptions = {},
  ): Promise<CalendarUpdateFollowingResult> {
    const res = await this.http.request<DataEnvelope<CalendarUpdateFollowingResult>>({
      method: "POST",
      path: `/api/v1/calendar/events/${encodeURIComponent(occurrenceId)}/following`,
      body: input,
      idempotencyKey: opts.idempotencyKey,
      signal: opts.signal,
    });
    return res.data;
  }

  /** Google free/busy across up to 50 calendars (other people's too). */
  async freeBusy(input: CalendarFreeBusyInput, opts: CalendarListOptions = {}): Promise<CalendarFreeBusyResult> {
    const res = await this.http.request<DataEnvelope<CalendarFreeBusyResult>>({
      method: "POST",
      path: "/api/v1/calendar/freebusy",
      body: input,
      signal: opts.signal,
      retryable: true,
    });
    return res.data;
  }

  /**
   * Every calendar in the person's calendar list (not only Atribu's; those are
   * marked `atribu_created`). `listCalendars` still lists only Atribu's.
   */
  async listCalendarList(input: CalendarListAllInput): Promise<CalendarListPage> {
    const params = new URLSearchParams({ connection_id: input.connectionId });
    if (input.pageToken) params.set("page_token", input.pageToken);
    if (input.limit !== undefined) params.set("limit", String(input.limit));
    if (input.minAccessRole) params.set("min_access_role", input.minAccessRole);
    const res = await this.http.request<{ data: CalendarListEntry[]; next_page_token: string | null }>({
      method: "GET",
      path: `/api/v1/calendar/calendar-list?${params.toString()}`,
      signal: input.signal,
    });
    return { data: res.data, nextPageToken: res.next_page_token ?? null };
  }

  /** One calendar's details (`"primary"` works). Atribu calendars on any grant. */
  async getCalendar(calendarId: string, connectionId: string, opts: CalendarListOptions = {}): Promise<CalendarListEntry> {
    const params = new URLSearchParams({ connection_id: connectionId });
    const res = await this.http.request<DataEnvelope<CalendarListEntry>>({
      method: "GET",
      path: `/api/v1/calendar/calendar-list/${encodeURIComponent(calendarId)}?${params.toString()}`,
      signal: opts.signal,
    });
    return res.data;
  }

  /** Google's color palette: what `color_id` means. Any grant. */
  async listColors(connectionId: string, opts: CalendarListOptions = {}): Promise<CalendarColors> {
    const params = new URLSearchParams({ connection_id: connectionId });
    const res = await this.http.request<DataEnvelope<CalendarColors>>({
      method: "GET",
      path: `/api/v1/calendar/colors?${params.toString()}`,
      signal: opts.signal,
    });
    return res.data;
  }

  /**
   * The connected account: primary calendar, time zone, settings, and whether
   * full access is on (`full_access`, `missing_scopes`). Any grant.
   */
  async me(connectionId: string, opts: CalendarListOptions = {}): Promise<CalendarMe> {
    const params = new URLSearchParams({ connection_id: connectionId });
    const res = await this.http.request<DataEnvelope<CalendarMe>>({
      method: "GET",
      path: `/api/v1/calendar/me?${params.toString()}`,
      signal: opts.signal,
    });
    return res.data;
  }
}
