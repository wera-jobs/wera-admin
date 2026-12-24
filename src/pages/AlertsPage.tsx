import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BellRing, CheckCircle2, LoaderCircle, Smartphone, Trash2 } from 'lucide-react';
import { useAlerts, usePush, usePushSubscribe, usePushTest, usePushUnsubscribe } from '../api/admin';
import { errorMessage } from '../api/client';
import type { AdminAlert, PushLevel } from '../api/types';
import { AlertLevelIcon } from '../components/AlertLevelIcon';
import { BUTTON, BUTTON_PRIMARY, Card, PageHeader } from '../components/Page';
import { ErrorState, SkeletonRows } from '../components/States';
import { summarizeAlerts } from '../lib/alerts';
import { absTime, relTime } from '../lib/format';
import { currentSubscription, deviceName, pushSupported, subscribeDevice } from '../lib/pwa';
import { toast } from '../lib/toast';

const LEVELS: { level: PushLevel; label: string; hint: string }[] = [
  { level: 'urgent', label: 'Urgent', hint: 'Site down, API failing, spend at the cap, pipeline failed twice, no backup for 36 hours. Wakes the phone.' },
  { level: 'normal', label: 'Needs a look', hint: 'Spend at 80%, live test failures, late runs, email problems, new problem reports.' },
  { level: 'summary', label: 'Daily summary', hint: 'Sign-ups, active users, new jobs and spend, at 8:00. Silent.' },
];

const ALL_LEVELS: PushLevel[] = LEVELS.map((l) => l.level);

function AlertRow({ a }: { a: AdminAlert }) {
  const body = (
    <>
      <AlertLevelIcon level={a.level} />
      <span className="min-w-0 flex-1">
        <span className="block">{a.title}</span>
        {a.detail && <span className="block text-xs text-muted">{a.detail}</span>}
        <span className="block text-[11px] text-faint" title={absTime(a.opened_at)}>
          {a.resolved_at ? `${relTime(a.opened_at)}, cleared ${relTime(a.resolved_at)}` : `since ${relTime(a.opened_at)}`}
        </span>
      </span>
    </>
  );
  return (
    <li>
      {a.link ? (
        <Link to={a.link} className="flex items-start gap-2 py-2 text-sm text-text hover:text-accent">
          {body} <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-faint" />
        </Link>
      ) : (
        <div className="flex items-start gap-2 py-2 text-sm text-text">{body}</div>
      )}
    </li>
  );
}

