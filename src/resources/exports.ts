/**
 * Conversion exports (#590) — destinations, the delivery ledger, and triggering
 * a run. Responses are the full envelope (`./common.ts`); the ledger carries
 * both `pagination.cursor` and `status_counts`.
 */
import type { paths } from "../__generated__/api";
import type { HttpClientLike } from "../http";
import type { ReadExtras, WriteExtras } from "./common";

export type ExportDestinationsResponse =
  paths["/api/v1/exports/destinations"]["get"]["responses"][200]["content"]["application/json"];

/** `window` / `from` / `to` set the period `delivery_stats` counts; all optional. */
type ExportRulesQuery = NonNullable<paths["/api/v1/exports/rules"]["get"]["parameters"]["query"]>;
export type ExportRulesOptions = ExportRulesQuery & ReadExtras;

type LedgerQuery = NonNullable<
  paths["/api/v1/exports/ledger"]["get"]["parameters"]["query"]
>;
export type ExportLedgerResponse =
  paths["/api/v1/exports/ledger"]["get"]["responses"][200]["content"]["application/json"];
export type ExportLedgerOptions = LedgerQuery & ReadExtras;

export type ExportTriggerInput = NonNullable<
  paths["/api/v1/exports"]["post"]["requestBody"]
>["content"]["application/json"];
export type ExportTriggerResponse =
  paths["/api/v1/exports"]["post"]["responses"][202]["content"]["application/json"];

export type ExportBatchResponse =
  paths["/api/v1/exports/{id}"]["get"]["responses"][200]["content"]["application/json"];

// ---------------------------------------------------------------------------
// #1059 — the configuration half: destinations (write), signal rules, the dry
// run and the Meta test send.
//
// The ORDER these are meant to be called in is destination → rule → test →
// export, and it is not a style preference: `create()` above enqueues
// correctly against a profile with no destination and no enabled rule, and
// ships nothing at all, because the pipeline has nowhere to send to and no
// mapping to send. There is no default mapping.
// ---------------------------------------------------------------------------

export type ExportDestinationCreateInput = NonNullable<
  paths["/api/v1/exports/destinations"]["post"]["requestBody"]
>["content"]["application/json"];
export type ExportDestinationCreateResponse =
  paths["/api/v1/exports/destinations"]["post"]["responses"][201]["content"]["application/json"];

export type ExportDestinationUpdateInput = NonNullable<
  paths["/api/v1/exports/destinations/{id}"]["patch"]["requestBody"]
>["content"]["application/json"];
export type ExportDestinationUpdateResponse =
  paths["/api/v1/exports/destinations/{id}"]["patch"]["responses"][200]["content"]["application/json"];

export type ExportDestinationDisableResponse =
  paths["/api/v1/exports/destinations/{id}"]["delete"]["responses"][200]["content"]["application/json"];

// «Enviar solo leads atribuidos a tus anuncios de Meta» (2026-10-26).
export type MetaAttributionScopeResponse =
  paths["/api/v1/exports/meta-attribution-scope"]["get"]["responses"][200]["content"]["application/json"];
export type MetaAttributionScopeInput = NonNullable<
  paths["/api/v1/exports/meta-attribution-scope"]["put"]["requestBody"]
>["content"]["application/json"];
export type MetaAttributionScopeWriteResponse =
  paths["/api/v1/exports/meta-attribution-scope"]["put"]["responses"][200]["content"]["application/json"];
export type WhatsappUnattributedLeadsResponse =
  paths["/api/v1/exports/whatsapp-unattributed-leads"]["get"]["responses"][200]["content"]["application/json"];

export type ExportRulesResponse =
  paths["/api/v1/exports/rules"]["get"]["responses"][200]["content"]["application/json"];

export type ExportRuleCreateInput = NonNullable<
  paths["/api/v1/exports/rules"]["post"]["requestBody"]
>["content"]["application/json"];
export type ExportRuleCreateResponse =
  paths["/api/v1/exports/rules"]["post"]["responses"][201]["content"]["application/json"];

export type ExportRulesBulkCreateInput = NonNullable<
  paths["/api/v1/exports/rules/bulk"]["post"]["requestBody"]
>["content"]["application/json"];
export type ExportRulesBulkCreateResponse =
  paths["/api/v1/exports/rules/bulk"]["post"]["responses"][200]["content"]["application/json"];

