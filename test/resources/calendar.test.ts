import { describe, it, expect } from "vitest";
import { CalendarResource } from "../../src/resources/calendar";
import type { HttpClientLike, RequestOptions } from "../../src/http";

/**
 * The calendar resource is a thin typed wrapper over the transport. These tests
 * pin the wire contract each method emits (method + path + body/query) and that
 * it unwraps the `data` envelope. A fake transport keeps it free of MSW/network.
 */
function fakeHttp(data: unknown = { ok: true }): {
  http: HttpClientLike;
  calls: RequestOptions[];
} {
  const calls: RequestOptions[] = [];
  const http: HttpClientLike = {
    async request<T>(opts: RequestOptions): Promise<T> {
      calls.push(opts);
      return { data, meta: {} } as unknown as T;
    },
  };
  return { http, calls };
}

/** The single recorded request, guarded so TS narrows away `undefined`. */
function only(calls: RequestOptions[]): RequestOptions {
  expect(calls).toHaveLength(1);
  const call = calls[0];
  if (!call) throw new Error("no request recorded");
  return call;
}

describe("calendar resource", () => {
  it("readiness → GET with explicit connection/calendar, no body or activation",async()=>{
    const result={state:"blocked",reason:"calendar_lifecycle_paused",checked_at:"2026-09-27T00:00:00Z"};
    const {http,calls}=fakeHttp(result);
    expect(await new CalendarResource(http).readiness({connection_id:"connection",calendar_id:"secondary"})).toEqual(result);
    const call=only(calls);expect(call.method).toBe("GET");expect(call.path).toBe("/api/v1/calendar/readiness");
    expect(call.query).toEqual({connection_id:"connection",calendar_id:"secondary"});expect(call.body).toBeUndefined();
  });
  it("createEvent → POST /api/v1/calendar/events with the body, unwraps data", async () => {
    const { http, calls } = fakeHttp({
      id: "evt1",
      status: "confirmed",
      html_link: "https://cal/evt1",
      ical_uid: "u@google",
      updated: "2026-05-25T00:00:00Z",
      start: { date_time: "2026-06-01T10:00:00Z", date: null, time_zone: "UTC" },
      end: { date_time: "2026-06-01T11:00:00Z", date: null, time_zone: "UTC" },
    });
    const out = await new CalendarResource(http).createEvent({
      connection_id: "c1",
      calendar_id: "cal_1",
      summary: "Intro call",
      start: { date_time: "2026-06-01T10:00:00Z", time_zone: "UTC" },
      end: { date_time: "2026-06-01T11:00:00Z", time_zone: "UTC" },
      attendees: [{ email: "a@b.com", display_name: "A" }],
      extended_private: { vitrina_appointment_id: "appt_9" },
      send_updates: "all",
    });
    const call = only(calls);
    expect(call.method).toBe("POST");
    expect(call.path).toBe("/api/v1/calendar/events");
    expect(call.body).toEqual({
      connection_id: "c1",
      calendar_id: "cal_1",
      summary: "Intro call",
      start: { date_time: "2026-06-01T10:00:00Z", time_zone: "UTC" },
      end: { date_time: "2026-06-01T11:00:00Z", time_zone: "UTC" },
      attendees: [{ email: "a@b.com", display_name: "A" }],
      extended_private: { vitrina_appointment_id: "appt_9" },
      send_updates: "all",
    });
    expect(out.id).toBe("evt1");
    expect(out.start?.date_time).toBe("2026-06-01T10:00:00Z");
  });

  it("updateEvent → PATCH /api/v1/calendar/events/{id} with the partial body", async () => {
    const { http, calls } = fakeHttp({
      id: "evt1",
      status: "confirmed",
      html_link: null,
      ical_uid: null,
      updated: null,
      start: null,
      end: null,
    });
    const out = await new CalendarResource(http).updateEvent("evt1", {
      connection_id: "c1",
      calendar_id: "cal_1",
      location: "Zoom",
    });
    const call = only(calls);
    expect(call.method).toBe("PATCH");
    expect(call.path).toBe("/api/v1/calendar/events/evt1");
    expect(call.body).toEqual({ connection_id: "c1", calendar_id: "cal_1", location: "Zoom" });
    expect(out.id).toBe("evt1");
  });

  it("createEvent / updateEvent forward transparency and reminders as sent", async () => {
    const event = {
      id: "evt1", status: "confirmed", html_link: null, ical_uid: null, updated: null, start: null, end: null,
    };
    const { http, calls } = fakeHttp(event);
    const resource = new CalendarResource(http);
    await resource.createEvent({
      connection_id: "c1",
      calendar_id: "cal_1",
      start: { date: "2026-06-01" },
      end: { date: "2026-06-02" },
      send_updates: "none",
      transparency: "transparent",
      reminders: { use_default: false, overrides: [{ method: "popup", minutes: 30 }] },
    });
    await resource.updateEvent("evt1", {
      connection_id: "c1",
      calendar_id: "cal_1",
      transparency: "opaque",
      reminders: { use_default: false, overrides: [] },
    });
    expect(calls).toHaveLength(2);
    expect(calls[0]?.body).toMatchObject({
      transparency: "transparent",
      reminders: { use_default: false, overrides: [{ method: "popup", minutes: 30 }] },
    });
    expect(calls[1]?.body).toEqual({
      connection_id: "c1",
      calendar_id: "cal_1",
      transparency: "opaque",
      reminders: { use_default: false, overrides: [] },
    });
  });

  it("updateEvent encodes the event id in the path", async () => {
    const { http, calls } = fakeHttp({
      id: "a/b",
      status: "confirmed",
      html_link: null,
      ical_uid: null,
      updated: null,
      start: null,
      end: null,
    });
    await new CalendarResource(http).updateEvent("a/b", { connection_id: "c1", calendar_id: "cal_1" });
    const call = only(calls);
    expect(call.path).toBe("/api/v1/calendar/events/a%2Fb");
  });

  it("deleteEvent → DELETE /api/v1/calendar/events/{id}?connection_id=…&calendar_id=…&send_updates=…", async () => {
    const { http, calls } = fakeHttp({ deleted: true, event_id: "evt1" });
    const out = await new CalendarResource(http).deleteEvent("evt1", {
      connectionId: "c1",
      calendarId: "cal_1",
      sendUpdates: "none",
    });
    const call = only(calls);
    expect(call.method).toBe("DELETE");
    expect(call.path).toBe(
      "/api/v1/calendar/events/evt1?connection_id=c1&calendar_id=cal_1&send_updates=none",
    );
    expect(call.body).toBeUndefined();
    expect(out).toEqual({ deleted: true, event_id: "evt1" });
  });

  it("deleteEvent omits send_updates from the query when not given", async () => {
    const { http, calls } = fakeHttp({ deleted: true, event_id: "evt1" });
    await new CalendarResource(http).deleteEvent("evt1", { connectionId: "c1", calendarId: "cal_1" });
    const call = only(calls);
    expect(call.path).toBe("/api/v1/calendar/events/evt1?connection_id=c1&calendar_id=cal_1");
  });
});

