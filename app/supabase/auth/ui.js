'use strict';
/**
 * MODULE: supabase/auth/ui.js
 * Description: Steuert Authentifizierungs-UI (Login-Overlay, Config-Formular, Google-OAuth) und verwaltet gespeicherte REST-/Key-Konfiguration.
 * Submodules:
 *  - imports (Core-State, Client, Auth-Core)
 *  - globals (Window-Handle & Diagnostics)
 *  - config accessors (Wrapper für getConf / putConf)
 *  - restErrorMessage (Fallback für REST-Fehlermeldungen)
 *  - uiCore (Focus-Trap-Integration)
 *  - prefillSupabaseConfigForm (Initialwert-Handling für REST/Key-Felder)
 *  - setConfigStatus (UI-Statusanzeige)
 *  - toggleLoginOverlay (Overlay-Steuerung)
 *  - show/hide overlay (öffentliche Steuerfunktionen)
 *  - setUserUi (Anzeige angemeldeter Benutzer)
 *  - bindAuthButtons (Button-Bindings für Config & Google-OAuth)
 */

// SUBMODULE: imports @internal - Supabase Core-State & Auth-Helpers
import { supabaseState } from '../core/state.js?v=37';
import { ensureSupabaseClient, normalizePublicKey, resetSupabaseClient } from '../core/client.js?v=37';
import { requireSession, watchAuthState } from './core.js?v=37';

// SUBMODULE: globals @internal - globale Handles & Diagnose-Hooks
const globalWindow = typeof window !== 'undefined' ? window : undefined;
const diag =
  (globalWindow?.diag ||
    globalWindow?.AppModules?.diag ||
    globalWindow?.AppModules?.diagnostics ||
    { add() {} });

const hasAndroidNativeLoginBridge = () =>
  typeof globalWindow?.MidasAndroidAuth?.requestNativeGoogleLogin === 'function';

const syncAndroidLoginOverlayMode = () => {
  const subtitle = document.getElementById('loginSubtitle');
  const googleBtn = document.getElementById('googleLoginBtn');
  const configAdv = document.getElementById('configAdv');
  const isAndroidWebView = hasAndroidNativeLoginBridge();

  if (subtitle) {
    subtitle.textContent = isAndroidWebView
      ? 'In der Android-Huelle startet Google-Login im sicheren Browser.'
      : 'Melde dich an, um Ereignisse, Arzt-Ansicht und Diagramme zu nutzen.';
  }
  if (googleBtn) {
    googleBtn.textContent = isAndroidWebView
      ? 'Mit Google im Browser anmelden'
      : 'Mit Google anmelden';
  }
  if (configAdv) {
    configAdv.hidden = isAndroidWebView;
    if (isAndroidWebView) {
      configAdv.open = false;
    }
  }
};

// SUBMODULE: config accessors @internal - sichere Wrapper für getConf / putConf
const getConf = (...args) => {
  const fn = globalWindow?.getConf;
  if (typeof fn !== 'function') return Promise.resolve(null);
  try {
    return Promise.resolve(fn(...args));
  } catch (err) {
    return Promise.reject(err);
  }
};

const putConf = (...args) => {
  const fn = globalWindow?.putConf;
  if (typeof fn !== 'function') return Promise.resolve(null);
  try {
    return Promise.resolve(fn(...args));
  } catch (err) {
    return Promise.reject(err);
  }
};

// SUBMODULE: restErrorMessage @internal - generiert REST-Fehlermeldung oder nutzt globalen Fallback
const restErrorMessage = (...args) => {
  const fn = globalWindow?.restErrorMessage;
  if (typeof fn === 'function') {
    return fn(...args);
  }
  const [status, details] = args;
  return `REST-Fehler (${status || '?'}): ${details || ''}`.trim();
};

// SUBMODULE: uiCore @internal - Zugriff auf Fokussteuerung (Focus Trap)
const getUiCore = () => (globalWindow?.AppModules && globalWindow.AppModules.uiCore) || {};