/** Linked sales (#3043) — `POST /api/v1/exports/rules/ensure`. */
export type ExportRuleEnsureInput = NonNullable<
  paths["/api/v1/exports/rules/ensure"]["post"]["requestBody"]
>["content"]["application/json"];
/** `result` is `created` (201) or `exists` / `declined_by_owner` / `event_taken` (200). */
export type ExportRuleEnsureResponse =
  | paths["/api/v1/exports/rules/ensure"]["post"]["responses"][200]["content"]["application/json"]
  | paths["/api/v1/exports/rules/ensure"]["post"]["responses"][201]["content"]["application/json"];

/** S3 (atribu#3055) — `POST /api/v1/exports/rules/go-live`. */
export type ExportRulesGoLiveInput = NonNullable<
  paths["/api/v1/exports/rules/go-live"]["post"]["requestBody"]
>["content"]["application/json"];
export type ExportRulesGoLiveResponse =
  paths["/api/v1/exports/rules/go-live"]["post"]["responses"][200]["content"]["application/json"];

/** S3 — `POST /api/v1/exports/rules/agency-notice`. */
export type ExportRulesAgencyNoticeInput = NonNullable<
  paths["/api/v1/exports/rules/agency-notice"]["post"]["requestBody"]
>["content"]["application/json"];
export type ExportRulesAgencyNoticeResponse =
  paths["/api/v1/exports/rules/agency-notice"]["post"]["responses"][200]["content"]["application/json"];

/** S3 — `GET /api/v1/exports/rules/{id}/dry-run`. */
export type ExportRuleDryRunResponse =
  paths["/api/v1/exports/rules/{id}/dry-run"]["get"]["responses"][200]["content"]["application/json"];

export interface ExportRuleDryRunOptions extends ReadExtras {
  /** 1–100, default 50. */
  limit?: number;
  /** `pagination.cursor` from the previous page. */
  cursor?: string;
}

export type ExportRuleUpdateInput = NonNullable<
  paths["/api/v1/exports/rules/{id}"]["patch"]["requestBody"]
>["content"]["application/json"];
export type ExportRuleUpdateResponse =
  paths["/api/v1/exports/rules/{id}"]["patch"]["responses"][200]["content"]["application/json"];

export type ExportRulePlatformValueInput = NonNullable<
  paths["/api/v1/exports/rules/{id}/platform-value"]["put"]["requestBody"]
>["content"]["application/json"];
export type ExportRulePlatformValueResponse =
  paths["/api/v1/exports/rules/{id}/platform-value"]["put"]["responses"][200]["content"]["application/json"];
export type ExportRuleDeleteResponse =
  paths["/api/v1/exports/rules/{id}"]["delete"]["responses"][200]["content"]["application/json"];

export type ExportRulePreviewInput = NonNullable<
  paths["/api/v1/exports/rules/preview"]["post"]["requestBody"]
>["content"]["application/json"];
export type ExportRulePreviewResponse =
  paths["/api/v1/exports/rules/preview"]["post"]["responses"][200]["content"]["application/json"];

/** #2303 — the booking calendars a rule's booking filter can name. */
export type ExportRuleBookingCalendarsResponse =
  paths["/api/v1/exports/rules/booking-calendars"]["get"]["responses"][200]["content"]["application/json"];

/** #2688 — the GHL contact fields a rule's qualification filter can name. */
export type ExportRuleBookingFieldsResponse =
  paths["/api/v1/exports/rules/booking-fields"]["get"]["responses"][200]["content"]["application/json"];

/** Qualified through Atribu A2 — the «Lead calificado» rules, their questions and accepted answers. */
export type QualificationQuestionsResponse =
  paths["/api/v1/qualification/questions"]["get"]["responses"][200]["content"]["application/json"];

/** Forms slice A2 — one rule's verdicts per UTC day (sent / would send / held by reason). */
export type ExportRuleVerdictsResponse =
  paths["/api/v1/exports/rules/{id}/verdicts"]["get"]["responses"][200]["content"]["application/json"];

/** Forms slice A2 — the profile's form submissions definition, for a form rule's `source_ref_id`. */
export type ExportFormDefinitionResponse =
  paths["/api/v1/exports/rules/form-definition"]["get"]["responses"][200]["content"]["application/json"];