describe("calendar booking-calendar management", () => {
  it("createCalendar → POST /api/v1/calendar/calendars, passes idempotencyKey, unwraps data", async () => {
    const { http, calls } = fakeHttp({
      id: "cal_new",
      summary: "Atribu Bookings",
      description: null,
      time_zone: "America/Santiago",
    });
    const out = await new CalendarResource(http).createCalendar(
      { connection_id: "c1", summary: "Atribu Bookings", time_zone: "America/Santiago" },
      { idempotencyKey: "idem-1" },
    );
    const call = only(calls);
    expect(call.method).toBe("POST");
    expect(call.path).toBe("/api/v1/calendar/calendars");
    expect(call.body).toEqual({
      connection_id: "c1",
      summary: "Atribu Bookings",
      time_zone: "America/Santiago",
    });
    expect(call.idempotencyKey).toBe("idem-1");
    expect(out.id).toBe("cal_new");
  });

  it("listCalendars → GET /api/v1/calendar/calendars?connection_id=…", async () => {
    const { http, calls } = fakeHttp([
      { id: "cal_1", summary: "Bookings", description: null, time_zone: null },
    ]);
    const out = await new CalendarResource(http).listCalendars("c1");
    const call = only(calls);
    expect(call.method).toBe("GET");
    expect(call.path).toBe("/api/v1/calendar/calendars?connection_id=c1");
    expect(out[0]?.id).toBe("cal_1");
  });

  it("shareCalendar → POST /api/v1/calendar/calendars/{id}/acl with body", async () => {
    const { http, calls } = fakeHttp({ id: "user:a@b.com", role: "writer", email: "a@b.com" });
    const out = await new CalendarResource(http).shareCalendar("cal_1", {
      connection_id: "c1",
      email: "a@b.com",
      role: "writer",
    });
    const call = only(calls);
    expect(call.method).toBe("POST");
    expect(call.path).toBe("/api/v1/calendar/calendars/cal_1/acl");
    expect(call.body).toEqual({ connection_id: "c1", email: "a@b.com", role: "writer" });
    expect(out.id).toBe("user:a@b.com");
  });

  it("listCalendarShares → GET /api/v1/calendar/calendars/{id}/acl?connection_id=…", async () => {
    const { http, calls } = fakeHttp([{ id: "user:a@b.com", role: "reader", email: "a@b.com" }]);
    const out = await new CalendarResource(http).listCalendarShares("cal_1", "c1");
    const call = only(calls);
    expect(call.method).toBe("GET");
    expect(call.path).toBe("/api/v1/calendar/calendars/cal_1/acl?connection_id=c1");
    expect(out[0]?.role).toBe("reader");
  });

  it("revokeCalendarShare → DELETE /api/v1/calendar/calendars/{id}/acl/{ruleId}?connection_id=…", async () => {
    const { http, calls } = fakeHttp({ deleted: true, rule_id: "user:a@b.com" });
    await new CalendarResource(http).revokeCalendarShare("cal_1", "user:a@b.com", {
      connectionId: "c1",
    });
    const call = only(calls);
    expect(call.method).toBe("DELETE");
    expect(call.path).toBe(
      "/api/v1/calendar/calendars/cal_1/acl/user%3Aa%40b.com?connection_id=c1",
    );
  });
});


