import { useEffect, useState, useSyncExternalStore } from 'react';

// The installable console (wera-admin#86). Service workers only run on
// https or localhost, so on the LAN address none of this does anything
// and the console works as before.

type Listener = () => void;
const listeners = new Set<Listener>();
let waiting: ServiceWorker | null = null;
const notify = () => listeners.forEach((l) => l());

/** Registers public/sw.js and watches for a new version waiting to take over. */
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  // On the very first visit the worker takes over a page nothing was cached for: no reload, or what is typed is lost (#125).
  let controlled = navigator.serviceWorker.controller !== null;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        const watch = (w: ServiceWorker | null) => {
          if (!w) return;
          w.addEventListener('statechange', () => {
            // "installed" with a controller: an update, not the first install.
            if (w.state === 'installed' && navigator.serviceWorker.controller) {
              waiting = w;
              notify();
            }
          });
        };
        if (reg.waiting && navigator.serviceWorker.controller) {
          waiting = reg.waiting;
          notify();
        }
        reg.addEventListener('updatefound', () => watch(reg.installing));
        // A console left open checks for a new version every hour.
        setInterval(() => void reg.update().catch(() => undefined), 60 * 60_000);
      })
      .catch(() => undefined);
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      const first = !controlled;
      controlled = true;
      if (first || reloaded) return;
      reloaded = true;
      window.location.reload();
    });
  });
}

/** Whether a new version is ready; the admin decides when to reload. */
export function useUpdateReady(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => waiting !== null,
  );
}

/** Lets the waiting version take over; the page reloads when it has. */
export function applyUpdate() {
  if (waiting) waiting.postMessage('skip-waiting');
  else window.location.reload();
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** The browser's install offer, when it makes one; null otherwise. */
export function useInstallPrompt(): (() => void) | null {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setEvent(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);
  if (!event) return null;
  return () => {
    void event.prompt();
    void event.userChoice.finally(() => setEvent(null));
  };
}

/** Whether this browser can take Web Push here (needs https and a service worker). */
export function pushSupported(): boolean {
  return window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (base64url.length % 4)) % 4);
  const raw = atob((base64url + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** This device's current push subscription, if any. */
export async function currentSubscription(): Promise<PushSubscription | null> {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return (await reg?.pushManager.getSubscription()) ?? null;
}

/** Asks for permission and subscribes this device with the server's key. */
export async function subscribeDevice(vapidKey: string): Promise<PushSubscriptionJSON> {
  if (!pushSupported()) throw new Error('This browser cannot get alerts here. Open the console over https (the admin address), not the LAN address.');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Notifications are blocked for this site. Allow them in the browser settings, then try again.');
  const reg = await navigator.serviceWorker.ready;
  const existing = await reg.pushManager.getSubscription();
  const sub = existing ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(vapidKey) }));
  return sub.toJSON();
}

/** A short name for this device, for the list of devices. */
export function deviceName(): string {
  const ua = navigator.userAgent;
  const android = /Android [\d.]+; ([^;)]+)/.exec(ua);
  if (android) return android[1].trim().slice(0, 60);
  if (/iPhone|iPad/.test(ua)) return 'iPhone or iPad';
  if (/Mac OS X/.test(ua)) return 'Mac';
  if (/Windows/.test(ua)) return 'Windows PC';
  if (/Linux/.test(ua)) return 'Linux PC';
  return 'This device';
}
