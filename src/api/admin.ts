import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, apiText } from './client';
import type {
  AdminAlert, PushInfo, PushLevel,
  AdminUser, AuditEntry, Company, ContentItem, ProblemReport, ContentKind, ContentStatus, EmailOverview, OverviewResponse, Run, Traffic, Usage, UserChange, WantedCompany,
} from './types';

// Every admin read refreshes on its own: the console is often left open.
const LIVE = { refetchInterval: 30_000 };

export function useOverview() {
  return useQuery({ queryKey: ['overview'], queryFn: () => api<OverviewResponse>('/api/admin/overview'), ...LIVE });
}

export function useUsers() {
  return useQuery({ queryKey: ['users'], queryFn: () => api<{ users: AdminUser[] }>('/api/admin/users'), ...LIVE });
}

export function useUser(id: number | null) {
  return useQuery({
    queryKey: ['users', id],
    queryFn: () => api<AdminUser>(`/api/admin/users/${id}`),
    enabled: id != null,
  });
}

/** Refreshes the user lists and the overview after a change to accounts. */
function useAccountsChanged() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: ['users'] });
    void qc.invalidateQueries({ queryKey: ['overview'] });
    void qc.invalidateQueries({ queryKey: ['audit'] });
  };
}

export function useUpdateUser(id: number) {
  const changed = useAccountsChanged();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (c: UserChange) => api<AdminUser>(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(c) }),
    onSuccess: (u) => {
      qc.setQueryData(['users', id], u);
      changed();
    },
  });
}

export function useSignOutUser(id: number) {
  const changed = useAccountsChanged();
  return useMutation({
    mutationFn: () => api<{ ended: number }>(`/api/admin/users/${id}/sign-out`, { method: 'POST' }),
    onSuccess: changed,
  });
}

export function useDeleteUser(id: number) {
  const changed = useAccountsChanged();
  return useMutation({
    mutationFn: (confirmEmail: string) =>
      api<void>(`/api/admin/users/${id}`, { method: 'DELETE', body: JSON.stringify({ confirm_email: confirmEmail }) }),
    onSuccess: changed,
  });
}

export function useRuns(limit = 30) {
  return useQuery({
    queryKey: ['runs', limit],
    queryFn: () => api<{ runs: Run[] }>(`/api/admin/runs?limit=${limit}`),
    // Poll faster while a run is in flight.
    refetchInterval: (q) => {
      const latest = q.state.data?.runs[0];
      return latest && (latest.status === 'running' || latest.status == null) ? 5_000 : 30_000;
    },
  });
}

export function useTriggerRun() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<{ status: string }>('/api/admin/runs', { method: 'POST' }),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ['runs'] });
      void qc.invalidateQueries({ queryKey: ['overview'] });
    },
  });
}

export function useUsage() {
  return useQuery({ queryKey: ['usage'], queryFn: () => api<Usage>('/api/admin/usage'), ...LIVE });
}

/** The browser's time zone, so "today" on the Traffic page is the admin's day. */
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

export function useTraffic(days: number) {
  return useQuery({
    queryKey: ['traffic', days],
    queryFn: () => api<Traffic>(`/api/admin/traffic?days=${days}&tz=${encodeURIComponent(TZ)}`),
    placeholderData: keepPreviousData,
    ...LIVE,
  });
}

/** Industry names by id (config/industries.yaml); they change only with a release. */
export function useIndustryNames() {
  const q = useQuery({
    queryKey: ['industries'],
    queryFn: () => api<{ industries: { id: string; label: string }[] }>('/api/admin/industries'),
    staleTime: Infinity,
  });
  const names = new Map((q.data?.industries ?? []).map((i) => [i.id, i.label]));
  // Until the names arrive (or on an older API), a readable form of the id.
  return (id: string) => names.get(id) ?? (id.charAt(0).toUpperCase() + id.slice(1)).replace(/_/g, ' ');
}

export function useWantedCompanies() {
  return useQuery({ queryKey: ['companies', 'wanted'], queryFn: () => api<{ companies: WantedCompany[] }>('/api/admin/companies/wanted'), ...LIVE });
}

export function useCompanies() {
  return useQuery({ queryKey: ['companies'], queryFn: () => api<{ companies: Company[] }>('/api/admin/companies'), ...LIVE });
}

export interface ContentFilter {
  kind: ContentKind | '';
  status: ContentStatus | '';
  offset: number;
}

export const CONTENT_PAGE = 30;

export function useContent(f: ContentFilter) {
  return useQuery({
    queryKey: ['content', f],
    queryFn: () => {
      const p = new URLSearchParams({ limit: String(CONTENT_PAGE), offset: String(f.offset) });
      if (f.kind) p.set('kind', f.kind);
      if (f.status) p.set('status', f.status);
      return api<{ items: ContentItem[] }>(`/api/admin/content?${p}`);
    },
    placeholderData: keepPreviousData,
  });
}

function useContentChanged() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: ['content'] });
    void qc.invalidateQueries({ queryKey: ['overview'] });
    void qc.invalidateQueries({ queryKey: ['audit'] });
  };
}

