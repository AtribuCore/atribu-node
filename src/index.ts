export { AtribuClient } from "./client";
export type { AtribuClientConfig, CredentialKind } from "./config";
// #656 — the credential-less client. Exposes `public.*` and nothing else, so a
// credentialed call on one is a compile error rather than a 401.
export { AtribuPublicClient, type PublicClientConfig } from "./public-client";
export {
  PublicNamespace,
  PublicReportsResource,
  PublicReportUnsubscribeResource,
  type PublicReportUnsubscribeResponse,
  type PublicSharedReportResponse,
  type PublicSharedReportViewResponse,
} from "./resources/public";
export { SDK_VERSION } from "./version";
export { detectRuntime, runtimeTag, type Runtime } from "./runtime";

export {
  AtribuError,
  AtribuApiError,
  AtribuConfigError,
  AtribuTransportError,
  AtribuOauthError,
  AtribuWebhookError,
  type ApiErrorCode,
  type ApiErrorBody,
  type SwapConsentRequirement,
  type OauthErrorCode,
  type WebhookErrorCode,
} from "./errors";

export type { RetryHint } from "./retry";

export {
  RetryingHttpClient,
  isRetryableError,
  type RetryOptions,
  type BackoffStrategy,
} from "./retry-wrapper";

export type {
  MessageSendInput,
  MessageSendResponse,
  MessageContent,
  SendOptions,
  MessageTypingInput,
  MessageTypingResponse,
  MessageMarkReadInput,
  TypingOptions,
} from "./resources/messages";

export type {
  EmailSearchInput,
  EmailSearchResult,
  EmailThread,
  EmailThreadMessage,
  EmailDraftInput,
  EmailDraftResult,
  EmailModifyLabelsInput,
  EmailModifyLabelsResult,
  EmailLabelsResult,
  EmailLabel,
  EmailMutationOptions,
  EmailReadOptions,
} from "./resources/email";

export type {
  CalendarIntentionScope,
  CalendarIntentionMutation,
  CalendarIntentionEvent,
  CalendarIntentionResult,
  CalendarReadinessResult,
  CalendarEventDateTimeInput,
  CalendarAttendeeInput,
  CalendarSendUpdates,
  CalendarEventTransparency,
  CalendarEventRemindersInput,
  CalendarCreateEventInput,
  CalendarUpdateEventInput,
  CalendarEventDateTime,
  CalendarEvent,
  CalendarEventDeleted,
  CalendarMutationOptions,
  CalendarDeleteOptions,
  CalendarEventColorId,
  CalendarEventVisibility,
  CalendarEventExtraInput,
  CalendarEventAttendee,
  CalendarEventActor,
  CalendarListEventsInput,
  CalendarEventsPage,
  CalendarEventRef,
  CalendarQuickAddInput,
  CalendarAddAttendeesInput,
  CalendarEventWithAdded,
  CalendarRespondInput,
  CalendarMoveEventInput,
  CalendarListInstancesInput,
  CalendarInstancesPage,
  CalendarUpdateFollowingInput,
  CalendarUpdateFollowingResult,
  CalendarFreeBusyInput,
  CalendarFreeBusyResult,
  CalendarListEntry,
  CalendarListAllInput,
  CalendarListPage,
  CalendarColor,
  CalendarColors,
  CalendarMe,
  CalendarSummary,
  CalendarCreateInput,
  AclRule,
  ShareCalendarInput,
  CalendarListOptions,
  CalendarRevokeShareOptions,
} from "./resources/calendar";

export type {
  ExternalCalendarAccessRole,
  ExternalCalendar,
  ExternalEventDateTime,
  ExternalEventStatus,
  ExternalEventTransparency,
  ExternalCalendarEvent,
  ExternalEventsListInput,
  ExternalEventsPage,
  ExternalCalendarReadOptions,
} from "./resources/calendar-read";

export type {
  CommentReplyInput,
  CommentPrivateReplyInput,
  CommentReplyResponse,
  CommentReplyOptions,
} from "./resources/comments";

