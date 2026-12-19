import type { paths } from "../../__generated__/api";
import type { HttpClientLike } from "../../http";

type GetResponse =
  paths["/api/v1/whatsapp/calling"]["get"]["responses"][200]["content"]["application/json"];
type PostResponse =
  paths["/api/v1/whatsapp/calling"]["post"]["responses"][200]["content"]["application/json"];
type SipCredentialsResponse =
  paths["/api/v1/whatsapp/calling/sip-credentials"]["get"]["responses"][200]["content"]["application/json"];
type CallActionRequest =
  NonNullable<paths["/api/v1/whatsapp/calling/calls"]["post"]["requestBody"]>["content"]["application/json"];
type CallActionResponse =
  paths["/api/v1/whatsapp/calling/calls"]["post"]["responses"][200]["content"]["application/json"];
type PermissionsResponse =
  paths["/api/v1/whatsapp/calling/permissions"]["get"]["responses"][200]["content"]["application/json"];

/**
 * One call action, without the two ids every call carries (`connection_id`,
 * `phone_number_id` are positional on {@link WhatsAppCallingResource.callAction}).
 */
export type WhatsAppCallActionInput = Omit<
  CallActionRequest,
  "connection_id" | "phone_number_id"
>;
export type WhatsAppCallActionResult = CallActionResponse["data"];
/** Meta's call-permission state for one customer, verbatim. */
export type WhatsAppCallPermissions = PermissionsResponse["data"];

/**
 * A number's SIP digest credentials.
 *
 * `username` is the digest username Meta authenticates with — the business
 * number as DIGITS ONLY, with NO leading `+`.
 *
 * Meta's guide calls it "the (normalized) business phone number", which reads
 * as E.164, but a captured live call shows Meta authenticating as
 * `username="16065177691"` while its own request URI carries
 * `sip:+16065177691@...` — two spellings in one exchange, and only the bare
 * digits are the credential. It is also NOT the `phone_number_id` and not the
 * punctuated `display_phone_number`. A trunk configured with any other spelling
 * gets a 401 on every call, which presents as ringing that never answers.
 */
export type WhatsAppSipCredentials = SipCredentialsResponse["data"];

/**
 * Meta's `calling` object, passed through verbatim in both directions. Left
 * open on purpose: Atribu holds no opinion about its contents, and a type that
 * enumerated Meta's fields would reject a field Meta shipped this morning.
 */
export type WhatsAppCallingSettings = GetResponse["data"]["calling"];

export interface CallingOptions {
  signal?: AbortSignal;
}

export interface CallActionOptions extends CallingOptions {
  /**
   * For `connect`: optional but recommended. A stable key for this ONE
   * intended call (e.g. your own call record id), the same on every retry.
   * Within 24 h a repeat replays the first answer and its `call_id` instead of
   * ringing the customer again. A `send_outcome_unknown` answer is replayed the
   * same way, so to try again deliberately after one, use a NEW key. Without it
   * the SDK sends a fresh key per attempt, which protects nothing. Ignored by
   * the API on the other actions.
   */
  idempotencyKey?: string;
}

/**
 * Per-number WhatsApp calling settings.
 *
 * `connection_id` is required on both calls and is not redundant with
 * `phone_number_id`: it is the token resolver's key, and a phone-number id
 * alone resolves nothing. The number is cross-validated against the
 * connection's WABA before anything is proxied.
 *
 * WHAT YOU GET BACK IS WHAT META HOLDS, not what you sent. `update()` proxies
 * your settings, then re-reads and returns the re-read — Meta normalizes input
 * and fills defaults, so echoing the request would report settings that were
 * never applied.
 *
 * SIP credentials are never returned or stored. The read never requests
 * `include_sip_credentials`, and Atribu's drift snapshot is an allowlist
 * projection of the reachable settings, so a credential cannot reach storage
 * even if Meta widens the payload.
 */
export class WhatsAppCallingResource {
  constructor(private readonly http: HttpClientLike) {}

  /** Read a number's current calling settings, live from Meta. */
  async get(
    connectionId: string,
    phoneNumberId: string,
    opts: CallingOptions = {},
  ): Promise<WhatsAppCallingSettings> {
    const q = new URLSearchParams({
      connection_id: connectionId,
      phone_number_id: phoneNumberId,
    });
    const res = await this.http.request<GetResponse>({
      method: "GET",
      path: `/api/v1/whatsapp/calling?${q.toString()}`,
      signal: opts.signal,
    });
    return res.data.calling;
  }