export function useSetContentStatus() {
  const changed = useContentChanged();
  return useMutation({
    mutationFn: (v: { kind: ContentKind; id: number; status: ContentStatus }) =>
      api<void>(`/api/admin/content/${v.kind}/${v.id}/status`, { method: 'PUT', body: JSON.stringify({ status: v.status }) }),
    onSuccess: changed,
  });
}

export function useDeleteContent() {
  const changed = useContentChanged();
  return useMutation({
    mutationFn: (v: { kind: ContentKind; id: number }) => api<void>(`/api/admin/content/${v.kind}/${v.id}`, { method: 'DELETE' }),
    onSuccess: changed,
  });
}

export function useEmail() {
  return useQuery({ queryKey: ['email'], queryFn: () => api<EmailOverview>('/api/admin/email'), ...LIVE });
}

/**
 * A template filled with sample data (the digest uses the admin's own
 * matches), as HTML or plain text. Kept for a few minutes, so switching
 * templates shows the cached one at once.
 */
export function emailPreviewQuery(name: string, format: 'html' | 'text') {
  return {
    queryKey: ['email-preview', name, format] as const,
    queryFn: () => apiText(`/api/admin/email/preview/${encodeURIComponent(name)}${format === 'text' ? '?format=text' : ''}`),
    staleTime: 5 * 60_000,
  };
}

export function useEmailPreview(name: string, format: 'html' | 'text', enabled = true) {
  // The last preview stays on screen until the next one is here.
  return useQuery({ ...emailPreviewQuery(name, format), enabled, placeholderData: keepPreviousData });
}

export function useSendTestEmail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (to: string) => api<{ queued_to: string }>('/api/admin/email/test', { method: 'POST', body: JSON.stringify({ to }) }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['email'] });
      void qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export const AUDIT_PAGE = 50;

/** The audit log, newest first, a page at a time. */
export function useAudit() {
  return useInfiniteQuery({
    queryKey: ['audit'],
    queryFn: ({ pageParam }) =>
      api<{ entries: AuditEntry[] }>(`/api/admin/audit?limit=${AUDIT_PAGE}${pageParam ? `&before=${pageParam}` : ''}`),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.entries.length === AUDIT_PAGE ? last.entries[last.entries.length - 1].id : undefined),
  });
}

/** The API's health and build (GET /healthz). */
export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => api<{ status: string; version: string; commit: string }>('/healthz'),
    refetchInterval: 30_000,
    retry: false,
  });
}

/** Problem reports from the extension: the open ones, or all. */
export function useReports(all: boolean) {
  return useQuery({
    queryKey: ['reports', all],
    queryFn: () => api<{ reports: ProblemReport[] }>(`/api/admin/reports?limit=100${all ? '&all=1' : ''}`),
    placeholderData: keepPreviousData,
  });
}

/** One report with its details, when it is opened. */
export function useReport(id: number, enabled: boolean) {
  return useQuery({ queryKey: ['report', id], queryFn: () => api<ProblemReport>(`/api/admin/reports/${id}`), enabled });
}

export function useResolveReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: number; resolved: boolean }) =>
      api<void>(`/api/admin/reports/${v.id}`, { method: 'PATCH', body: JSON.stringify({ resolved: v.resolved }) }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['reports'] });
      void qc.invalidateQueries({ queryKey: ['overview'] });
      void qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

/** Autofill's record in real use, by applicant system and field purpose ("" is the system's total). */
export interface QualityRow {
  system: string;
  purpose: string;
  fields: number;
  filled: number;
  changed: number;
  accuracy: number;
  coverage: number;
}

export function useAutofillQuality(days: number) {
  return useQuery({
    queryKey: ['autofill-quality', days],
    queryFn: () => api<{ days: number; rows: QualityRow[] }>(`/api/admin/autofill-quality?days=${days}`),
    placeholderData: keepPreviousData,
  });
}

/** A night of the extension's live test for one applicant system. */
export interface LiveTestResult {
  ran_on: string;
  system: string;
  postings: number;
  failed: number;
  fields: number;
  filled: number;
  required: number;
  required_filled: number;
  score: number;
}

export function useLiveTests() {
  return useQuery({
    queryKey: ['live-tests'],
    queryFn: () => api<{ days: number; results: LiveTestResult[]; drops: { system: string; latest: number; before: number }[] }>('/api/admin/live-tests?days=14'),
  });
}

// Alerts (wera-admin#82, #87).
export function useAlerts() {
  return useQuery({ queryKey: ['alerts'], queryFn: () => api<{ open: AdminAlert[]; recent: AdminAlert[] }>('/api/admin/alerts'), ...LIVE });
}

export function usePush() {
  return useQuery({ queryKey: ['push'], queryFn: () => api<PushInfo>('/api/admin/push') });
}

export function usePushSubscribe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (s: { subscription: PushSubscriptionJSON; levels: PushLevel[]; device: string }) =>
      api<void>('/api/admin/push/subscribe', { method: 'POST', body: JSON.stringify({ ...s.subscription, levels: s.levels, device: s.device }) }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['push'] }),
  });
}

export function usePushUnsubscribe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (endpoint: string) => api<void>('/api/admin/push/subscribe', { method: 'DELETE', body: JSON.stringify({ endpoint }) }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['push'] }),
  });
}

export function usePushTest() {
  return useMutation({ mutationFn: () => api<{ sent: number }>('/api/admin/push/test', { method: 'POST' }) });
}