export type {
  WebhookSubscription,
  WebhookSubscriptionWithSecret,
  WebhookSubscriptionCreateInput,
  WebhookSubscriptionUpdateInput,
  WebhookSubscriptionRotateOptions,
  WebhookSubscriptionRotateResult,
  WebhookSubscriptionTestResult,
  MutationOptions,
} from "./resources/webhook-subscriptions";

export type {
  WebhookDeliveryReplayResult,
  ReplayOptions,
} from "./resources/webhook-deliveries";

export type {
  OutcomesRecordedPage,
  OutcomesRecordedOptions,
} from "./resources/outcomes-recorded";

export type {
  AdAccountBilling,
  AdAccountBillingCharge,
  Connection,
  ConnectionChannel,
  ConnectionKind,
  ConnectionPixel,
  ConnectionSync,
  RevokeResult,
  PendingConnectionResponse,
  FinalizePendingConnectionInput,
  FinalizePendingConnectionResponse,
} from "./resources/connections";

// #489 slice B — the Shopify console surface (manual-mode webhooks + the app
// pixel). Same indexing rule as every type above it.
export type {
  ShopifyManualConnection,
  ShopifyWebPixelActivation,
} from "./resources/shopify";

// #1045 — the hand-off object. Indexed out of the generated `paths`, like
// every type above it.
export type { Handoff, HandoffKind, HandoffStatus } from "./resources/handoffs";

// #1051 — DPA/BAA signing. Same indexing rule as every type above it.
export type {
  LegalHandoff,
  LegalAcceptance,
  LegalAcceptInput,
  LegalDocument,
} from "./resources/legal";

// #2438 — onboarding plans. Same indexing rule as every type above it.
export type {
  OnboardingPlan,
  OnboardingPlanList,
  OnboardingPlanProposeInput,
  OnboardingPlanUpdateInput,
  OnboardingBatch,
  OnboardingBatchList,
  OnboardingBatchProposeInput,
} from "./resources/onboarding";

// The analytics-area resources (#590). Every type here is indexed out of the
// generated OpenAPI `paths` — none is hand-written, so they cannot drift.
export type { ReadExtras, WriteExtras } from "./resources/common";

export type {
  OverviewOptions,
  OverviewResponse,
  CampaignsOptions,
  CampaignsResponse,
  CampaignConversionsOptions,
  CampaignConversionsResponse,
  CampaignStatusResponse,
  CampaignStatusChangeInput,
  CampaignStatusChangeResponse,
  CampaignBudgetInput,
  CampaignBudgetResponse,
  CampaignsPlatformComparisonOptions,
  CampaignsPlatformComparisonResponse,
  BreakdownOptions,
  BreakdownResponse,
  DrillOptions,
  DrillResponse,
  DrillPeopleOptions,
  DrillPeopleResponse,
  FunnelsOptions,
  FunnelsResponse,
  OutcomeFunnelOptions,
  OutcomeFunnelResponse,
  NewVsReturningOptions,
  NewVsReturningResponse,
  LtvOptions,
  LtvResponse,
  CustomersOptions,
  CustomersResponse,
  VisitorsOptions,
  VisitorsResponse,
} from "./resources/analytics";

export type {
  AttributionModelsOptions,
  AttributionModelsResponse,
  AttributionExploreOptions,
  AttributionExploreResponse,
  DeclaredSourceOptions,
  DeclaredSourceResponse,
  MessagingAttributionOptions,
  MessagingAttributionResponse,
  MessagingKpiOptions,
  MessagingKpiResponse,
  AdPeopleOptions,
  AdPeopleResponse,
  VoidedBookingsOptions,
  VoidedBookingsResponse,
  MessagingConversionChainOptions,
  MessagingConversionChainResponse,
} from "./resources/attribution";

// #646 — the click-to-message board.
export type { DmAdsBoardOptions, DmAdsBoardResponse } from "./resources/dm-ads";

export type {
  OrganicPostsOptions,
  OrganicPostsResponse,
  OrganicPostOptions,
  OrganicPostResponse,
  OrganicPostIntelligenceOptions,
  OrganicPostIntelligenceResponse,
  OrganicStoryOptions,
  OrganicStoryResponse,
} from "./resources/organic";

