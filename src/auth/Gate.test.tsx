import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { me, overview, stubApi } from '../test/fixtures';
import { jsonResponse, renderAdmin, jsonBody } from '../test/render';

describe('Gate', () => {
  it('signs an admin in and opens the overview', async () => {
    let signedIn = false;
    let sent: Record<string, string> = {};
    stubApi({
      'GET /api/auth/me': () => (signedIn ? { user: me } : jsonResponse(401, { error: 'not signed in' })),
      'POST /api/auth/login': (init) => {
        sent = jsonBody(init);
        signedIn = true;
        return { user: me };
      },
    });
    renderAdmin();
    await userEvent.type(await screen.findByLabelText('Email'), 'jesse@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'correct horse');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Nothing right now.')).toBeInTheDocument();
    expect(sent).toEqual({ email: 'jesse@example.com', password: 'correct horse' });
  });

  it('shows the server error for a wrong password', async () => {
    stubApi({
      'GET /api/auth/me': () => jsonResponse(401, { error: 'not signed in' }),
      'POST /api/auth/login': () => jsonResponse(401, { error: 'wrong email or password' }),
    });
    renderAdmin();
    await userEvent.type(await screen.findByLabelText('Email'), 'jesse@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'nope nope nope');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('wrong email or password');
  });

  it('turns away an account that is not an admin', async () => {
    let out = false;
    stubApi({
      'GET /api/auth/me': () => (out ? jsonResponse(401, {}) : { user: { ...me, is_admin: false } }),
      'POST /api/auth/logout': () => ((out = true), undefined),
    });
    renderAdmin();
    expect(await screen.findByText('This account is not an admin')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('stays open through a failed check, and asks again when it could not start', async () => {
    let up = true;
    stubApi({
      'GET /api/auth/me': () => (up ? { user: me } : jsonResponse(502, { error: 'bad gateway' })),
      'GET /api/admin/users': () => (up ? { users: [] } : jsonResponse(502, { error: 'bad gateway' })),
    });
    const { client } = renderAdmin('/users');
    const heading = await screen.findByRole('heading', { name: 'Users' });
    up = false;
    await act(async () => {
      await client.invalidateQueries();
      await new Promise((done) => setTimeout(done, 50));
    });
    expect(client.getQueryState(['me'])?.status).toBe('error');
    expect(heading).toBeInTheDocument();
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  });

  it('comes back by itself when the API was down from the start', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      let up = false;
      stubApi({ 'GET /api/auth/me': () => (up ? { user: me } : jsonResponse(502, { error: 'bad gateway' })) });
      renderAdmin('/users');
      expect(await screen.findByText(/Retrying by itself/)).toBeInTheDocument();
      up = true;
      await act(async () => {
        await vi.advanceTimersByTimeAsync(11_000);
      });
      expect(await screen.findByRole('heading', { name: 'Users' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('returns to sign-in when the session ends mid-use', async () => {
    let expired = false;
    stubApi({
      'GET /api/admin/users': () => (expired ? jsonResponse(401, { error: 'session expired' }) : { users: [] }),
    });
    const { client } = renderAdmin('/users');
    expect(await screen.findByRole('heading', { name: 'Users' })).toBeInTheDocument();
    expired = true;
    await client.invalidateQueries({ queryKey: ['users'] });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument());
  });
});

describe('Gate authenticator step', () => {
  it('sets up an authenticator for an admin without one, then opens the console', async () => {
    let status = { required: true, enrolled: false, verified: false };
    let sentCode = '';
    stubApi({
      'GET /api/admin/mfa': () => status,
      'GET /api/admin/overview': () => (status.verified ? overview() : jsonResponse(403, { error: 'Set up an authenticator app', mfa: 'enroll' })),
      'POST /api/admin/mfa/setup': () => ({ secret: 'JBSWY3DPEHPK3PXP', uri: 'otpauth://totp/Wera%20Admin:jesse@example.com?secret=JBSWY3DPEHPK3PXP' }),
      'POST /api/admin/mfa/enable': (init) => {
        sentCode = String(jsonBody(init).code);
        status = { required: true, enrolled: true, verified: true };
        return { verified: true };
      },
    });
    renderAdmin();
    await userEvent.click(await screen.findByRole('button', { name: 'Set up an authenticator' }));
    expect(await screen.findByAltText('QR code for your authenticator app')).toBeInTheDocument();
    expect(screen.getByText('JBSWY3DPEHPK3PXP')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Code'), '123 456');
    await userEvent.click(screen.getByRole('button', { name: 'Turn on and continue' }));
    expect(await screen.findByText('Nothing right now.')).toBeInTheDocument();
    expect(sentCode).toBe('123456');
  });

  it('asks for a code again, and shows a wrong one', async () => {
    let verified = false;
    stubApi({
      'GET /api/admin/mfa': () => ({ required: true, enrolled: true, verified }),
      'POST /api/admin/mfa/verify': (init) => {
        if (jsonBody(init).code !== '654321') return jsonResponse(400, { error: 'that code is not right; codes change every 30 seconds' });
        verified = true;
        return { verified: true };
      },
    });
    renderAdmin();
    await userEvent.type(await screen.findByLabelText('Code'), '000000');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('that code is not right');
    await userEvent.type(screen.getByLabelText('Code'), '654321');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByText('Nothing right now.')).toBeInTheDocument();
  });

  it('needs no code from a server without admin codes', async () => {
    stubApi({ 'GET /api/admin/mfa': () => jsonResponse(404, { error: 'not found' }) });
    renderAdmin();
    expect(await screen.findByText('Nothing right now.')).toBeInTheDocument();
  });
});
