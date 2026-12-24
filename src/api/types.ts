/** The signed-in account (GET /api/auth/me). */
export interface Me {
  id: number;
  email: string;
  name: string;
  is_admin: boolean;
  created_at: string;
}

/** GET /api/admin/overview */
export interface Overview {
  users: number;
  users_with_profile: number;
  signups_7d: number;
  active_7d: number;
  admins: number;
  companies_enabled: number;
  companies_failing: number;
  jobs_open: number;
  jobs_new_24h: number;
  jobs_added_open: number;
  pending_scores: number;
  month_spend_usd: number;
  email_queued: number;
  email_failed_7d: number;
  content_hidden: number;
  /** Problems people reported from the extension that are not resolved yet. */
  reports_open?: number;
  last_run_at: string | null;
  last_run_status: RunStatus | null;
}

export interface OverviewResponse {
  overview: Overview;
  monthly_cap_usd: number;
  email_enabled: boolean;
  run_trigger: boolean;
  /** Open alerts from the server's checks (older servers send none). */
  alerts?: AdminAlert[];
}

/** One account as admins see it. */
export interface AdminUser {
  id: number;
  email: string;
  name: string;
  is_admin: boolean;
  created_at: string;
  last_login_at: string | null;
  /** The later of the last sign-in and the extension's last request. */
  last_active_at: string | null;
  email_verified: boolean;
  monthly_budget_usd: number;
  month_spend_usd: number;
  has_profile: boolean;
  matches: number;
  scored: number;
  tracked: number;
  applied: number;
  sessions: number;
  extensions: number;
  jobs_added: number;
}

export interface UserChange {
  name?: string;
  is_admin?: boolean;
  monthly_budget_usd?: number;
}

/** 'ok' | 'partial' | 'failed', or null while the run is in flight. */
/** 'running' while a run is in flight (older APIs sent null). */
export type RunStatus = 'running' | 'ok' | 'partial' | 'failed' | null;

export interface Run {
  id: number;
  started_at: string;
  finished_at: string | null;
  status: RunStatus;
  companies_ok: number;
  companies_failed: number;
  jobs_seen: number;
  jobs_new: number;
  jobs_excluded: number;
  jobs_scored: number;
  prompt_tokens: number;
  cached_tokens: number;
  completion_tokens: number;
  cost_usd: number;
  error: string | null;
}

export interface DayCount {
  day: string;
  count: number;
}

export interface UsageDay {
  day: string;
  prompt_tokens: number;
  cached_tokens: number;
  completion_tokens: number;
  cost_usd: number;
}

export interface UsageTotals {
  analyses: number;
  prompt_tokens: number;
  cached_tokens: number;
  completion_tokens: number;
  cost_usd: number;
  cached_percent: number;
}

export interface UserSpend {
  id: number;
  email: string;
  name: string;
  monthly_budget_usd: number;
  month_spend_usd: number;
}

export interface Usage {
  per_day: UsageDay[];
  totals: UsageTotals;
  users: UserSpend[];
}

export interface Company {
  id: number;
  name: string;
  ats: string;
  token: string;
  industry: string;
  enabled: boolean;
  last_fetch_at: string | null;
  last_fetch_ok: boolean | null;
  last_fetch_error: string | null;
  jobs_open: number;
  jobs_scored: number;
}

/** A company users added jobs from whose job board Wera has not found. */
export interface WantedCompany {
  id: number;
  name: string;
  url: string;
  title: string;
  wanted_at: string;
  jobs: number;
  checked_at?: string | null;
}

export type ContentKind = 'post' | 'comment';
export type ContentStatus = 'published' | 'rejected';

/** A community post or comment, whatever the moderation decided. */
export interface ContentItem {
  kind: ContentKind;
  id: number;
  post_id: number;
  title: string;
  body: string;
  status: ContentStatus;
  moderation: { allowed?: boolean; categories?: string[]; reason?: string } | null;
  author_id: number;
  author: string;
  created_at: string;
}

/** A "Report a problem" from the extension. `details` comes only with one report. */
export interface ProblemReport {
  id: number;
  user_id: number;
  user_email: string;
  user_name: string;
  created_at: string;
  source: string;
  note: string;
  page: string;
  version: string;
  details_size: number;
  details?: string;
  resolved_at: string | null;
}

export interface AuditEntry {
  id: number;
  actor_id: number | null;
  actor: string;
  action: string;
  target: string;
  detail: Record<string, unknown>;
  created_at: string;
}

export interface OutboxEmail {
  id: number;
  to: string;
  tag: string;
  subject: string;
  status: 'queued' | 'sending' | 'sent' | 'failed';
  attempts: number;
  last_error: string | null;
  created_at: string;
  sent_at: string | null;
}

export interface EmailOverview {
  config: { enabled: boolean; provider?: string; from?: string; public_url?: string };
  templates: string[];
  outbox: OutboxEmail[];
}

/** GET /api/admin/traffic: site visits (cookieless, see the server's docs/analytics.md) and API requests. */
export interface TrafficDay {
  day: string;
  visitors: number;
  pageviews: number;
  sessions: number;
  bounces: number;
  signups: number;
  avg_visit_seconds: number;
}

export interface TrafficRow {
  label: string;
  visitors: number;
  pageviews?: number;
  sessions?: number;
  bounce_rate?: number;
  avg_engaged_seconds?: number;
}

export interface RequestDay {
  day: string;
  requests: number;
  errors_4xx: number;
  errors_5xx: number;
  avg_ms: number;
}

export interface RouteRow {
  route: string;
  method: string;
  requests: number;
  errors_5xx: number;
  avg_ms: number;
}

export interface Traffic {
  days: number;
  time_zone: string;
  totals: {
    visitors: number;
    pageviews: number;
    sessions: number;
    bounce_rate: number;
    avg_visit_seconds: number;
    views_per_visit: number;
    signups: number;
    live_visitors: number;
  };
  per_day: TrafficDay[];
  pages: TrafficRow[] | null;
  landing: TrafficRow[] | null;
  referrers: TrafficRow[] | null;
  campaigns: TrafficRow[] | null;
  devices: TrafficRow[] | null;
  browsers: TrafficRow[] | null;
  systems: TrafficRow[] | null;
  countries: TrafficRow[] | null;
  requests: RequestDay[] | null;
  top_routes: RouteRow[] | null;
}

/** GET /api/admin/mfa: the session's authenticator state. */
export interface MfaStatus {
  required: boolean;
  enrolled: boolean;
  verified: boolean;
}

export type AlertLevel = 'urgent' | 'normal' | 'info';

/** An admin alert (open, or closed within the week). */
export interface AdminAlert {
  id: number;
  key: string;
  level: AlertLevel;
  title: string;
  detail: string;
  link: string;
  opened_at: string;
  seen_at: string;
  resolved_at: string | null;
}

export type PushLevel = 'urgent' | 'normal' | 'summary';

export interface PushSubscriptionInfo {
  id: number;
  endpoint: string;
  levels: PushLevel[];
  device: string;
}

/** GET /api/admin/push. */
export interface PushInfo {
  vapid_public_key: string;
  channels: string[] | null;
  subscriptions: PushSubscriptionInfo[];
}