export type { AdCreativeAnalysisResponse } from "./resources/ads";
// GoHighLevel bookings per ad by current state, and the bookings behind a row.
export type {
  AdsBookingsOptions,
  AdsBookingsResponse,
  AdsBookingsListOptions,
  AdsBookingsListResponse,
} from "./resources/ads";
// #489 — the AI console operations' response types, so a Client Component can
// `import type` the published DTO instead of hand-mirroring an internal route's
// body (which is how `ad-inline-analysis.tsx` and `ai-analysis-sheet.tsx` each
// carried their own copy of the analysis shape).
export type {
  AdAnalysisInput,
  AdAnalysisResponse,
  AdCreativeReviewResponse,
  AdVideoSourceResponse,
  CreativeVariantsInput,
  CreativeVariantsPublishInput,
  CreativeVariantsPublishResponse,
  CreativeVariantsResponse,
} from "./resources/ads";

export type {
  ProfileContextResponse,
  ProfileFreshnessResponse,
  WorkspaceProfilesOptions,
  WorkspaceProfilesResponse,
  // #488 — the settings/onboarding batch.
  ProfileUpdateInput,
  OutcomeDefinitionRow,
  OutcomeDefinitionUpdateInput,
  OutcomeDefinitionsReplaceInput,
  OutcomeDefinitionsReplaceResult,
  ProfileAuditEventType,
  DarkMessagingSpend,
  // #488 (PR-2) — the session-authenticated "add a profile to my workspace" branch.
  CreateProfileInput,
  CreatedProfile,
  // #1060 — the attribution WINDOW settings.
  AttributionSettings,
  AttributionSettingsUpdateInput,
  AttributionSettingsUpdateResult,
  AttributionWindowRecommendation,
  // #3043 — the Source of Record per Outcome type.
  SourceOfRecordSettings,
  SourceOfRecordUpdateInput,
  SourceOfRecordUpdateResult,
  // #2054 — «Qué vendes con anuncios».
  RevenueScope,
  RevenueScopeUpdateInput,
  RevenueScopeUpdateResult,
  // #3052 — CRM pipelines paired with the app's lines.
  CrmLines,
  CrmLinesUpdateInput,
  // #2453 — commission as cash.
  CommissionSettings,
  CommissionSettingsUpdateInput,
  GhlDepositFieldOptions,
  GhlDepositFieldEnsure,
  // #489 (#1233) — "Analyze history".
  CreativeAnalysisBackfillInput,
  CreativeAnalysisBackfillPlan,
} from "./resources/profile";

// #487 / #617 — the workspace-scoped surface. Session bearers only.
export type {
  WorkspacesResponse,
  WorkspaceTopPerformersOptions,
  WorkspaceTopPerformersResponse,
  WorkspaceCreativePatternsOptions,
  WorkspaceCreativePatternsResponse,
  WorkspaceProfilesListResponse,
  WorkspaceDatasetBlockRateResponse,
  WorkspaceOutcomeFunnelOptions,
  WorkspaceOutcomeFunnelResponse,
  WorkspaceAuditOptions,
  WorkspaceAuditResponse,
  // #488 (PR-2) — the workspace subscription read.
  WorkspaceSubscription,
  WorkspaceUsage,
  // #1052 — the plan-checkout hand-off.
  CheckoutSessionInput,
  CheckoutHandoff,
  // #489 slice B — the Customer Portal and the Shopify plan picker.
  BillingPortalSession,
  ShopifyPlanSelectionInput,
  ShopifyPlanSelection,
  // #2258 — the in-app plan change.
  PlanChangePreviewInput,
  PlanChangePreview,
  PlanChangeInput,
  PlanChangeResult,
  // #488 — the workspace MCP privacy panel.
  McpSettings,
  McpSettingsUpdateInput,
  McpWritebackAudit,
  // #1176 — DELETE /api/v1/workspaces/{id}: archive, terminal, owner only.
  ArchivedWorkspace,
  // #1764 — the Top Performers export bundle.
  WorkspaceTopPerformersExportBody,
  WorkspaceTopPerformersExportPromptResponse,
  // #2980 — an agency's Executives and their Portfolios.
  WorkspaceExecutivesListResponse,
  WorkspaceExecutive,
  WorkspaceExecutiveUpsertBody,
  WorkspaceExecutiveUpsertResponse,
  WorkspaceExecutiveRemoveResponse,
  // #2981 — «Mi cartera».
  WorkspacePortfolioOptions,
  WorkspacePortfolioResponse,
} from "./resources/workspaces";
export type { BinaryResponse } from "./http";
// #648 — the user-scoped surface. Session bearers only, and the only scope form
// that names no tenant (`userScoped: true`).
export type {
  MeResponse,
  MeUpdateBody,
  MeUpdateResponse,
  MeSessionsResponse,
} from "./resources/me";