export interface ExportRuleVerdictsOptions extends ReadExtras {
  /** `YYYY-MM-DD`, inclusive, UTC. Default: 6 days before `date_to`. */
  date_from?: string;
  /** `YYYY-MM-DD`, inclusive, UTC. Default: today. At most 31 days in all. */
  date_to?: string;
}

export type ExportTestSendInput = NonNullable<
  paths["/api/v1/exports/test"]["post"]["requestBody"]
>["content"]["application/json"];
export type ExportTestSendResponse =
  paths["/api/v1/exports/test"]["post"]["responses"][200]["content"]["application/json"];

// ---------------------------------------------------------------------------
// #489 — the REVIEW surface, folded off the internal
// `/api/tracking/exports/review`. Distinct from `ledger()` above: this one
// hydrates the conversion each delivery carries, so it can answer "which SALE
// failed to reach Meta" rather than "how many deliveries were there".
// ---------------------------------------------------------------------------

type ExportReviewQuery = NonNullable<
  paths["/api/v1/exports/review"]["get"]["parameters"]["query"]
>;
export type ExportReviewOptions = ExportReviewQuery & ReadExtras;
export type ExportReviewResponse =
  paths["/api/v1/exports/review"]["get"]["responses"][200]["content"]["application/json"];
export type ExportReviewWarningsResponse =
  paths["/api/v1/exports/review/warnings"]["get"]["responses"][200]["content"]["application/json"];
export type ExportRetryInput = NonNullable<
  paths["/api/v1/exports/review/retry"]["post"]["requestBody"]
>["content"]["application/json"];
export type ExportRetryResponse =
  paths["/api/v1/exports/review/retry"]["post"]["responses"][200]["content"]["application/json"];

export class ExportsResource {
  constructor(private readonly http: HttpClientLike) {}

  /** The export destinations configured for the profile, and their state. */
  async destinations(options: ReadExtras = {}): Promise<ExportDestinationsResponse> {
    return this.http.request<ExportDestinationsResponse>({
      method: "GET",
      path: "/api/v1/exports/destinations",
      signal: options.signal,
    });
  }

  /** Per-delivery history: what shipped, what was skipped, and why. */
  async ledger(options: ExportLedgerOptions = {}): Promise<ExportLedgerResponse> {
    const { signal, ...query } = options;
    return this.http.request<ExportLedgerResponse>({
      method: "GET",
      path: "/api/v1/exports/ledger",
      query,
      signal,
    });
  }