const activateFocusTrap = (root) => {
  const trap = getUiCore().focusTrap;
  if (trap && typeof trap.activate === 'function') {
    trap.activate(root);
  }
};

const deactivateFocusTrap = () => {
  const trap = getUiCore().focusTrap;
  if (trap && typeof trap.deactivate === 'function') {
    trap.deactivate();
  }
};

// SUBMODULE: prefillSupabaseConfigForm @public - liest gespeicherte REST/Key-Werte ein und befüllt das Formular
export async function prefillSupabaseConfigForm() {
  try {
    syncAndroidLoginOverlayMode();
    setConfigStatus('', 'info');
    const restInput = document.getElementById('configRestUrl');
    const keyInput = document.getElementById('configAnonKey');
    const adv = document.getElementById('configAdv');
    const rest = await getConf('webhookUrl');
    const keyStored = await getConf('webhookKey');
    const restStored = rest && String(rest).trim() ? String(rest).trim() : '';
    const keyClean = normalizePublicKey(keyStored) || '';
    if (restInput) {
      const hasUserText = !!(restInput.value && restInput.value.trim());
      if (!hasUserText && restStored) {
        restInput.value = restStored;
      }
    }
    if (keyInput) {
      const hasUserText = !!(keyInput.value && keyInput.value.trim());
      if (!hasUserText && keyClean) {
        keyInput.value = keyClean;
      }
    }
    if (adv) {
      const hasRest = !!restStored;
      const hasKey = !!keyClean;
      adv.open = !(hasRest && hasKey);
    }
  } catch (_) {
    /* ignore prefill errors */
  }
}

// SUBMODULE: setConfigStatus @public - zeigt Statusnachrichten in der UI an
export function setConfigStatus(msg, tone = 'info') {
  const el = document.getElementById('configStatus');
  if (!el) return;
  el.textContent = msg || '';
  const colors = { error: '#f87171', success: '#34d399', info: '#9aa3af' };
  el.style.color = colors[tone] || colors.info;
}

// SUBMODULE: toggleLoginOverlay @internal - zeigt/versteckt das Login-Overlay
const toggleLoginOverlay = (show) => {
  const ov = document.getElementById('loginOverlay');
  if (!ov) return;
  const dialog = ov.querySelector('[role="dialog"]') || ov;
  syncAndroidLoginOverlayMode();
  if (show) {
    globalWindow?.AppModules?.supabase?.authGuardState?.invalidate?.();
    const alreadyVisible = ov.style.display === 'flex';
    ov.style.display = 'flex';
    if (!alreadyVisible) {
      prefillSupabaseConfigForm();
    }
    activateFocusTrap(dialog);
  } else {
    ov.style.display = 'none';
    deactivateFocusTrap();
  }
};

// SUBMODULE: show/hide overlay @public - steuert Sichtbarkeit des Login-Overlays
export function showLoginOverlay() {
  toggleLoginOverlay(true);
}

export function hideLoginOverlay() {
  toggleLoginOverlay(false);
}

// SUBMODULE: setUserUi @public - aktualisiert die Anzeige des eingeloggten Benutzers
export function setUserUi(email) {
  const who = document.getElementById('whoAmI');
  if (who) who.textContent = email ? `Angemeldet als: ${email}` : '';
}