export type {
  QualityUtmOptions,
  QualityUtmResponse,
  QualityUtmRefreshInput,
  QualityUtmRefreshOptions,
  QualityUtmRefreshResponse,
  QualityUtmAnomaliesOptions,
  QualityUtmAnomaliesResponse,
  QualityAttributionOptions,
  QualityAttributionResponse,
  QualityInstrumentationHealthOptions,
  QualityInstrumentationHealthResponse,
  QualityAdIdsOptions,
  QualityAdIdsResponse,
  QualityItpOptions,
  QualityItpResponse,
  QualityAdUrlTagsResponse,
  QualityAdUrlTagsApplyInput,
  QualityAdUrlTagsApplyResponse,
  QualityAdUrlTagsUndoInput,
  QualityAdUrlTagsUndoResponse,
} from "./resources/quality";

// #643 — customer identity: the merge review queue + the repair scan.
export type {
  MergeProposalsOptions,
  MergeProposalsResponse,
  MergeProposalScanResponse,
  MergeProposalPreviewResponse,
  MergeProposalDecisionInput,
  MergeProposalDecisionResponse,
  IdentityRepairScanOptions,
  IdentityRepairScanResponse,
  IdentityRepairInput,
  IdentityRepairResponse,
  MergeHistoryOptions,
  MergeHistoryResponse,
  CustomerImportInput,
  CustomerImportResponse,
  CustomerImportRow,
  LinkTokenMintInput,
  CustomerErasureInput,
  CustomerErasureReceiptResponse,
  LinkTokenMintResponse,
} from "./resources/identity";

export type {
  GoalDefinitionsOptions,
  GoalDefinitionsResponse,
  GoalDefinitionSuggestionsOptions,
  GoalDefinitionSuggestionsResponse,
  GoalDefinitionPreviewBody,
  GoalDefinitionPreviewResponse,
  GoalDefinitionDiffBody,
  GoalDefinitionDiffResponse,
  GoalDefinitionWindowOptions,
} from "./resources/goals";

// #647 — channel classification rules. Reads only; the writes stay on the
// internal surface for now (see services/api/src/routes/classification.ts).
export type {
  ChannelRulesResponse,
  ChannelRuleSuggestionsOptions,
  ChannelRuleSuggestionsResponse,
  ChannelRuleMatchCountBody,
  ChannelRuleMatchCountResponse,
  ChannelRuleDiffBody,
  ChannelRuleDiffResponse,
  ChannelRuleWindowOptions,
} from "./resources/channel-rules";

// #391 — the commerce surface.
export type {
  CommerceOrder,
  CommerceOrderStatus,
  CommerceOrdersOptions,
  CommerceOrdersResponse,
  CommerceProduct,
  CommerceProductsOptions,
  CommerceProductsResponse,
  CommerceStockState,
  CommerceVariant,
  // #2105 — the live Shopify passthrough.
  CommerceLiveOrder,
  CommerceLiveOrderLine,
  CommerceLiveOrdersOptions,
  CommerceLiveOrdersResponse,
  CommerceLiveProduct,
  CommerceLiveProductsOptions,
  CommerceLiveProductsResponse,
  CommerceLiveVariant,
} from "./resources/commerce";

export type {
  FilterValuesOptions,
  FilterValuesResponse,
} from "./resources/filters";

export type {
  Appointment,
  AppointmentsListOptions,
  AppointmentsListResponse,
} from "./resources/appointments";

export type {
  RecommendationsOptions,
  RecommendationsResponse,
  RecommendationApplyInput,
  RecommendationApplyResponse,
  RecommendationDismissInput,
  RecommendationDismissResponse,
  RecommendationDiagnoseResponse,
} from "./resources/recommendations";

