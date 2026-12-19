/**
 * Canned fixtures for testing against the Atribu SDK.
 *
 * Use these to drive your test cases with realistic event shapes, or pass
 * `body` overrides into `atribuMockHandlers({...})` to customize responses.
 */

import type {
  AtribuWebhookEvent,
  WhatsAppMessageReceivedEvent,
  WhatsAppMessageDeliveryEvent,
  InstagramMessageReceivedEvent,
  InstagramMessageDeliveryEvent,
  EmailMessageReceivedEvent,
} from "../webhooks/types";
import type { MessageTypingResponse } from "../resources/messages";

type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;
function deepMerge<T>(base: T, override?: DeepPartial<T>): T {
  if (!override || typeof override !== "object") return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(override as Record<string, unknown>)) {
    const baseVal = (base as Record<string, unknown>)[k];
    if (v && typeof v === "object" && !Array.isArray(v) && baseVal && typeof baseVal === "object" && !Array.isArray(baseVal)) {
      out[k] = deepMerge(baseVal, v as DeepPartial<typeof baseVal>);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out as T;
}

const SAMPLE_APP_ID = "00000000-0000-0000-0000-000000000aaa";
const SAMPLE_CONNECTION_ID = "00000000-0000-0000-0000-000000000bbb";
const SAMPLE_PROFILE_ID = "00000000-0000-0000-0000-000000000ccc";
const SAMPLE_WORKSPACE_ID = "00000000-0000-0000-0000-000000000ddd";
const SAMPLE_SUBSCRIPTION_ID = "00000000-0000-0000-0000-000000000eee";

export const sampleIds = {
  appId: SAMPLE_APP_ID,
  connectionId: SAMPLE_CONNECTION_ID,
  profileId: SAMPLE_PROFILE_ID,
  workspaceId: SAMPLE_WORKSPACE_ID,
  subscriptionId: SAMPLE_SUBSCRIPTION_ID,
} as const;

/** Canned webhook event fixtures — deep-merge any field you care about. */
export const eventFixtures = {
  whatsappMessageReceived(
    overrides?: DeepPartial<WhatsAppMessageReceivedEvent>,
  ): WhatsAppMessageReceivedEvent {
    return deepMerge<WhatsAppMessageReceivedEvent>(
      {
        id: "evt_wa_received_01",
        type: "message.received",
        occurred_at: "2026-05-15T10:00:00Z",
        app_id: SAMPLE_APP_ID,
        provider: "whatsapp",
        connection_id: SAMPLE_CONNECTION_ID,
        data: {
          wa_message_id: "wamid.HBgM",
          from: "+15551234567",
          to: "+15559876543",
          contact_name: "Alice",
          type: "text",
          text: "Hi! Is this still available?",
          raw: {},
        },
      },
      overrides,
    );
  },

  whatsappMessageDelivery(
    overrides?: DeepPartial<WhatsAppMessageDeliveryEvent>,
  ): WhatsAppMessageDeliveryEvent {
    return deepMerge<WhatsAppMessageDeliveryEvent>(
      {
        id: "evt_wa_delivery_01",
        type: "message.delivery",
        occurred_at: "2026-05-15T10:00:01Z",
        app_id: SAMPLE_APP_ID,
        provider: "whatsapp",
        connection_id: SAMPLE_CONNECTION_ID,
        data: {
          wa_message_id: "wamid.HBgM",
          recipient_id: "15551234567",
          status: "delivered",
          raw: {},
        },
      },
      overrides,
    );
  },

  instagramFbLoginMessage(
    overrides?: DeepPartial<InstagramMessageReceivedEvent>,
  ): InstagramMessageReceivedEvent {
    return deepMerge<InstagramMessageReceivedEvent>(
      {
        id: "evt_ig_msg_01",
        type: "message.received",
        occurred_at: "2026-05-15T10:00:00Z",
        app_id: SAMPLE_APP_ID,
        provider: "instagram",
        connection_id: SAMPLE_CONNECTION_ID,
        data: {
          sender_id: "17841400000000001",
          recipient_id: "17841400000000002",
          mid: "m_BNvxxxx",
          text: "👋",
          is_echo: false,
          attachments: null,
          referral: null,
          raw: {},
        },
      },
      overrides,
    );
  },

  instagramPostback(
    overrides?: DeepPartial<InstagramMessageReceivedEvent>,
  ): InstagramMessageReceivedEvent {
    return deepMerge<InstagramMessageReceivedEvent>(
      {
        id: "evt_ig_pb_01",
        type: "message.received",
        occurred_at: "2026-05-15T10:00:00Z",
        app_id: SAMPLE_APP_ID,
        provider: "instagram",
        connection_id: SAMPLE_CONNECTION_ID,
        data: {
          sender_id: "17841400000000001",
          recipient_id: "17841400000000002",
          kind: "postback",
          title: "Get Started",
          payload: "GET_STARTED",
          raw: {},
        },
      },
      overrides,
    );
  },

  instagramIgLoginChange(
    overrides?: DeepPartial<InstagramMessageReceivedEvent>,
  ): InstagramMessageReceivedEvent {
    return deepMerge<InstagramMessageReceivedEvent>(
      {
        id: "evt_ig_change_01",
        type: "message.received",
        occurred_at: "2026-05-15T10:00:00Z",
        app_id: SAMPLE_APP_ID,
        provider: "instagram",
        connection_id: SAMPLE_CONNECTION_ID,
        data: {
          sender_id: "17841400000000001",
          recipient_id: "17841400000000002",
          from_username: "alice.example",
          mid: "m_BNvxxxx",
          text: "Hello!",
          raw: {},
        },
      },
      overrides,
    );
  },

  instagramMessageDelivery(
    overrides?: DeepPartial<InstagramMessageDeliveryEvent>,
  ): InstagramMessageDeliveryEvent {
    return deepMerge<InstagramMessageDeliveryEvent>(
      {
        id: "evt_ig_delivery_01",
        type: "message.delivery",
        occurred_at: "2026-05-15T10:00:01Z",
        app_id: SAMPLE_APP_ID,
        provider: "instagram",
        connection_id: SAMPLE_CONNECTION_ID,
        data: {
          sender_id: "17841400000000001",
          recipient_id: "17841400000000002",
          mids: ["m_BNvxxxx"],
          watermark: 1715769600000,
        },
      },
      overrides,
    );
  },

  /**
   * An ordinary inbound email — a person writing back. Every classification
   * field is at its "this is a real reply" value (`auto_submitted: null`,
   * `precedence: null`, `delivery_failure: null`), which is the baseline your
   * consumer code must treat as answerable.
   */
  emailMessageReceived(
    overrides?: DeepPartial<EmailMessageReceivedEvent>,
  ): EmailMessageReceivedEvent {
    return deepMerge<EmailMessageReceivedEvent>(
      {
        id: "evt_email_received_01",
        type: "message.received",
        occurred_at: "2026-05-15T10:00:00Z",
        app_id: SAMPLE_APP_ID,
        provider: "email",
        connection_id: SAMPLE_CONNECTION_ID,
        data: {
          email_provider: "gmail",
          message_id: "18f2a1c9d4e5b6a7",
          thread_id: "18f2a1c9d4e5b6a7",
          rfc822_message_id: "<CAF=abc123@mail.gmail.com>",
          in_reply_to: "<atribu-send-1@mail.gmail.com>",
          references: ["<atribu-send-1@mail.gmail.com>"],
          from: { email: "alice@example.com", name: "Alice" },
          to: [{ email: "ventas@dealer.cl", name: null }],
          cc: [],
          subject: "Re: Tu cotización",
          text_body: "Sí, me interesa. ¿Cuándo puedo verlo?",
          html_body: null,
          attachments: [],
          label_ids: ["INBOX"],
          list_unsubscribe: false,
          auto_submitted: null,
          precedence: null,
          delivery_failure: null,
          raw: {},
        },
      },
      overrides,
    );
  },

  /**
   * A HARD BOUNCE — the same event type, carrying a delivery-status report
   * instead of a reply. `delivery_failure.original_rfc822_message_id` is the
   * `rfc822_message_id` a previous `messages.send` answered with, which is how
   * the bounce attaches to the exact message that failed. Use it to exercise
   * the branch that must NOT read a bounce as a customer reply.
   */
  emailDeliveryFailure(
    overrides?: DeepPartial<EmailMessageReceivedEvent>,
  ): EmailMessageReceivedEvent {
    return deepMerge<EmailMessageReceivedEvent>(
      {
        id: "evt_email_bounce_01",
        type: "message.received",
        occurred_at: "2026-05-15T10:00:05Z",
        app_id: SAMPLE_APP_ID,
        provider: "email",
        connection_id: SAMPLE_CONNECTION_ID,
        data: {
          email_provider: "gmail",
          message_id: "18f2a1c9d4e5b6b8",
          thread_id: "18f2a1c9d4e5b6b8",
          rfc822_message_id: "<bounce-1@mx.google.com>",
          in_reply_to: "<atribu-send-1@mail.gmail.com>",
          references: [],
          from: { email: "mailer-daemon@googlemail.com", name: "Mail Delivery Subsystem" },
          to: [{ email: "ventas@dealer.cl", name: null }],
          cc: [],
          subject: "Delivery Status Notification (Failure)",
          text_body: "Address not found",
          html_body: null,
          attachments: [],
          label_ids: ["INBOX"],
          list_unsubscribe: false,
          auto_submitted: "auto-replied",
          precedence: null,
          delivery_failure: {
            failed_recipient: "nadie@example.com",
            status: "5.1.1",
            action: "failed",
            diagnostic_code:
              "smtp; 550-5.1.1 The email account that you tried to reach does not exist.",
            original_rfc822_message_id: "<atribu-send-1@mail.gmail.com>",
          },
          raw: {},
        },
      },
      overrides,
    );
  },
};

/** Canned API response envelopes (matches what the server returns on 200). */
export const responseFixtures = {
  messageSent(overrides?: { provider_message_id?: string; sent_at?: string }) {
    return {
      data: {
        connection_id: SAMPLE_CONNECTION_ID,
        channel: "whatsapp" as const,
        to: "+15551234567",
        provider_message_id: overrides?.provider_message_id ?? "wamid.HBgM",
        sent_at: overrides?.sent_at ?? new Date().toISOString(),
      },
    };
  },

  /**
   * An EMAIL send (#1653) — a separate fixture rather than an override on
   * `messageSent`, because `thread_id` and `rfc822_message_id` exist only on
   * this channel and a whatsapp response must not appear to carry them.
   *
   * The defaults model a send that STARTED a thread: `thread_id` is the new
   * thread, and `rfc822_message_id` is what an inbound bounce's
   * `delivery_failure.original_rfc822_message_id` will match.
   * On Outlook `provider_message_id` is a Graph immutable id (`AAkALg…`)
   * rather than a Gmail hex id — override the fields directly to model it.
   */
  emailSent(overrides?: {
    provider_message_id?: string;
    sent_at?: string;
    thread_id?: string | null;
    rfc822_message_id?: string | null;
  }) {
    return {
      data: {
        connection_id: SAMPLE_CONNECTION_ID,
        channel: "email" as const,
        to: "alice@example.com",
        provider_message_id: overrides?.provider_message_id ?? "18f2a1c9d4e5b6a7",
        sent_at: overrides?.sent_at ?? new Date().toISOString(),
        thread_id:
          overrides?.thread_id === undefined ? "18f2a1c9d4e5b6a7" : overrides.thread_id,
        rfc822_message_id:
          overrides?.rfc822_message_id === undefined
            ? "<atribu-send-1@mail.gmail.com>"
            : overrides.rfc822_message_id,
      },
    };
  },

  /**
   * `forwarded: false` is a normal 200 on this endpoint, so the fixture takes
   * it — pass `{ forwarded: false, reason: "stale_message_id" }` to exercise
   * the no-op branch consumers must handle.
   *
   * `to` defaults to a bare wa_id (`56912345678`), NOT the `+`-prefixed E.164
   * form used elsewhere in these fixtures. The server compares `to` against the
   * conversation's stored `external_user_id`, which Meta reports without the
   * `+`; a `+`-prefixed value trips the mismatch check and gets a `forwarded:
   * false` no-op instead of a bubble. A fixture that modelled the wrong shape
   * would teach consumers the wrong shape.
   *
   * Return type is pinned to the generated `MessageTypingResponse`, so a schema
   * change to the route breaks this at `tsc` rather than at a consumer's
   * runtime.
   */
  typingIndicator(overrides?: {
    forwarded?: boolean;
    reason?: MessageTypingResponse["reason"];
    requested_at?: string;
    to?: string;
    indicator?: MessageTypingResponse["indicator"];
  }): { data: MessageTypingResponse; meta: { profile_id: string } } {
    return {
      data: {
        connection_id: SAMPLE_CONNECTION_ID,
        channel: "whatsapp",
        to: overrides?.to ?? "56912345678",
        // Always present, because this fixture models a CURRENT server. The
        // field is optional in the schema only so a consumer can recognise a
        // bridge that predates it; to model THAT, pass a whole custom `body`
        // to the handler override rather than reaching for this argument.
        indicator: overrides?.indicator ?? "typing",
        forwarded: overrides?.forwarded ?? true,
        ...(overrides?.reason !== undefined ? { reason: overrides.reason } : {}),
        requested_at: overrides?.requested_at ?? new Date().toISOString(),
      },
      meta: { profile_id: SAMPLE_PROFILE_ID },
    };
  },

  commentReply(overrides?: { provider_message_id?: string }) {
    return {
      data: {
        comment_id: "ig_comment_01",
        kind: "private_reply" as const,
        connection_id: SAMPLE_CONNECTION_ID,
        provider_message_id: overrides?.provider_message_id ?? "wamid.reply.x",
        sent_at: new Date().toISOString(),
      },
      meta: { profile_id: SAMPLE_PROFILE_ID },
    };
  },

  subscriptionCreated(overrides?: { secret?: string; url?: string }) {
    return {
      data: {
        id: SAMPLE_SUBSCRIPTION_ID,
        app_id: SAMPLE_APP_ID,
        profile_id: SAMPLE_PROFILE_ID,
        url: overrides?.url ?? "https://example.com/webhook",
        events: ["message.received", "message.delivery"],
        providers: ["whatsapp", "instagram"],
        status: "active" as const,
        last_delivery_at: null,
        consecutive_failures: 0,
        previous_secret_expires_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        secret: overrides?.secret ?? "whsec_fixture_test_secret_value",
      },
    };
  },

  subscriptionList(overrides?: { items?: number }) {
    const items = overrides?.items ?? 1;
    return {
      data: Array.from({ length: items }, (_, i) => ({
        id: `00000000-0000-0000-0000-${String(i).padStart(12, "0")}`,
        app_id: SAMPLE_APP_ID,
        profile_id: SAMPLE_PROFILE_ID,
        url: `https://example.com/webhook/${i}`,
        events: ["message.received", "message.delivery"],
        providers: ["whatsapp", "instagram"],
        status: "active" as const,
        last_delivery_at: null,
        consecutive_failures: 0,
        previous_secret_expires_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })),
      meta: { profile_id: SAMPLE_PROFILE_ID },
    };
  },

  rotatedSecret(overrides?: { secret?: string; graceDays?: number }) {
    const graceDays = overrides?.graceDays ?? 7;
    return {
      data: {
        subscription_id: SAMPLE_SUBSCRIPTION_ID,
        secret: overrides?.secret ?? "whsec_rotated_test_secret",
        grace_days: graceDays,
        previous_secret_expires_at: new Date(
          Date.now() + graceDays * 86400_000,
        ).toISOString(),
      },
      meta: { profile_id: SAMPLE_PROFILE_ID },
    };
  },

  oauthTokenResponse(overrides?: { accessToken?: string; scope?: string }) {
    return {
      access_token: overrides?.accessToken ?? "atb_live_test_fixture_key",
      token_type: "bearer" as const,
      scope: overrides?.scope ?? "whatsapp",
      connection_id: SAMPLE_CONNECTION_ID,
      profile_id: SAMPLE_PROFILE_ID,
      workspace_id: SAMPLE_WORKSPACE_ID,
    };
  },

  oauthError(error = "invalid_grant", description = "code expired") {
    return { error, error_description: description };
  },

  apiError(
    code: string,
    message: string,
    status: number,
    extra?: { reconnect_required?: boolean; reconnect_url?: string },
  ) {
    return {
      error: {
        code,
        message,
        status,
        request_id: "req_fixture",
        ...(extra?.reconnect_required ? { reconnect_required: true } : {}),
        ...(extra?.reconnect_url ? { reconnect_url: extra.reconnect_url } : {}),
      },
    };
  },

  // ----- Connections (Phase 1) -----
  connectionList(overrides?: { items?: number }) {
    const items = overrides?.items ?? 1;
    return {
      data: Array.from({ length: items }, (_, i) => ({
        id: i === 0 ? SAMPLE_CONNECTION_ID : `00000000-0000-0000-0000-${String(items + i).padStart(12, "0")}`,
        channel: "whatsapp" as const,
        status: "connected",
        status_reason: null,
        display_name: "Atribu Test",
        external_id: "12345678901234",
        provider_subtype: null,
        authorized_at: "2026-05-15T12:00:00Z",
        created_at: "2026-05-15T11:00:00Z",
        // #542 — every row carries both; a mock missing them would describe a
        // narrower object than the type it stands in for.
        kind: "messaging" as const,
        currency: null,
      })),
      meta: { profile_id: SAMPLE_PROFILE_ID },
    };
  },

  connectionDetail(overrides?: { id?: string; channel?: "whatsapp" | "instagram" }) {
    return {
      data: {
        id: overrides?.id ?? SAMPLE_CONNECTION_ID,
        channel: overrides?.channel ?? "whatsapp",
        status: "connected",
        status_reason: null,
        display_name: "Atribu Test",
        external_id: "12345678901234",
        provider_subtype: null,
        authorized_at: "2026-05-15T12:00:00Z",
        created_at: "2026-05-15T11:00:00Z",
        kind: "messaging" as const,
        currency: null,
      },
      meta: { profile_id: SAMPLE_PROFILE_ID },
    };
  },

  /**
   * What `DELETE /api/v1/connections/{id}` answers since #501 — a 200 carrying
   * the number of API keys the revocation cut, not the old empty 204. Two,
   * because one is the caller's own key and the realistic case a consumer has
   * to reason about is that revoking a connection kills the token it is holding.
   */
  connectionRevoked(overrides?: { revokedKeys?: number }) {
    return {
      data: { revoked_keys: overrides?.revokedKeys ?? 2 },
      meta: { profile_id: SAMPLE_PROFILE_ID },
    };
  },

  // ----- WhatsApp templates (Phase 1) -----
  whatsappTemplateList(overrides?: { items?: number }) {
    const items = overrides?.items ?? 1;
    return {
      data: Array.from({ length: items }, (_, i) => ({
        id: `template_${i}`,
        name: `welcome_message_${i}`,
        language: "en_US",
        category: "MARKETING",
        status: i === 0 ? "APPROVED" : "PENDING",
        quality_score: i === 0 ? "GREEN" : null,
        components: [{ type: "BODY", text: "Hello {{1}}!" }],
        status_changed_at: "2026-07-20T10:00:00Z",
        last_synced_at: "2026-07-20T12:00:00Z",
      })),
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappTemplateSync(overrides?: {
    items?: number;
    upserted?: number;
    deleted?: number;
    statusChanges?: number;
  }) {
    const list = this.whatsappTemplateList({ items: overrides?.items ?? 2 });
    return {
      data: list.data,
      meta: {
        ...list.meta,
        summary: {
          upserted: overrides?.upserted ?? 2,
          deleted: overrides?.deleted ?? 0,
          statusChanges: overrides?.statusChanges ?? 1,
        },
      },
    };
  },

  whatsappTemplateCreated(overrides?: { id?: string; status?: string }) {
    return {
      data: {
        id: overrides?.id ?? "00000000-0000-0000-0000-000000000aaa",
        status: overrides?.status ?? "PENDING",
      },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  // ----- WhatsApp flows -----
  whatsappFlowList() {
    return {
      data: [
        {
          id: "1234567890",
          name: "Reserva de hora",
          status: "PUBLISHED",
          categories: ["APPOINTMENT_BOOKING"],
          validation_errors: [],
        },
        {
          id: "1234567891",
          name: "Encuesta post-visita",
          status: "DRAFT",
          categories: ["SURVEY"],
          validation_errors: [],
        },
      ],
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappFlowCreated(overrides?: { id?: string }) {
    return {
      data: { id: overrides?.id ?? "1234567890" },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappFlowDetail(overrides?: { id?: string; status?: string }) {
    return {
      data: {
        id: overrides?.id ?? "1234567890",
        name: "Reserva de hora",
        status: overrides?.status ?? "PUBLISHED",
        categories: ["APPOINTMENT_BOOKING"],
        validation_errors: [],
        json_version: "7.2",
        data_api_version: "3.0",
        preview: {
          preview_url: "https://business.facebook.com/wa/manage/flows/1234567890/preview",
          expires_at: "2026-08-10T12:00:00Z",
        },
      },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappFlowSuccess() {
    return {
      data: { success: true },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappFlowAssets() {
    return {
      data: [
        {
          name: "flow.json",
          asset_type: "FLOW_JSON",
          download_url: "https://mock.atribu.test/flow-assets/flow.json",
        },
      ],
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappFlowJsonUpload(overrides?: { validationErrors?: Array<Record<string, unknown>> }) {
    return {
      data: {
        success: true,
        validation_errors: overrides?.validationErrors ?? [],
      },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  // ----- WhatsApp broadcasts (Phase 1) -----
  whatsappBroadcast(overrides?: { id?: string; status?: string }) {
    return {
      id: overrides?.id ?? "00000000-0000-0000-0000-000000000fff",
      name: "Test Broadcast",
      template_name: "welcome_message_0",
      template_language: "en_US",
      status: (overrides?.status ?? "draft") as "draft" | "sending" | "completed" | "cancelled" | "failed",
      total_recipients: 3,
      sent_count: 0,
      delivered_count: 0,
      read_count: 0,
      failed_count: 0,
      started_at: null,
      completed_at: null,
      created_at: "2026-05-16T10:00:00Z",
    };
  },

  whatsappBroadcastList(overrides?: { items?: number }) {
    const items = overrides?.items ?? 1;
    return {
      data: Array.from({ length: items }, (_, i) =>
        this.whatsappBroadcast({ id: `00000000-0000-0000-0000-${String(i).padStart(12, "f")}` }),
      ),
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappBroadcastCreated() {
    return {
      data: this.whatsappBroadcast(),
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappBroadcastDetail() {
    return {
      data: {
        ...this.whatsappBroadcast(),
        recipients: [
          {
            id: "00000000-0000-0000-0000-000000000001",
            phone_number: "+15551234567",
            template_params: null,
            status: "pending" as const,
            wamid: null,
            error_message: null,
            error_reason_code: null,
            sent_at: null,
          },
        ],
      },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappBroadcastUpdated(overrides?: { status?: string }) {
    return {
      data: this.whatsappBroadcast({ status: overrides?.status ?? "cancelled" }),
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  // ----- WhatsApp registration (Meta proxy) -----
  whatsappNumberAdded(overrides?: {
    phone_number_id?: string;
    migrated?: boolean;
    already_present?: boolean;
  }) {
    return {
      data: {
        phone_number_id: overrides?.phone_number_id ?? "109876543210987",
        migrated: overrides?.migrated ?? false,
        already_present: overrides?.already_present ?? false,
      },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappPhoneNumbers(overrides?: { items?: number; status?: string }) {
    const items = overrides?.items ?? 1;
    return {
      data: Array.from({ length: items }, (_, i) => ({
        id: `10987654321098${i}`,
        display_phone_number: `+56 2 2914 510${i}`,
        verified_name: i === 0 ? "La Autería" : `Line ${i}`,
        quality_rating: "GREEN",
        status: overrides?.status ?? "CONNECTED",
        code_verification_status: "VERIFIED",
      })),
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappCodeRequested() {
    return {
      data: { requested: true, code_method: "VOICE" as const },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappCodeVerified() {
    return {
      data: { verified: true },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappRegistered() {
    return {
      data: { registered: true, subscribed: true },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappSubscribed() {
    return {
      data: { subscribed: true },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappSubscribedApps(overrides?: { items?: number }) {
    const items = overrides?.items ?? 1;
    return {
      data: Array.from({ length: items }, (_, i) => ({
        id: `100000000000${i}`,
        name: i === 0 ? "Atribu" : "Chatwoot",
        link: null,
      })),
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappFunding(overrides?: { primary_funding_id?: string | null; currency?: string; status?: string }) {
    const data: Record<string, unknown> = {};
    if (overrides?.primary_funding_id !== null) {
      data.primary_funding_id = overrides?.primary_funding_id ?? "1234567890";
    }
    if (overrides?.currency !== undefined) data.currency = overrides.currency;
    else data.currency = "CLP";
    data.status = overrides?.status ?? "APPROVED";
    return {
      data,
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  whatsappAccountHealth(overrides?: {
    canSend?: "AVAILABLE" | "LIMITED" | "BLOCKED" | null;
    tokenValid?: boolean;
    webhookSubscribed?: boolean;
    refreshedAt?: string | null;
    stale?: boolean;
    issues?: Array<{
      entityType: string;
      code: number | string | null;
      description: string;
      remediation: string | null;
      severity: "critical" | "warning" | "info";
    }>;
  }) {
    return {
      data: {
        connectionId: SAMPLE_CONNECTION_ID,
        wabaId: "1429076345583215",
        phoneNumberId: "109876543210987",
        canSend: overrides?.canSend === undefined ? "AVAILABLE" : overrides.canSend,
        tokenValid: overrides?.tokenValid ?? true,
        webhookSubscribed: overrides?.webhookSubscribed ?? true,
        phone: {
          displayPhoneNumber: "+56 9 1234 5678",
          verifiedName: "La Autería",
          qualityRating: "GREEN",
          messagingLimitTier: "TIER_1K",
          nameStatus: "APPROVED",
          accountMode: "LIVE",
          codeVerificationStatus: "VERIFIED",
          throughputLevel: "STANDARD",
          coexistence: false,
          coexistenceReadAt: "2026-08-28T00:00:00.000Z",
        },
        issues: overrides?.issues ?? [],
        refreshedAt:
          overrides?.refreshedAt === undefined
            ? "2026-07-20T12:00:00Z"
            : overrides.refreshedAt,
        stale: overrides?.stale ?? false,
        reconnectRequired: overrides?.tokenValid === false,
        reconnectUrl:
          overrides?.tokenValid === false
            ? "https://www.atribu.app/oauth/connect/whatsapp?flow=reconnect&connection_id=" +
              SAMPLE_CONNECTION_ID
            : null,
      },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  // ----- Instagram triggers (Phase 1) -----
  instagramTrigger(overrides?: { id?: string; keyword?: string; enabled?: boolean }) {
    return {
      id: overrides?.id ?? "00000000-0000-0000-0000-000000000aaa",
      connection_id: SAMPLE_CONNECTION_ID,
      keyword: overrides?.keyword ?? "PRICE",
      keyword_match_mode: "contains" as const,
      case_sensitive: false,
      post_id_allowlist: null,
      opening_message: "Here's our pricing — happy to chat!",
      public_comment_reply: "Sent you a DM!",
      agent_context_hint: null,
      enabled: overrides?.enabled ?? true,
      trigger_count: 0,
      last_triggered_at: null,
      created_at: "2026-05-16T10:00:00Z",
      updated_at: "2026-05-16T10:00:00Z",
    };
  },

  instagramTriggerList(overrides?: { items?: number }) {
    const items = overrides?.items ?? 1;
    return {
      data: Array.from({ length: items }, (_, i) =>
        this.instagramTrigger({ id: `00000000-0000-0000-0000-${String(i).padStart(12, "0")}` }),
      ),
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  instagramTriggerCreated() {
    return {
      data: this.instagramTrigger(),
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  instagramTriggerTestDm() {
    return {
      data: { provider_message_id: "mid.fixture" },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  instagramTriggerResumed() {
    return {
      data: { resumed: true },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  // ----- Instagram media (live Meta passthrough — no Atribu mirror) -----
  instagramMedia(overrides?: { id?: string; media_type?: string }) {
    return {
      id: overrides?.id ?? "17920000000000000",
      caption: "Recién llegado 🚗",
      media_url: "https://scontent.cdninstagram.com/v/fixture-1.jpg",
      permalink: "https://www.instagram.com/p/FIXTURE1/",
      timestamp: "2026-08-01T12:00:00+0000",
      media_type: overrides?.media_type ?? "IMAGE",
      thumbnail_url: null,
      children: null,
    };
  },

  instagramMediaList() {
    return {
      data: [
        this.instagramMedia(),
        {
          ...this.instagramMedia({ id: "17920000000000001", media_type: "CAROUSEL_ALBUM" }),
          media_url: null,
          children: [
            {
              id: "17920000000000002",
              media_type: "IMAGE",
              media_url: "https://scontent.cdninstagram.com/v/fixture-2a.jpg",
              thumbnail_url: null,
              permalink: null,
            },
            {
              id: "17920000000000003",
              media_type: "IMAGE",
              media_url: "https://scontent.cdninstagram.com/v/fixture-2b.jpg",
              thumbnail_url: null,
              permalink: null,
            },
          ],
        },
      ],
      pagination: { has_next: true, cursor: "QVFIUmZ..." },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  instagramMediaDetail(overrides?: { id?: string; media_type?: string }) {
    return {
      data: this.instagramMedia(overrides),
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  instagramMediaContainer(overrides?: { id?: string; media_type?: "IMAGE" | "CAROUSEL" }) {
    return {
      data: {
        container_id: overrides?.id ?? "17889455560051444",
        media_type: overrides?.media_type ?? "IMAGE",
      },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  instagramMediaPublished(overrides?: { mediaId?: string; creationId?: string }) {
    return {
      data: {
        media_id: overrides?.mediaId ?? "17920000000000000",
        creation_id: overrides?.creationId ?? "17889455560051444",
      },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  // ----- Instagram conversations (live Meta passthrough — no Atribu mirror) -----
  instagramConversation(overrides?: { id?: string; username?: string; updated_time?: string }) {
    return {
      id: overrides?.id ?? "aWdfZAG06MTpJR01lc3NhZ2VUaHJlYWQ6MQ",
      // Last-activity stamp — Meta exposes no conversation-creation time.
      updated_time: overrides?.updated_time ?? "2026-08-01T12:00:00+0000",
      participants: [
        { id: "9001", username: overrides?.username ?? "jane.doe", name: null },
        { id: "17841400000000001", username: "concesionario", name: null },
      ],
    };
  },

  instagramConversationList() {
    return {
      data: [
        this.instagramConversation(),
        this.instagramConversation({
          id: "aWdfZAG06MTpJR01lc3NhZ2VUaHJlYWQ6Mg",
          username: "carlos.p",
          updated_time: "2026-07-30T09:15:00+0000",
        }),
      ],
      pagination: { has_next: true, cursor: "QVFIUmNvbnZv..." },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },

  /**
   * A thread as Meta actually returns one across the 20-message boundary: the
   * recent message carries its body, the older one comes back as id +
   * created_time with every content field withheld. Consumers should be able to
   * exercise that truncation without a live account.
   */
  instagramConversationMessageList() {
    return {
      data: [
        {
          id: "aWdfZAG1pZA1",
          created_time: "2026-08-01T12:00:00+0000",
          message: "¿Sigue disponible el Corolla?",
          from: { id: "9001", username: "jane.doe", name: null, email: null },
          to: [{ id: "17841400000000001", username: "concesionario", name: null, email: null }],
          attachments: null,
          shares: null,
          reactions: null,
          is_unsupported: null,
        },
        {
          // Past the 20 most recent — Meta withholds the body.
          id: "aWdfZAG1pZA21",
          created_time: "2025-02-11T08:00:00+0000",
          message: null,
          from: null,
          to: null,
          attachments: null,
          shares: null,
          reactions: null,
          is_unsupported: null,
        },
      ],
      pagination: { has_next: false },
      meta: { profile_id: SAMPLE_PROFILE_ID, connection_id: SAMPLE_CONNECTION_ID },
    };
  },
};

/** Combined export so consumers can `import { fixtures } from "@atribu/node/test"`. */
export const fixtures = {
  ids: sampleIds,
  events: eventFixtures,
  responses: responseFixtures,
};

export type FixtureWebhookEvent = AtribuWebhookEvent;