  /**
   * Enable or update calling on one number. Idempotent — re-sending the same
   * settings is a no-op at Meta, which is why this is retried on transient
   * upstream failures where the OTP steps never are.
   */
  async update(
    connectionId: string,
    phoneNumberId: string,
    settings: WhatsAppCallingSettings,
    opts: CallingOptions = {},
  ): Promise<WhatsAppCallingSettings> {
    const res = await this.http.request<PostResponse>({
      method: "POST",
      path: "/api/v1/whatsapp/calling",
      body: {
        connection_id: connectionId,
        phone_number_id: phoneNumberId,
        settings,
      },
      signal: opts.signal,
    });
    return res.data.calling;
  }

  /**
   * Read the number's Meta-generated SIP digest credentials.
   *
   * THE ONLY CALL IN THIS SDK THAT RETURNS A SECRET. Meta publishes no static
   * SIP egress IP ranges and does not support mTLS, so digest auth is the
   * practical control on who may INVITE your trunk: your SIP server answers
   * Meta's INVITE with a 407 and Meta re-sends carrying the challenge response.
   * Configuring that needs this password.
   *
   * Treat the result as a secret in transit: hand it straight to the SIP
   * provider and do not persist or log it. Atribu stores none of it — `get()`
   * above never even asks Meta for it, and the drift snapshot is an allowlist
   * projection that structurally cannot hold a credential.
   *
   * Throws 404 when the number has no SIP credential — calling disabled, or no
   * `sip` configuration. That is deliberately not an empty success: a caller
   * that treats "no credential" as "no password needed" builds a trunk with no
   * inbound authentication at all.
   */
  async sipCredentials(
    connectionId: string,
    phoneNumberId: string,
    opts: CallingOptions = {},
  ): Promise<WhatsAppSipCredentials> {
    const q = new URLSearchParams({
      connection_id: connectionId,
      phone_number_id: phoneNumberId,
    });
    const res = await this.http.request<SipCredentialsResponse>({
      method: "GET",
      path: `/api/v1/whatsapp/calling/sip-credentials?${q.toString()}`,
      signal: opts.signal,
    });
    return res.data;
  }

  /**
   * Place, answer, reject or end a call on a number in Graph API calling mode
   * (calling on, SIP off) — the mode in which a person talks from a browser or
   * app. Audio flows between your WebRTC peer and Meta; only the SDP passes
   * through here.
   *
   * Inbound: apply `data.session` (the offer) from the `call.status.updated`
   * event with `event: "connect"`, then `pre_accept` and `accept` with your
   * peer's SDP answer — the same answer both times — within Meta's ~30–60 s.
   * Outbound: `connect` with your offer returns the `call_id`; Meta's answer
   * arrives on the webhook.
   *
   * Never retried by the API. For `connect`, pass `opts.idempotencyKey`: a
   * retry with the same key cannot ring the customer twice. A Meta timeout,
   * 5xx or call-id-less answer on `connect` answers `send_outcome_unknown` (do
   * not retry; watch the webhook). On the other actions a 5xx or timeout stays
   * retryable: they are safe to repeat and time-critical.
   */
  async callAction(
    connectionId: string,
    phoneNumberId: string,
    input: WhatsAppCallActionInput,
    opts: CallActionOptions = {},
  ): Promise<WhatsAppCallActionResult> {
    const res = await this.http.request<CallActionResponse>({
      method: "POST",
      path: "/api/v1/whatsapp/calling/calls",
      body: {
        connection_id: connectionId,
        phone_number_id: phoneNumberId,
        ...input,
      },
      idempotencyKey: opts.idempotencyKey,
      signal: opts.signal,
    });
    return res.data;
  }

  /**
   * Whether the number may call this customer now, live from Meta. Meta sends
   * no webhook when a temporary (7-day) permission expires, so read this
   * before offering a call. Pass the customer's WhatsApp number, or
   * `{ recipient }` for a business-scoped user id.
   */
  async permissions(
    connectionId: string,
    phoneNumberId: string,
    user: { userWaId: string } | { recipient: string },
    opts: CallingOptions = {},
  ): Promise<WhatsAppCallPermissions> {
    const q = new URLSearchParams({
      connection_id: connectionId,
      phone_number_id: phoneNumberId,
    });
    if ("userWaId" in user) q.set("user_wa_id", user.userWaId);
    else q.set("recipient", user.recipient);
    const res = await this.http.request<PermissionsResponse>({
      method: "GET",
      path: `/api/v1/whatsapp/calling/permissions?${q.toString()}`,
      signal: opts.signal,
    });
    return res.data;
  }
}