export type {
  AdBuilderImageInput,
  AdBuilderImageResponse,
  AdBuilderVideoInput,
  AdBuilderVideoResponse,
  AdBuilderCampaignInput,
  AdBuilderCampaignResponse,
  AdBuilderAdSetInput,
  AdBuilderAdSetResponse,
  AdBuilderCreativeInput,
  AdBuilderCreativeResponse,
  AdBuilderAdInput,
  AdBuilderAdResponse,
  AdBuilderObjectResponse,
  AdBuilderObjectLevel,
  AdBuilderRollbackResponse,
  AdAccountLimitsResponse,
  AdAccountPixelsResponse,
  AdAccountPixelCreateInput,
  AdAccountPixelCreateResponse,
} from "./resources/ad-builder";
export { AdBuilderResource } from "./resources/ad-builder";

export type {
  ExportDestinationsResponse,
  ExportLedgerOptions,
  ExportRulesOptions,
  ExportLedgerResponse,
  ExportTriggerInput,
  ExportTriggerResponse,
  ExportBatchResponse,
  // #489 (second slice) — the export REVIEW surface.
  ExportReviewOptions,
  ExportReviewResponse,
  ExportReviewWarningsResponse,
  ExportRetryInput,
  ExportRetryResponse,
} from "./resources/exports";

export type {
  TrackingKeysResponse,
  IssueTrackingKeyInput,
  IssueTrackingKeyResponse,
  TrackingSnippetOptions,
  TrackingSnippetResponse,
  GtmInstallerOptions,
  GtmInstallerResponse,
  ShopifyPixelInstallerOptions,
  ShopifyPixelInstallerResponse,
  // #489 — the tracking CONSOLE surface.
  TrackingSettingsResponse,
  TrackingSettingsUpdateInput,
  TrackingSettingsUpdateResponse,
  TrackingOriginResponse,
  TrackingEventsOptions,
  TrackingEventsResponse,
  TrackingReplayStatusResponse,
  TrackingVerificationResponse,
  StartTrackingVerificationResponse,
  RevokeTrackingKeyResponse,
  TrackingOpsOptions,
  TrackingOpsResponse,
  TrackingQualityOptions,
  TrackingQualityResponse,
  // #489 (second slice) — first-party tracking domains.
  TrackingDomainsResponse,
  CreateTrackingDomainInput,
  CreateTrackingDomainResponse,
  VerifyTrackingDomainResponse,
  DeleteTrackingDomainResponse,
  // SPEC 2026-10-24 — Namecheap tracking-domain automation.
  TrackingDnsDetectResponse,
  TrackingDnsAccountsResponse,
  CreateTrackingDnsAccountInput,
  CreateTrackingDnsAccountResponse,
  DeleteTrackingDnsAccountResponse,
  ApplyNamecheapInput,
  ApplyNamecheapResponse,
  StartTrackingNamecheapMcpInput,
  StartTrackingNamecheapMcpResponse,
  CompleteTrackingNamecheapMcpInput,
  CompleteTrackingNamecheapMcpResponse,
} from "./resources/tracking";

export type {
  ConversionSyncActionsResponse,
  ConversionSyncAuditOptions,
  ConversionSyncAuditResponse,
  ConversionSyncDefinitionResponse,
  ConversionSyncLegalResponse,
  ConversionSyncAudiencesResponse,
  ConversionSyncAudienceSeedPreviewResponse,
  ConversionSyncFeedOptions,
  ConversionSyncFeedResponse,
  ConversionSyncSetupLinkResponse,
  ConversionSyncTransparencyResponse,
  ConversionSyncGhlRecoveredLeadsResponse,
  ConversionSyncDataSourcesResponse,
  ConversionSyncDataSourceEnsureResponse,
  ConversionSyncDataSourceOptionsResponse,
  ConversionSyncDataSourceOption,
  ConversionSyncCreateDatasetInput,
  ConversionSyncCreatedDatasetResponse,
} from "./resources/conversion-sync";