/** This device: get alerts on it, and which ones. */
function ThisDevice({ vapidKey, subscriptions }: { vapidKey: string; subscriptions: { endpoint: string; levels: PushLevel[] }[] }) {
  const subscribe = usePushSubscribe();
  // The boxes show what this device has saved until one is changed here (#122).
  const [picked, setPicked] = useState<PushLevel[] | null>(null);
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void currentSubscription().then((s) => setEndpoint(s?.endpoint ?? null));
  }, []);

  // Removed from the list below: this device gets nothing, whatever the browser still holds.
  const saved = subscriptions.find((s) => s.endpoint === endpoint);
  const levels = picked ?? saved?.levels ?? ALL_LEVELS;

  if (!pushSupported()) {
    return (
      <p className="text-xs text-muted">
        This browser cannot get alerts at this address. Phone alerts need the console over https: the admin address, or the Wera Admin app.
        Until then, alerts go to the ntfy topic if one is set up.
      </p>
    );
  }
  if (!vapidKey) return <p className="text-xs text-muted">The server has no Web Push keys yet (VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY).</p>;

  const save = async () => {
    setBusy(true);
    try {
      const subscription = await subscribeDevice(vapidKey);
      await subscribe.mutateAsync({ subscription, levels, device: deviceName() });
      setEndpoint(subscription.endpoint ?? null);
      setPicked(null);
      toast.success('This device gets alerts now.');
    } catch (err) {
      toast.error(err instanceof Error ? errorMessage(err, err.message) : 'Could not turn on alerts');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-3">
      <fieldset className="space-y-2">
        <legend className="mb-1 text-xs font-medium text-text">Send this device</legend>
        {LEVELS.map((l) => (
          <label key={l.level} className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1 accent-[var(--color-accent)]" checked={levels.includes(l.level)}
              onChange={(e) => setPicked(e.target.checked ? [...levels, l.level] : levels.filter((x) => x !== l.level))} />
            <span>
              <span className="block text-text">{l.label}</span>
              <span className="block text-xs text-muted">{l.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <button onClick={() => void save()} disabled={busy || levels.length === 0} className={BUTTON_PRIMARY}>
        {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : <BellRing className="size-3.5" />}
        {saved ? 'Save for this device' : 'Get alerts on this device'}
      </button>
    </div>
  );
}

function PhoneAlerts() {
  const push = usePush();
  const unsubscribe = usePushUnsubscribe();
  const test = usePushTest();
  if (push.isLoading) return <SkeletonRows rows={3} />;
  if (!push.data) return <ErrorState message={errorMessage(push.error)} onRetry={() => void push.refetch()} />;
  const channels = push.data.channels ?? [];
  const sendTest = () =>
    test.mutate(undefined, {
      onSuccess: (r) => toast.success(`Test sent to ${r.sent} ${r.sent === 1 ? 'place' : 'places'}.`),
      onError: (e) => toast.error(errorMessage(e)),
    });
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        Ways out from the server: {channels.length === 0 ? 'none set up yet' : channels.map((c) => (c === 'webpush' ? 'Web Push to devices below' : 'the ntfy topic')).join(' and ')}.
        Alerts carry counts and links, never a user's details.
      </p>
      <ThisDevice vapidKey={push.data.vapid_public_key} subscriptions={push.data.subscriptions} />
      {push.data.subscriptions.length > 0 && (
        <div>
          <h3 className="mb-1 text-xs font-medium text-text">Your devices</h3>
          <ul className="divide-y divide-border">
            {push.data.subscriptions.map((s) => (
              <li key={s.id} className="flex items-center gap-2 py-2 text-sm">
                <Smartphone className="size-4 text-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{s.device || 'A device'}</span>
                  <span className="block text-[11px] text-faint">{s.levels.join(', ')}</span>
                </span>
                <button onClick={() => unsubscribe.mutate(s.endpoint, { onError: (e) => toast.error(errorMessage(e, 'Could not remove the device')) })} aria-label={`Stop alerts on ${s.device || 'this device'}`}
                  className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-bad">
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button onClick={sendTest} disabled={test.isPending || channels.length === 0} className={BUTTON}>
        {test.isPending && <LoaderCircle className="size-3.5 animate-spin" />} Send a test alert
      </button>
    </div>
  );
}

/** What the server's checks found, and where alerts go. */
export default function AlertsPage() {
  const q = useAlerts();
  return (
    <div className="space-y-5">
      <PageHeader title="Alerts" hint="The server checks the service every 5 minutes. A problem stays here until it clears; new ones go to your phone." />
      <div className="grid gap-3 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-3">
          <Card title="Open now">
            {q.isLoading ? <SkeletonRows rows={3} /> : !q.data ? <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} /> : q.data.open.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-good"><CheckCircle2 className="size-4" /> Nothing right now.</p>
            ) : (
              <ul className="divide-y divide-border">{summarizeAlerts(q.data.open).map((a) => <AlertRow key={a.key} a={a} />)}</ul>
            )}
          </Card>
          {q.data && q.data.recent.length > 0 && (
            <Card title="Cleared this week">
              <ul className="divide-y divide-border">{summarizeAlerts(q.data.recent).map((a) => <AlertRow key={`${a.key}-${a.id}`} a={a} />)}</ul>
            </Card>
          )}
        </div>
        <Card title="Phone alerts"><PhoneAlerts /></Card>
      </div>
    </div>
  );
}
