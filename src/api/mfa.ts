import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from './client';
import type { MfaStatus } from './types';

/**
 * Whether this session has entered an authenticator code. A server from
 * before admin codes (404) needs none.
 */
export function useMfa(enabled: boolean) {
  return useQuery({
    queryKey: ['mfa'],
    enabled,
    retry: false,
    staleTime: 60_000,
    queryFn: async () => {
      try {
        return await api<MfaStatus>('/api/admin/mfa');
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) return { required: false, enrolled: false, verified: true };
        throw err;
      }
    },
  });
}

/** Starts setting up an authenticator: the secret and its otpauth:// address. */
export function useMfaSetup() {
  return useMutation({ mutationFn: () => api<{ secret: string; uri: string }>('/api/admin/mfa/setup', { method: 'POST' }) });
}

/** Sends a code: "enable" confirms a new authenticator, "verify" signs the session in. */
export function useMfaCode(step: 'enable' | 'verify') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => api<{ verified: boolean }>(`/api/admin/mfa/${step}`, { method: 'POST', body: JSON.stringify({ code }) }),
    onSuccess: async () => {
      qc.setQueryData<MfaStatus>(['mfa'], (s) => ({ required: s?.required ?? true, enrolled: true, verified: true }));
      // Pages that failed for want of a code load now.
      await qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'me' && q.queryKey[0] !== 'mfa' });
    },
  });
}