// SUBMODULE: bindAuthButtons @public - verbindet UI-Buttons mit Save-/OAuth-Aktionen
export function bindAuthButtons() {
  syncAndroidLoginOverlayMode();
  const googleBtn = document.getElementById('googleLoginBtn');
  const saveBtn = document.getElementById('configSaveBtn');

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const panel = document.getElementById('loginOverlay');
      const restInput = document.getElementById('configRestUrl');
      const keyInput = document.getElementById('configAnonKey');
      const rawRest = (restInput?.value || '').trim();
      const rawKey = keyInput?.value || '';
      if (!rawRest || !rawKey) {
        saveFeedback?.error({ button: saveBtn, statusEl: document.getElementById('configStatus'), message: 'Bitte REST-Endpoint und Public-Key eingeben.' });
        return;
      }
      if (!/\/rest\/v1\//i.test(rawRest)) {
        saveFeedback?.error({ button: saveBtn, statusEl: document.getElementById('configStatus'), message: 'REST-Endpoint muss /rest/v1/ enthalten.' });
        return;
      }
      if (!/\/rest\/v1\/health_events(?:[/?#]|$)/i.test(rawRest)) {
        saveFeedback?.error({ button: saveBtn, statusEl: document.getElementById('configStatus'), message: 'Endpoint muss auf /rest/v1/health_events zeigen.' });
        return;
      }
      try {
        new URL(rawRest);
      } catch {
        saveFeedback?.error({ button: saveBtn, statusEl: document.getElementById('configStatus'), message: 'REST-Endpoint ist keine gueltige URL.' });
        return;
      }
      const anonKey = normalizePublicKey(rawKey, { allowBearerPrefix: false });
      if (!anonKey) {
        saveFeedback?.error({ button: saveBtn, statusEl: document.getElementById('configStatus'), message: 'Bitte einen Public-Key verwenden. Secret- und Benutzer-Token sind nicht erlaubt.' });
        return;
      }
      let previousConfig;
      let configurationWriteStarted = false;
      if (supabaseState.configChanging) return;
      try {
        saveFeedback?.start({ button: saveBtn, panel, statusEl: document.getElementById('configStatus'), label: 'Speichere Konfiguration ...', showStatusOnStart: true });
        supabaseState.configChanging = true;
        resetSupabaseClient();
        previousConfig = { url: await getConf('webhookUrl'), key: await getConf('webhookKey') };
        configurationWriteStarted = true;
        // A persisted partial write must not pair a new URL with an old key.
        await putConf('webhookKey', null);
        await putConf('webhookUrl', rawRest);
        await putConf('webhookKey', anonKey);
        supabaseState.configChanging = false;
        await ensureSupabaseClient();
        watchAuthState();
        await requireSession();
        saveFeedback?.ok({ button: saveBtn, panel, statusEl: document.getElementById('configStatus'), successText: 'Konfiguration gespeichert', showStatusOnOk: true });
      } catch (e) {
        if (configurationWriteStarted) {
          try {
            // Clear first and restore key last. If rollback also fails after
            // clearing, the stored configuration remains unusable after reload.
            await putConf('webhookKey', null);
            await putConf('webhookUrl', previousConfig.url);
            await putConf('webhookKey', previousConfig.key);
          } catch (_) {
            diag.add?.('[auth] configuration rollback incomplete; authentication remains blocked');
          }
        }
        supabaseState.configChanging = false;
        resetSupabaseClient();
        const message = 'Konfiguration konnte nicht gespeichert werden. Bitte bestehende Einstellungen prüfen und erneut speichern.';
        saveFeedback?.error({ button: saveBtn, statusEl: document.getElementById('configStatus'), message });
      }
    });
  }

  if (googleBtn) {
    googleBtn.addEventListener('click', async () => {
      if (hasAndroidNativeLoginBridge()) {
        setConfigStatus('Google-Login wird im sicheren Browser geoeffnet.', 'info');
        try {
          globalWindow.MidasAndroidAuth.requestNativeGoogleLogin();
        } catch (error) {
          setConfigStatus(
            'Android-Login konnte nicht gestartet werden: ' + (error?.message || error),
            'error'
          );
        }
        return;
      }
      const supa = await ensureSupabaseClient();
      if (!supa) {
        setConfigStatus(
          'Konfiguration fehlt - bitte REST-Endpoint und Public-Key speichern.',
          'error'
        );
        const adv = document.getElementById('configAdv');
        if (adv) adv.open = true;
        const restField = document.getElementById('configRestUrl');
        if (restField) {
          restField.focus();
          restField.select?.();
        }
        return;
      }
      const { error } = await supa.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}${window.location.pathname}` }
      });
      if (error) {
        setConfigStatus('Google-Login fehlgeschlagen: ' + error.message, 'error');
      }
    });
  }
}