describe("durable booking intention contract", () => {
  it("turns a transport timeout into uncertainty keyed by the same intention", async () => {
    const calendar = new CalendarResource({ request: async () => { throw new Error("raw transport secret"); } });
    expect(await calendar.cancelIntention("opaque", { connection_id: "c", calendar_id: "secondary", operation_id: "cancel" })).toEqual({
      status: "uncertain", intention_id: "opaque", event_id: null, reason: "transport_outcome_unknown",
    });
  });
  it("uses opaque IDs and prevents SDK blind mutating retries", async () => {
    const result = { status: "uncertain", intention_id: "opaque/id", event_id: "stable", reason: "provider_outcome_unknown" };
    const { http, calls } = fakeHttp(result); const calendar = new CalendarResource(http);
    const scope = { connection_id: "connection", calendar_id: "secondary" };
    const point = { date_time: "2026-10-01T14:00:00Z", time_zone: "UTC" };
    expect(await calendar.createIntention("opaque/id", { ...scope, operation_id: "create", start: point, end: point, attendees: [{ email: "guest@example.com" }] })).toEqual(result);
    await calendar.readIntention("opaque/id", scope);
    await calendar.updateIntention("opaque/id", { ...scope, operation_id: "update", summary: "Updated" });
    await calendar.cancelIntention("opaque/id", { ...scope, operation_id: "cancel" });
    expect(calls.map(c => c.method)).toEqual(["POST", "GET", "PATCH", "DELETE"]);
    expect(calls.every(c => c.path === "/api/v1/calendar/intents/opaque%2Fid")).toBe(true);
    expect(calls.filter(c => c.method !== "GET").every(c => c.retryable === false)).toBe(true);
  });
});