  /**
   * Schedule an export run — by date range OR by explicit `conversion_ids`,
   * never both. Returns `202` with a batch id; poll {@link get} for the outcome.
   *
   * This QUEUES work, it does not send: dedup, the privacy guard, the platform
   * staleness window and the retry ceiling all live in the export pipeline, and
   * `counts.enqueued` counts deliveries SCHEDULED, never events a platform
   * received.
   *
   * `require_approval: true` queues NOTHING and answers the same `202` with a
   * hand-off in `data` instead of a batch (#1050) — give `data.handoff.url` to
   * a person and poll `client.handoffs.get(data.handoff.id)`. The response type
   * is a union; narrow on `data.status === "awaiting_approval"`.
   */
  async create(
    input: ExportTriggerInput,
    options: WriteExtras = {},
  ): Promise<ExportTriggerResponse> {
    return this.http.request<ExportTriggerResponse>({
      method: "POST",
      path: "/api/v1/exports",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /** One export batch and what it did. */
  async get(id: string, options: ReadExtras = {}): Promise<ExportBatchResponse> {
    return this.http.request<ExportBatchResponse>({
      method: "GET",
      path: `/api/v1/exports/${encodeURIComponent(id)}`,
      signal: options.signal,
    });
  }

  // -------------------------------------------------------------------------
  // Destinations (write) — step 1 of destination → rule → test → export
  // -------------------------------------------------------------------------

  /**
   * Point this profile's conversions at a Meta dataset/pixel or a Google Ads
   * conversion action. `connection_id` must name a connection on this profile
   * whose provider matches the kind.
   */
  async createDestination(
    input: ExportDestinationCreateInput,
    options: WriteExtras = {},
  ): Promise<ExportDestinationCreateResponse> {
    return this.http.request<ExportDestinationCreateResponse>({
      method: "POST",
      path: "/api/v1/exports/destinations",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /**
   * Partial update. `destination_config` is deep-merged, so a patch that sends
   * only `signal_quality` cannot blank the `data_source` the dataset wizard
   * wrote. `destination` itself is immutable.
   */
  async updateDestination(
    id: string,
    input: ExportDestinationUpdateInput,
    options: WriteExtras = {},
  ): Promise<ExportDestinationUpdateResponse> {
    return this.http.request<ExportDestinationUpdateResponse>({
      method: "PATCH",
      path: `/api/v1/exports/destinations/${encodeURIComponent(id)}`,
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /**
   * SOFT disable — the row survives with `enabled = false`, because the
   * deliveries ledger references it. Re-enable with
   * {@link updateDestination}(`{ enabled: true }`).
   */
  async disableDestination(
    id: string,
    options: WriteExtras = {},
  ): Promise<ExportDestinationDisableResponse> {
    return this.http.request<ExportDestinationDisableResponse>({
      method: "DELETE",
      path: `/api/v1/exports/destinations/${encodeURIComponent(id)}`,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  // -------------------------------------------------------------------------
  // Signal rules — step 2
  // -------------------------------------------------------------------------

  /**
   * The mapping layer the export pipeline iterates: which conversion becomes
   * which platform event. A profile with no enabled rule produces no export
   * candidates at all — there is no default mapping.
   */
  async rules(options: ExportRulesOptions = {}): Promise<ExportRulesResponse> {
    const { signal, ...query } = options;
    return this.http.request<ExportRulesResponse>({
      method: "GET",
      path: "/api/v1/exports/rules",
      query,
      signal,
    });
  }

  /** Map one conversion definition (or pipeline stage) to a platform event. */
  async createRule(
    input: ExportRuleCreateInput,
    options: WriteExtras = {},
  ): Promise<ExportRuleCreateResponse> {
    return this.http.request<ExportRuleCreateResponse>({
      method: "POST",
      path: "/api/v1/exports/rules",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /**
   * Linked sales (#3043): create «outcome type → Meta event» only when nothing
   * covers it — `created`, or `exists` / `declined_by_owner` / `event_taken`
   * with the rule that won. Requires the calling app to be the type's Source
   * of Record, or the type to be reported by nobody else on the profile
   * (409 `source_of_record_required:` otherwise). `dry_run: true` (S3,
   * #3055) creates the rule in Meta dry run; see {@link goLiveRules}.
   */
  async ensureRule(input: ExportRuleEnsureInput, options: WriteExtras = {}): Promise<ExportRuleEnsureResponse> {
    return this.http.request<ExportRuleEnsureResponse>({
      method: "POST",
      path: "/api/v1/exports/rules/ensure",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /**
   * S3 (atribu#3055): take rules this app ensured in Meta dry run live, keeping
   * the window they were created with; their recorded conversions are sent
   * once. Never e-mails anyone (see {@link agencyNotice}).
   */
  async goLiveRules(input: ExportRulesGoLiveInput, options: WriteExtras = {}): Promise<ExportRulesGoLiveResponse> {
    return this.http.request<ExportRulesGoLiveResponse>({
      method: "POST",
      path: "/api/v1/exports/rules/go-live",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /**
   * S3: the separate, explicit notice to the profile's agency that the rules
   * went live. Once per rule.
   */
  async agencyNotice(
    input: ExportRulesAgencyNoticeInput,
    options: WriteExtras = {},
  ): Promise<ExportRulesAgencyNoticeResponse> {
    return this.http.request<ExportRulesAgencyNoticeResponse>({
      method: "POST",
      path: "/api/v1/exports/rules/agency-notice",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /** S3: what a rule's Meta dry run recorded, identifiers removed. */
  async ruleDryRun(id: string, options: ExportRuleDryRunOptions = {}): Promise<ExportRuleDryRunResponse> {
    const { signal, limit, cursor } = options;
    return this.http.request<ExportRuleDryRunResponse>({
      method: "GET",
      path: `/api/v1/exports/rules/${encodeURIComponent(id)}/dry-run`,
      query: { ...(limit !== undefined ? { limit: String(limit) } : {}), ...(cursor ? { cursor } : {}) },
      signal,
    });
  }

  /**
   * Create up to 50 rules at once (#2147). All-or-report: one result per row,
   * `created` or `rejected` with its reason — a bad row never blocks the rest.
   * Pass an `idempotencyKey` so a retried confirm replays the first report.
   */
  async createRules(
    input: ExportRulesBulkCreateInput,
    options: WriteExtras = {},
  ): Promise<ExportRulesBulkCreateResponse> {
    return this.http.request<ExportRulesBulkCreateResponse>({
      method: "POST",
      path: "/api/v1/exports/rules/bulk",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /**
   * «Enviar solo leads atribuidos a tus anuncios de Meta»: whether this
   * profile's Meta rules send only what Atribu attributes to a Meta ad.
   * `state` is read from the rules (`mixed` when they disagree).
   */
  async metaAttributionScope(options: ReadExtras = {}): Promise<MetaAttributionScopeResponse> {
    return this.http.request<MetaAttributionScopeResponse>({
      method: "GET",
      path: "/api/v1/exports/meta-attribution-scope",
      signal: options.signal,
    });
  }

  /**
   * Move every Meta-enabled conversion rule to `attributed_to_platform`
   * (`attributed_only: true`) or `all`, through the rule update path; later
   * rules inherit the choice. Owners and admins only.
   */
  async setMetaAttributionScope(
    input: MetaAttributionScopeInput,
    options: WriteExtras = {},
  ): Promise<MetaAttributionScopeWriteResponse> {
    return this.http.request<MetaAttributionScopeWriteResponse>({
      method: "PUT",
      path: "/api/v1/exports/meta-attribution-scope",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /** WhatsApp-origin leads (30 days) no ad of this Meta ad account explains, and whether WhatsApp is connected. */
  async whatsappUnattributedLeads(options: ReadExtras = {}): Promise<WhatsappUnattributedLeadsResponse> {
    return this.http.request<WhatsappUnattributedLeadsResponse>({
      method: "GET",
      path: "/api/v1/exports/whatsapp-unattributed-leads",
      signal: options.signal,
    });
  }

  /** Partial update. `source_kind` is immutable; set `archived_at` to retire. */
  async updateRule(
    id: string,
    input: ExportRuleUpdateInput,
    options: WriteExtras = {},
  ): Promise<ExportRuleUpdateResponse> {
    return this.http.request<ExportRuleUpdateResponse>({
      method: "PATCH",
      path: `/api/v1/exports/rules/${encodeURIComponent(id)}`,
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /**
   * #2452 — set (`{ amount, currency }`) or clear (`null`) a rule's fixed
   * Platform Value: what the ad platform is told each conversion of this rule
   * is worth. Never revenue; ROAS never reads it.
   */
  async setRulePlatformValue(
    id: string,
    platformValue: ExportRulePlatformValueInput["platform_value"],
    options: WriteExtras = {},
  ): Promise<ExportRulePlatformValueResponse> {
    return this.http.request<ExportRulePlatformValueResponse>({
      method: "PUT",
      path: `/api/v1/exports/rules/${encodeURIComponent(id)}/platform-value`,
      body: { platform_value: platformValue },
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /**
   * Hard delete — refused with `409` once the rule has export history, because
   * the ledger records every event sent under it. Archive instead.
   */
  async deleteRule(
    id: string,
    options: WriteExtras = {},
  ): Promise<ExportRuleDeleteResponse> {
    return this.http.request<ExportRuleDeleteResponse>({
      method: "DELETE",
      path: `/api/v1/exports/rules/${encodeURIComponent(id)}`,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /**
   * Dry run: how many source records this rule would have matched in the last
   * 7 days. An upper bound on its effect, never a forecast of deliveries.
   */
  async previewRule(
    input: ExportRulePreviewInput,
    options: WriteExtras = {},
  ): Promise<ExportRulePreviewResponse> {
    return this.http.request<ExportRulePreviewResponse>({
      method: "POST",
      path: "/api/v1/exports/rules/preview",
      body: input,
      signal: options.signal,
    });
  }

  /**
   * #2303 — the calendars this profile booked on in the last 90 days: the
   * values a rule's booking filter (`source_config.calendar_ids`) can take,
   * each with a label, its counts, and how many bookings staff created in GHL.
   */
  async bookingCalendars(options: ReadExtras = {}): Promise<ExportRuleBookingCalendarsResponse> {
    return this.http.request<ExportRuleBookingCalendarsResponse>({
      method: "GET",
      path: "/api/v1/exports/rules/booking-calendars",
      signal: options.signal,
    });
  }

  /**
   * Forms slice A2 — the profile's form submissions definition (hidden from
   * goal lists until the Formularios reads ship) and the live rules on it:
   * the `source_ref_id` of a `form_submitted → Lead` rule.
   */
  async formDefinition(options: ReadExtras = {}): Promise<ExportFormDefinitionResponse> {
    return this.http.request<ExportFormDefinitionResponse>({
      method: "GET",
      path: "/api/v1/exports/rules/form-definition",
      signal: options.signal,
    });
  }

  /**
   * Forms slice A2 — what one rule decided, per UTC day: sent, would send
   * (Meta dry run), in flight, failed, and held by reason. Read a rule's
   * dry-run period with it before switching the rule live.
   */
  async ruleVerdicts(id: string, options: ExportRuleVerdictsOptions = {}): Promise<ExportRuleVerdictsResponse> {
    const { signal, ...query } = options;
    return this.http.request<ExportRuleVerdictsResponse>({
      method: "GET",
      path: `/api/v1/exports/rules/${encodeURIComponent(id)}/verdicts`,
      query,
      signal,
    });
  }

  /**
   * #2688 — the GoHighLevel contact custom fields a rule's qualification
   * filter (`source_config.contact_field_conditions`) can name: GHL's name,
   * type and option labels, and how many booking contacts answered each.
   */
  async bookingFields(options: ReadExtras = {}): Promise<ExportRuleBookingFieldsResponse> {
    return this.http.request<ExportRuleBookingFieldsResponse>({
      method: "GET",
      path: "/api/v1/exports/rules/booking-fields",
      signal: options.signal,
    });
  }

  /**
   * Qualified through Atribu A2 — the profile's «Lead calificado» rules
   * (`lead_created` rules with `contact_field_conditions`): each condition's
   * GoHighLevel field, operator and accepted answers, plus the distinct
   * questions with GHL's name, key, type and options. Configuration only, no
   * person data. Needs `conversions:read`.
   */
  async qualificationQuestions(options: ReadExtras = {}): Promise<QualificationQuestionsResponse> {
    return this.http.request<QualificationQuestionsResponse>({
      method: "GET",
      path: "/api/v1/qualification/questions",
      signal: options.signal,
    });
  }

  // -------------------------------------------------------------------------
  // Test send — step 3
  // -------------------------------------------------------------------------

  /**
   * One synthetic event to the configured Meta dataset with a
   * `test_event_code`, so it lands in Events Manager → Test Events. Returns
   * Meta's response verbatim. Capped at 5 per profile per minute.
   *
   * `test_event_code` is REQUIRED (#2154): without it Meta would file the event
   * on the live dataset as a real conversion, so the API answers
   * `validation_error` (422) and never calls Meta.
   */
  async test(
    input: ExportTestSendInput,
    options: WriteExtras = {},
  ): Promise<ExportTestSendResponse> {
    return this.http.request<ExportTestSendResponse>({
      method: "POST",
      path: "/api/v1/exports/test",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }

  /** The delivery ledger with the conversion each row carries. */
  async review(options: ExportReviewOptions = {}): Promise<ExportReviewResponse> {
    const { signal, ...query } = options;
    return this.http.request<ExportReviewResponse>({
      method: "GET",
      path: "/api/v1/exports/review",
      query,
      signal,
    });
  }

  /** The same window reduced to a verdict. An empty `warnings` array is healthy. */
  async reviewWarnings(
    options: ExportReviewOptions = {},
  ): Promise<ExportReviewWarningsResponse> {
    const { signal, ...query } = options;
    return this.http.request<ExportReviewWarningsResponse>({
      method: "GET",
      path: "/api/v1/exports/review/warnings",
      query,
      signal,
    });
  }

  /**
   * Requeue failed / dead-letter exports. Sends nothing itself — it resets the
   * rows and enqueues one dispatch job for the pipeline-worker.
   */
  async retry(
    input: ExportRetryInput = {},
    options: WriteExtras = {},
  ): Promise<ExportRetryResponse> {
    return this.http.request<ExportRetryResponse>({
      method: "POST",
      path: "/api/v1/exports/review/retry",
      body: input,
      idempotencyKey: options.idempotencyKey,
      signal: options.signal,
    });
  }
}