export type {
  ReportListOptions,
  ReportListResponse,
  ReportScheduleChangesOptions,
  ReportScheduleChangesResponse,
  ReportTemplatesResponse,
  ReportSchedulesResponse,
  ReportScheduleInput,
  ReportScheduleResponse,
  ReportScheduleUpdateInput,
  ReportScheduleUpdateResponse,
  ReportScheduleDeleteResponse,
  ReportDeliveriesOptions,
  ReportDeliveriesResponse,
  ReportGenerateOptions,
  ReportGenerateResponse,
  ReportResponse,
  ReportSendInput,
  ReportSendResponse,
  // #489 — the report-commentary AI assist.
  CommentaryAssistInput,
  CommentaryAssistResponse,
} from "./resources/reports";

export { EventsResource } from "./resources/events";
export { PaymentsResource } from "./resources/payments";
export type {
  WebpayCommit,
  WebpayIngestInput,
  WebpayIngestResult,
  WebpayIngestAccepted,
  WebpayIngestIgnored,
  // #1654/#1656 payments program (D7/D8) — merchant payment actions. Left
  // unexported by #1656 (API-only slice); the console needs these to talk to
  // `client.payments` at all, so the UI slice (#1654 D8) adds them here.
  PaymentsListOptions,
  PaymentsListResponse,
  // #2061 — «Cómo llega la plata».
  PaymentsLinkageOptions,
  PaymentsLinkageResponse,
  PaymentSetPayerInput,
  PaymentSetInstallmentInput,
  PaymentRecordRefundInput,
  PaymentResponse,
  PaymentWriteOptions,
} from "./resources/payments";
export { PaymentsImportResource, PaymentsImportsResource } from "./resources/payments-import";
export type {
  PaymentsImportParseResult,
  PaymentsImportCommitResult,
  PaymentsImportCommitInput,
  PaymentsImportTemplate,
  PaymentsImportListItem,
  PaymentsImportUndoResult,
  PaymentsImportProvider,
} from "./resources/payments-import";
export type {
  TrackEventInput,
  PurchaseInput,
  TrackEventResponse,
  EventTrackOptions,
  RetractEventInput,
  RetractEventResponse,
  EventRetractionRemoved,
  EventRetractionUpdated,
} from "./resources/events";

export type {
  WhatsAppTemplate,
  WhatsAppTemplateCreateInput,
  WhatsAppTemplateCreateResult,
  WhatsAppTemplateSyncResult,
  WhatsAppTemplateAnalytics,
  WhatsAppFlow,
  WhatsAppFlowDetail,
  WhatsAppFlowCreateInput,
  WhatsAppFlowCreateResult,
  WhatsAppFlowUpdateInput,
  WhatsAppFlowAsset,
  WhatsAppFlowJson,
  WhatsAppFlowJsonUploadResult,
  WhatsAppBroadcast,
  WhatsAppBroadcastDetail,
  WhatsAppBroadcastCreateInput,
  WhatsAppConversationMessage,
  WhatsAppConversationMessagesPage,
  WhatsAppSendMessageOptions,
  WhatsAppSendInteractiveInput,
  WhatsAppSendDeclaredSourcePromptInput,
  WhatsAppDeclaredSourcePrompt,
  WhatsAppDeclaredSourcePromptAccount,
  WhatsAppDeclaredSourcePromptSpec,
  SetDeclaredSourcePromptInput,
  RecordDeclaredSourceAnswerInput,
  DeclaredSourceAnswerRecord,
  RecordAdReferralInput,
  AdReferralRecord,
  PreviewAdReferralsInput,
  AdReferralImpactPreview,
  WhatsAppSendTemplateOptions,
  WhatsAppMediaUpload,
  UploadMediaOptions,
  WhatsAppMediaResolved,
  GetMediaOptions,
  WhatsAppAddNumberInput,
  WhatsAppAddNumberResult,
  WhatsAppRequestCodeInput,
  WhatsAppVerifyCodeInput,
  WhatsAppRegisterInput,
  WhatsAppSubscribeInput,
  WhatsAppSubscribedApp,
  WhatsAppFundingInfo,
  WhatsAppChannelHealth,
  WhatsAppHealthIssue,
  HealthGetOptions,
  WhatsAppAdWelcome,
  WhatsAppAdWelcomeMessage,
  AdWelcomeMessageOptions,
  WhatsAppCtwaAd,
  WhatsAppCtwaAdGreetingStatus,
  WhatsAppCtwaAdPage,
  ListCtwaAdsOptions,
} from "./resources/whatsapp";

