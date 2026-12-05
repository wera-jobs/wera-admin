import { useState, type FormEvent } from 'react';
import qrcode from 'qrcode-generator';
import { KeyRound, LoaderCircle, LogOut } from 'lucide-react';
import { useLogout } from '../api/auth';
import { errorOrNull } from '../api/client';
import { useMfaCode, useMfaSetup } from '../api/mfa';
import { Field } from '../components/Field';
import { Logo } from '../components/Logo';
import { INPUT_CLS } from '../lib/styles';
import { ThemeToggle } from '../lib/theme';
import { useDocumentTitle } from '../lib/useDocumentTitle';

/** The otpauth address as a QR code image (a data URL: the CSP allows those). */
function qrImage(uri: string): string {
  const qr = qrcode(0, 'M');
  qr.addData(uri);
  qr.make();
  return qr.createDataURL(5, 2);
}

/**
 * The second step of signing in to the console: a code from an
 * authenticator app. The first time, the app is set up here.
 */
export function MfaPage({ enrolled }: { enrolled: boolean }) {
  useDocumentTitle(enrolled ? 'Enter your code' : 'Set up an authenticator');
  const setup = useMfaSetup();
  const send = useMfaCode(enrolled ? 'verify' : 'enable');
  const logout = useLogout();
  const [code, setCode] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    send.mutate(code.replace(/\s/g, ''), { onError: () => setCode('') });
  };
  const error = errorOrNull(send.error) ?? errorOrNull(setup.error);
  const needsSetup = !enrolled && !setup.data;

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <ThemeToggle className="fixed top-4 right-4" />
      <div className="anim-rise w-full max-w-sm space-y-4 rounded-card border border-border bg-surface p-6">
        <div className="space-y-2">
          <Logo />
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <KeyRound className="size-3.5 text-accent" />
            {enrolled ? 'Enter the 6-digit code from your authenticator app.' : 'Admins sign in with a code from an authenticator app as well as a password.'}
          </p>
        </div>

        {needsSetup ? (
          <div className="space-y-3">
            <p className="text-xs text-muted">
              Use any authenticator app (Google Authenticator, Microsoft Authenticator, 1Password, Aegis). You scan a code once, then enter a new
              6-digit code when you sign in, about twice a day.
            </p>
            <button type="button" onClick={() => setup.mutate()} disabled={setup.isPending}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg hover:bg-accent/85 disabled:opacity-60">
              {setup.isPending && <LoaderCircle className="size-4 animate-spin" />} Set up an authenticator
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            {setup.data && (
              <div className="space-y-2">
                <p className="text-xs text-muted">Scan this with your authenticator app, or on this phone, open it directly:</p>
                <img src={qrImage(setup.data.uri)} alt="QR code for your authenticator app" className="mx-auto rounded-lg bg-white p-1" width={200} height={200} />
                <a href={setup.data.uri} className="block text-center text-xs font-medium text-accent hover:underline">Open in authenticator app</a>
                <p className="text-center text-[11px] text-muted">
                  Or type the key: <code className="font-mono break-all select-all">{setup.data.secret}</code>
                </p>
              </div>
            )}
            <Field label="Code">
              <input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus
                value={code} onChange={(e) => setCode(e.target.value)} className={`${INPUT_CLS} text-center font-mono tracking-[0.3em]`} />
            </Field>
            <button type="submit" disabled={send.isPending}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg hover:bg-accent/85 disabled:opacity-60">
              {send.isPending && <LoaderCircle className="size-4 animate-spin" />} {enrolled ? 'Continue' : 'Turn on and continue'}
            </button>
          </form>
        )}
        {error && <p role="alert" className="text-xs text-bad">{error}</p>}
        <button type="button" onClick={() => logout.mutate()} className="inline-flex items-center gap-1 text-xs text-muted hover:text-text">
          <LogOut className="size-3.5" /> Sign out
        </button>
      </div>
    </main>
  );
}
