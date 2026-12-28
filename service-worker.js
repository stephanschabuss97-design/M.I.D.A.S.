'use strict';
/* PWA service worker (Phase 2): shell cache + offline fallback. */

const CACHE_VERSION = 'v40';
const SHELL_CACHE = `midas-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `midas-runtime-${CACHE_VERSION}`;
const INCIDENT_VIBRATE_PATTERN = [300, 150, 300, 150, 600];
const INCIDENT_ACTIONS = [
  {
    action: 'open-incident',
    title: 'Jetzt oeffnen'
  }
];

const toUrl = (path) => new URL(path, self.registration.scope).toString();
const CORE_ASSETS = [
  toUrl('./'),
  toUrl('index.html'),
  toUrl('offline.html'),
  toUrl('app/app.css?v=39'),
  toUrl('app/styles/auth.css?v=39'),
  toUrl('assets/img/Medical_events.svg'),
  toUrl('app/styles/medical-events.css?v=37'),
  toUrl('app/modules/medical-events/index.js?v=38'),
  toUrl('app/supabase/api/medical-events.js?v=40'),
  toUrl('app/styles/doctor.css?v=38'),
  toUrl('app/styles/hub.css?v=11'),
  toUrl('app/modules/vitals-stack/activity/v2/session-shell.css?v=30'),
  toUrl('app/modules/vitals-stack/activity/v2/session-history-shell.css?v=30'),
  toUrl('app/modules/vitals-stack/activity/v2/activity-coaching-export-shell.css?v=24'),
  toUrl('app/modules/vitals-stack/activity/v2/activity-product-controller.css?v=32'),
  toUrl('assets/img/Activity_v2.png'),
  toUrl('assets/img/Personal_data_v3.png'),
  toUrl('app/core/boot-flow.js'),
  toUrl('app/core/config.js'),
  toUrl('app/core/diag.js'),
  toUrl('app/core/feedback.js'),
  toUrl('app/core/pwa.js'),
  toUrl('app/core/utils.js'),
  toUrl('app/core/capture-globals.js'),
  toUrl('assets/js/ui.js'),
  toUrl('assets/js/ui-layout.js'),
  toUrl('assets/js/ui-errors.js'),
  toUrl('assets/js/format.js'),
  toUrl('assets/js/data-local.js?v=40'),
  toUrl('assets/js/ui-tabs.js'),
  toUrl('app/modules/vitals-stack/activity/v2/semantics.js?v=24'),
  toUrl('app/modules/vitals-stack/activity/v2/semantics-v2.js?v=24'),
  toUrl('app/modules/vitals-stack/activity/v2/session-draft.js?v=30'),
  toUrl('app/modules/vitals-stack/activity/v2/session-template.js?v=32'),
  toUrl('app/modules/vitals-stack/activity/v2/session-template-cache.js?v=32'),
  toUrl('app/modules/vitals-stack/activity/v2/session-recovery.js?v=32'),
  toUrl('app/modules/vitals-stack/activity/v2/session-commit.js?v=30'),
  toUrl('app/modules/vitals-stack/activity/v2/session-canonicalization.js?v=24'),
  toUrl('app/modules/vitals-stack/activity/v2/activity-coaching-export.js?v=30'),
  toUrl('app/modules/vitals-stack/activity/v2/data-access.js?v=36'),
  toUrl('app/modules/vitals-stack/activity/v2/session-shell.js?v=31'),
  toUrl('app/modules/vitals-stack/activity/v2/session-correction.js?v=30'),
  toUrl('app/modules/vitals-stack/activity/v2/session-history.js?v=36'),
  toUrl('app/modules/vitals-stack/activity/v2/session-history-shell.js?v=36'),
  toUrl('app/modules/vitals-stack/activity/v2/activity-coaching-export-controller.js?v=30'),
  toUrl('app/modules/vitals-stack/activity/v2/activity-coaching-export-shell.js?v=30'),
  toUrl('app/modules/vitals-stack/activity/v2/activity-product-controller.js?v=36'),
  toUrl('app/supabase/index.js?v=40'),
  toUrl('app/supabase/core/state.js?v=37'),
  toUrl('app/supabase/core/public-key.js?v=34'),
  toUrl('app/core/android-webview-auth-bridge.js?v=37'),
  toUrl('app/supabase/core/client.js?v=37'),
  toUrl('app/supabase/core/http.js?v=37'),
  toUrl('app/supabase/auth/index.js?v=40'),
  toUrl('app/supabase/auth/core.js?v=37'),
  toUrl('app/supabase/auth/ui.js?v=37'),
  toUrl('app/supabase/auth/guard.js?v=40'),
  toUrl('app/supabase/realtime/index.js?v=37'),
  toUrl('app/supabase/api/intake.js?v=37'),
  toUrl('app/supabase/api/vitals.js?v=37'),
  toUrl('app/supabase/api/notes.js?v=37'),
  toUrl('app/supabase/api/select.js?v=37'),
  toUrl('app/supabase/api/push.js?v=37'),
  toUrl('app/supabase/api/system-comments.js?v=38'),
  toUrl('app/supabase/api/trendpilot.js?v=37'),
  toUrl('app/supabase/api/reports.js?v=38'),
  toUrl('app/modules/vitals-stack/activity/v2/activity-consumer.js'),
  toUrl('app/modules/vitals-stack/activity/v2/activity-consumer-data-access.js'),
  toUrl('app/modules/doctor-stack/doctor/activity-consumer-view.js?v=36'),
  toUrl('app/modules/doctor-stack/doctor/health-export-v3.js'),
  toUrl('app/modules/doctor-stack/reports/index.js?v=38'),
  toUrl('app/modules/vitals-stack/vitals/bp.js?v=36'),
  toUrl('app/modules/vitals-stack/vitals/body.js?v=36'),
  toUrl('app/modules/vitals-stack/vitals/lab.js?v=36'),
  toUrl('app/modules/doctor-stack/doctor/corrections.js?v=36'),
  toUrl('app/modules/doctor-stack/doctor/index.js?v=38'),
  toUrl('assets/js/boot-auth.js?v=40'),
  toUrl('app/modules/doctor-stack/charts/index.js?v=35'),
  toUrl('assets/js/main.js?v=36'),
  toUrl('app/modules/profile/index.js?v=36'),
  toUrl('app/modules/incidents/index.js?v=36'),
  toUrl('app/modules/vitals-stack/protein/index.js?v=36'),
  toUrl('app/modules/hub/index.js?v=37'),
  toUrl('app/modules/intake-stack/intake/index.js?v=37'),
  toUrl('public/manifest.json'),
  toUrl('public/img/icons/icon-192.png'),
  toUrl('public/img/icons/icon-512.png'),
  toUrl('public/img/icons/icon-192-maskable.png'),
  toUrl('public/img/icons/icon-512-maskable.png'),
  toUrl('public/img/screenshots/screen-narrow.png'),
  toUrl('public/img/screenshots/screen-wide.png')
];

const isSameOrigin = (url) => url.origin === self.location.origin;
const isStaticAsset = (request) => {
  if (request.destination) {
    return ['style', 'script', 'image', 'font'].includes(request.destination);
  }
  return /\.(css|js|png|jpe?g|webp|svg|avif|ico|json|woff2?)$/i.test(new URL(request.url).pathname);
};
const getNavigateFallbackResponse = async (request) => {
  const shell = await caches.open(SHELL_CACHE);
  const direct = await shell.match(request);
  if (direct) return direct;
  const shellIndex = await shell.match(toUrl('index.html'));
  if (shellIndex) return shellIndex;
  const shellRoot = await shell.match(toUrl('./'));
  if (shellRoot) return shellRoot;
  return shell.match(toUrl('offline.html'));
};
const getCurrentAssetResponse = async (request) => {
  const shell = await caches.open(SHELL_CACHE);
  const shellResponse = await shell.match(request);
  if (shellResponse) return shellResponse;
  const runtime = await caches.open(RUNTIME_CACHE);
  return runtime.match(request);
};
const isLegacyIncidentType = (type) => (
  type === 'medication_morning'
    || type === 'medication_noon'
    || type === 'medication_evening'
    || type === 'medication_night'
    || type === 'medication_daily_open'
    || type === 'bp_evening'
);
const resolveNotificationSeverity = ({ tag = '', data = {} } = {}) => {
  const explicitSeverity = String(data?.severity || '').trim().toLowerCase();
  if (explicitSeverity === 'reminder' || explicitSeverity === 'incident') {
    return explicitSeverity;
  }
  const normalizedTag = String(tag || '');
  const type = String(data?.type || '');
  if (normalizedTag.startsWith('midas-reminder-')) return 'reminder';
  if (normalizedTag.startsWith('midas-incident-')) return 'incident';
  if (isLegacyIncidentType(type)) return 'incident';
  return '';
};
const buildNotificationOptions = (payload = {}, fallback = {}) => {
  const data = payload.data || fallback.data || {};
  const tag = payload.tag || fallback.tag;
  const severity = resolveNotificationSeverity({ tag, data });
  const isIncident = severity === 'incident';
  const options = {
    body: payload.body || fallback.body,
    tag,
    data,
    renotify: payload.renotify == null ? false : !!payload.renotify,
    icon: payload.icon || 'public/img/icons/icon-192.png',
    badge: payload.badge || 'public/img/icons/icon-192.png'
  };
  if (payload.silent != null) {
    options.silent = !!payload.silent;
  } else if (isIncident) {
    options.silent = false;
  }
  if (Array.isArray(payload.vibrate)) {
    options.vibrate = payload.vibrate;
  } else if (isIncident) {
    options.vibrate = INCIDENT_VIBRATE_PATTERN;
  }
  if (payload.requireInteraction != null) {
    options.requireInteraction = !!payload.requireInteraction;
  } else if (isIncident) {
    options.requireInteraction = true;
  }
  if (Array.isArray(payload.actions) && payload.actions.length) {
    options.actions = payload.actions;
  } else if (isIncident) {
    options.actions = INCIDENT_ACTIONS;
  }
  return options;
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(CORE_ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => ![SHELL_CACHE, RUNTIME_CACHE].includes(key))
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (!isSameOrigin(url)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            event.waitUntil(
              caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy))
                .catch(() => undefined)
            );
          }
          return response;
        })
        .catch(() => getNavigateFallbackResponse(request))
    );
    return;
  }

  if (isStaticAsset(request)) {
    event.respondWith(
      getCurrentAssetResponse(request).catch(() => undefined).then((cached) => {
        const networkFetch = fetch(request).then(async (response) => {
          if (response && response.status === 200) {
            try {
              const copy = response.clone();
              const cache = await caches.open(RUNTIME_CACHE);
              await cache.put(request, copy);
            } catch (_) {
              // Cache persistence is optional; retain the successful network response.
            }
          }
          return response;
        }).catch((error) => {
          if (cached) return cached;
          throw error;
        });
        event.waitUntil(networkFetch.then(() => undefined, () => undefined));
        return cached || networkFetch;
      })
    );
  }
});

self.addEventListener('push', (event) => {
  const fallback = {
    title: 'MIDAS Hinweis',
    body: 'Es liegt ein Incident vor.',
    tag: 'midas-incident',
    data: {}
  };
  let payload = {};
  try {
    payload = event?.data?.json?.() || {};
  } catch (_) {
    payload = {};
  }
  const title = payload.title || fallback.title;
  const options = buildNotificationOptions(payload, fallback);
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification?.close?.();
  if (event.action && event.action !== 'open-incident') {
    return;
  }
  const data = event.notification?.data || {};
  const params = new URLSearchParams();
  if (data.type) params.set('incident', data.type);
  if (data.dayIso) params.set('day', data.dayIso);
  const targetUrl = params.toString()
    ? new URL(`./?${params.toString()}`, self.registration.scope).toString()
    : new URL('./', self.registration.scope).toString();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