describe("calendar resource — full calendar access", () => {
  function pageHttp(body: unknown) {
    const calls: RequestOptions[] = [];
    const http: HttpClientLike = {
      async request<T>(opts: RequestOptions): Promise<T> {
        calls.push(opts);
        return body as T;
      },
    };
    return { http, calls };
  }

  it("listEvents → GET with snake_case query, repeated extended_private, camelCase cursors", async () => {
    const { http, calls } = pageHttp({ data: [{ id: "e1" }], next_page_token: null, next_sync_token: "s1" });
    const out = await new CalendarResource(http).listEvents({
      connectionId: "c1",
      calendarId: "primary",
      q: "pérez",
      timeMin: "2026-12-01T00:00:00Z",
      singleEvents: true,
      orderBy: "start_time",
      extendedPrivate: { a: "1", b: "2" },
    });
    const call = only(calls);
    expect(call.method).toBe("GET");
    const url = new URL(call.path, "https://x");
    expect(url.pathname).toBe("/api/v1/calendar/events");
    expect(url.searchParams.get("q")).toBe("pérez");
    expect(url.searchParams.get("single_events")).toBe("true");
    expect(url.searchParams.get("order_by")).toBe("start_time");
    expect(url.searchParams.getAll("extended_private")).toEqual(["a=1", "b=2"]);
    expect(url.searchParams.has("sync_token")).toBe(false);
    expect(out).toEqual({ data: [{ id: "e1" }], nextPageToken: null, nextSyncToken: "s1" });
  });

  it("getEvent / listInstances / listCalendarList / getCalendar / listColors / me → GETs on their paths", async () => {
    const { http, calls } = fakeHttp({});
    const cal = new CalendarResource(http);
    await cal.getEvent("ev/1", { connectionId: "c1", calendarId: "primary" });
    await cal.getCalendar("a@b.com", "c1");
    await cal.listColors("c1");
    await cal.me("c1");
    const paths = calls.map((c) => [c.method, new URL(c.path, "https://x").pathname]);
    expect(paths).toEqual([
      ["GET", "/api/v1/calendar/events/ev%2F1"],
      ["GET", "/api/v1/calendar/calendar-list/a%40b.com"],
      ["GET", "/api/v1/calendar/colors"],
      ["GET", "/api/v1/calendar/me"],
    ]);
    const { http: h2, calls: c2 } = pageHttp({ data: [], next_page_token: "p2" });
    const r1 = await new CalendarResource(h2).listInstances("series", { connectionId: "c1", calendarId: "primary", limit: 10 });
    const r2 = await new CalendarResource(h2).listCalendarList({ connectionId: "c1", minAccessRole: "writer" });
    expect(new URL(c2[0]!.path, "https://x").pathname).toBe("/api/v1/calendar/events/series/instances");
    expect(new URL(c2[1]!.path, "https://x").searchParams.get("min_access_role")).toBe("writer");
    expect(r1.nextPageToken).toBe("p2");
    expect(r2.nextPageToken).toBe("p2");
  });

  it("POST actions send their body; quick add and following carry the Idempotency-Key", async () => {
    const { http, calls } = fakeHttp({});
    const cal = new CalendarResource(http);
    const ref = { connection_id: "c1", calendar_id: "primary" };
    await cal.quickAddEvent({ ...ref, text: "Almuerzo mañana 13h" }, { idempotencyKey: "k1" });
    await cal.addAttendees("e1", { ...ref, attendees: [{ email: "x@y.com", optional: true }] });
    await cal.respondToEvent("e1", { ...ref, response: "tentative" });
    await cal.moveEvent("e1", { ...ref, destination_calendar_id: "other" });
    await cal.updateFollowing("e1_20261215", { ...ref, location: "Sala 2" }, { idempotencyKey: "k2" });
    await cal.freeBusy({ connection_id: "c1", calendar_ids: ["primary"], time_min: "a", time_max: "b" });
    expect(calls.map((c) => [c.method, c.path, c.idempotencyKey])).toEqual([
      ["POST", "/api/v1/calendar/events/quick-add", "k1"],
      ["POST", "/api/v1/calendar/events/e1/attendees", undefined],
      ["POST", "/api/v1/calendar/events/e1/respond", undefined],
      ["POST", "/api/v1/calendar/events/e1/move", undefined],
      ["POST", "/api/v1/calendar/events/e1_20261215/following", "k2"],
      ["POST", "/api/v1/calendar/freebusy", undefined],
    ]);
    expect(calls[2]!.body).toEqual({ ...ref, response: "tentative" });
  });
});