export type {
  InstagramTrigger,
  InstagramTriggerCreateInput,
  InstagramTriggerUpdateInput,
  InstagramContact,
  GetContactOptions,
  InstagramMedia,
  InstagramMediaChild,
  InstagramMediaPage,
  InstagramMediaContainerInput,
  InstagramMediaContainer,
  InstagramMediaPublishInput,
  InstagramMediaPublishResult,
  InstagramMediaListOptions,
  InstagramMediaReadOptions,
  InstagramMediaWriteOptions,
  InstagramConversation,
  InstagramConversationParticipant,
  InstagramConversationMessage,
  InstagramConversationPage,
  InstagramConversationMessagePage,
  InstagramMessageParty,
  InstagramMessageAttachment,
  InstagramConversationListOptions,
  InstagramConversationMessagesOptions,
  // #489 — the console surface: `client.instagram.{accounts,competitorSources,
  // shortLinks,bioMedia,insights}`. `Ig*`-prefixed rather than `Instagram*`
  // so the two generations of this namespace stay tellable apart at a glance;
  // see `./resources/instagram/index.ts` for what separates them.
  IgAccount,
  IgAccountCommentTrigger,
  IgAccountCommentTriggerCreateInput,
  IgAccountCommentTriggerUpdateInput,
  IgAccountMediaOptions,
  IgAccountMediaPage,
  IgBioMediaVisibility,
  IgComment,
  IgCommentDeleteResult,
  IgCommentHiddenResult,
  IgCommentReplyResult,
  IgCompetitorMedia,
  IgCompetitorRefreshResult,
  IgCompetitorSource,
  IgCompetitorSourceCreateInput,
  IgCompetitorSourceUpdateInput,
  IgCtmHealth,
  IgCtmInventory,
  IgFollowProxyInput,
  IgFollowProxyLink,
  IgFollowerAttribution,
  IgIdentityReviewDecision,
  IgIdentityReviews,
  IgMediaCommentsOptions,
  IgMediaCommentsPage,
  IgShortLink,
  IgShortLinkCreateInput,
  IgShortLinkCreated,
  IgShortLinkList,
  IgSyncResult,
  IgWindowOptions,
} from "./resources/instagram";

// TikTok Business Messaging conversation reads: `client.tiktok.conversations`.
export type {
  TikTokConversation,
  TikTokConversationMessage,
  TikTokParticipant,
  TikTokReplyWindow,
  TikTokConversationPage,
  TikTokConversationListOptions,
  TikTokConversationMessagesResult,
} from "./resources/tiktok";

// #649 — the unified inbox: `client.conversations`. Distinct from
// `InstagramConversation*` / `WhatsAppConversation*` above — those are
// Vitrina's own messaging surfaces (keyed by connection/IGSID); this is
// Atribu's own inbox record of those conversations, channel-agnostic.
export type {
  ConversationsListResponse,
  ConversationsListOptions,
  ConversationMessagesResponse,
  ConversationMessagesOptions,
  ConversationOrganicMatchesResponse,
  ConversationOrganicMatchesOptions,
  ConversationLabelsResponse,
  ConversationReviewProposalsResponse,
  ConversationDetectedContactsResponse,
  PendingReviewsCountResponse,
  UnlinkedInstagramPaymentsResponse,
  UnlinkedInstagramPaymentsOptions,
  InstagramConversationSearchResponse,
  InstagramConversationSearchOptions,
  SendMessageBody,
  SendMessageResponse,
  SaveDraftBody,
  SaveDraftResponse,
  ApplyLabelsBody,
  ApplyLabelsResponse,
  LinkCustomerBody,
  LinkCustomerResponse,
  UnlinkCustomerResponse,
  DecideReviewProposalBody,
  DecideReviewProposalResponse,
  ResolveConversationUserResponse,
} from "./resources/conversations";
