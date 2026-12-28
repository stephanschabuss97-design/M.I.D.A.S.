'use strict';
/**
 * MODULE: supabase/auth/guard.js
 * Description: Verwaltet AppLock, PIN-/Passkey-Handling und Doctor-Unlock-Mechanismen inkl. Secure Crypto und UI-Integration.
 * Submodules:
 *  - imports (Core + UI Overlay)
 *  - globals (Diagnostics + Window)
 *  - config accessors (getConf / putConf)
 *  - state (interne Lock-Flags)
 *  - random utils (sichere Zufallsbytes)
 *  - base64 utils (Base64- und URL-Enc/Dec)
 *  - constants (Lock-Keys & Parameter)
 *  - WebAuthn helpers (RP-Domain + Availability)
 *  - UI helpers (Overlay-Steuerung & Messages)
 *  - promptForPin (Interaktiver PIN-Dialog)
 *  - crypto utils (SHA-256, PBKDF2, SubtleCrypto)
 *  - setDoctorAccess (Arztbereich aktivieren/deaktivieren)
 *  - requireDoctorUnlock (Login-/Entsperr-Workflow)
 *  - resumeAfterUnlock (Nach-Entsperrungs-Aktion)
 *  - registerPasskey (WebAuthn-Setup)
 *  - unlockWithPasskey (Passkey-Entsperrung)
 *  - setPinInteractive (PIN-Erstellung)
 *  - unlockWithPin (PIN-Entsperrung)
 *  - bindAppLockButtons (UI-Eventbindungen)
 *  - authGuardState (Getter/Setter für Lock-Status)
 */


// SUBMODULE: imports @internal - Auth Core & UI Overlay
import { getSessionHeaders, headerUser, headerExpiry, isHeaderContextCurrent } from '../core/http.js?v=37';
import { showLoginOverlay } from './ui.js?v=37';
import { supabaseState } from '../core/state.js?v=37';

// SUBMODULE: globals @internal - Diagnosezugang & Window-Hilfen
const globalWindow = typeof window !== 'undefined' ? window : undefined;

const diag =
  (globalWindow?.diag ||
    globalWindow?.AppModules?.diag ||
    globalWindow?.AppModules?.diagnostics ||
    { add() {} });

// SUBMODULE: config accessors @internal - Wrapper für getConf / putConf aus globalWindow
const getConf = (...args) => {
  const fn = globalWindow?.getConf;
  if (typeof fn !== 'function') {
    return Promise.reject(new Error('Supabase guard: getConf not available'));
  }
  try {
    return Promise.resolve(fn(...args));
  } catch (err) {
    return Promise.reject(err);
  }
};

const putConf = (...args) => {
  const fn = globalWindow?.putConf;
  if (typeof fn !== 'function') {
    return Promise.reject(new Error('Supabase guard: putConf not available'));
  }
  try {
    return Promise.resolve(fn(...args));
  } catch (err) {
    return Promise.reject(err);
  }
};

// SUBMODULE: state @internal - interne Flags für Lock-Zustände
let __doctorUnlocked = false;
let __pendingAfterUnlock = null;
let pendingUnlock = null;
let owner = null;
let expires = 0;

function settle(ok) {
  const request = pendingUnlock;
  pendingUnlock = null;
  if (!request) return;
  clearTimeout(request.timer);
  request.controller.abort();
  request.cancelSetup?.();
  request.resolve(ok);
}

function invalidate() {
  settle(false);
  owner = null;
  __pendingAfterUnlock = null;
  __doctorUnlocked = false;
  globalWindow?.AppModules?.hub?.closePanel?.('medical-events');
  globalWindow?.AppModules?.medicalEvents?.forgetPendingCreate?.();
  globalWindow?.AppModules?.doctor?.resetDoctorState?.({ preserveUnlock: true, status: 'idle' });
  if (globalWindow?.document?.body?.classList.contains('app-locked')) lockUi(false);
}

// Both PIN and passkey must finish the same request that started them.
async function completeUnlock(request) {
  if (!request || request !== pendingUnlock || request.settingUp) return false;
  const headers = await getSessionHeaders();
  if (request !== pendingUnlock || request.settingUp) return false;
  if (!owner || headerUser(headers) !== owner || request.generation !== supabaseState.clientGeneration) {
    invalidate();
    return false;
  }
  expires = headerExpiry(headers);
  if (request.setup) {
    await runSetup(request);
    return false;
  }
  __doctorUnlocked = true;
  lockUi(false);
  settle(true);
  if (!request.hub) await resumeAfterUnlock();
  return true;
}

// SUBMODULE: random utils @internal - sichere Zufallsbytes
const u8 = (len) => {
  if (!Number.isInteger(len) || len <= 0) {
    throw new Error('Supabase guard: invalid byte length for random data');
  }
  const arr = new Uint8Array(len);
  const webCrypto = globalWindow?.crypto;
  let filled = false;
  if (webCrypto?.getRandomValues) {
    try {
      webCrypto.getRandomValues(arr);
      filled = true;
    } catch (err) {
      diag.add?.('Supabase guard: getRandomValues failed - ' + (err?.message || err));
      filled = false;
    }
  }
  if (!filled) {
    try {
      const nodeCrypto =
        (typeof globalThis !== 'undefined' && globalThis.crypto?.randomFillSync)
          ? globalThis.crypto
          : typeof require === 'function'
            ? require('crypto')
            : null;
      if (nodeCrypto?.randomFillSync) {
        nodeCrypto.randomFillSync(arr);
        filled = true;
      }
    } catch (err) {
      diag.add?.('Supabase guard: randomFillSync fallback failed - ' + (err?.message || err));
      filled = false;
    }
  }
  if (!filled) {
    throw new Error('Supabase guard: secure random generator unavailable');
  }
  const allZero = arr.every((byte) => byte === 0);
  if (allZero) {
    throw new Error('Supabase guard: secure random generator returned zero-filled buffer');
  }
  return arr;
};

// SUBMODULE: base64 utils @internal - Basis- und URL-sichere Codierung
const base64Encode = (binary) => {
  if (typeof binary !== 'string') {
    throw new Error('Supabase guard: base64 encode expects binary string');
  }
  if (typeof globalWindow?.btoa === 'function') {
    try {
      return globalWindow.btoa(binary);
    } catch (err) {
      throw new Error('Supabase guard: base64 encode failed - ' + (err?.message || err));
    }
  }
  if (typeof Buffer !== 'undefined') {
    try {
      return Buffer.from(binary, 'binary').toString('base64');
    } catch (err) {
      throw new Error('Supabase guard: base64 encode failed - ' + (err?.message || err));
    }
  }
  throw new Error('Supabase guard: base64 encode not supported in this environment');
};

const base64Decode = (b64) => {
  if (typeof b64 !== 'string' || !b64.length) {
    throw new Error('Supabase guard: base64 decode expects non-empty string');
  }
  if (typeof globalWindow?.atob === 'function') {
    try {
      return globalWindow.atob(b64);
    } catch (err) {
      throw new Error('Supabase guard: base64 decode failed - ' + (err?.message || err));
    }
  }
  if (typeof Buffer !== 'undefined') {
    try {
      return Buffer.from(b64, 'base64').toString('binary');
    } catch (err) {
      throw new Error('Supabase guard: base64 decode failed - ' + (err?.message || err));
    }
  }
  throw new Error('Supabase guard: base64 decode not supported in this environment');
};

const b64u = {
  enc: (buf) => {
    const view =
      buf instanceof Uint8Array
        ? buf
        : buf instanceof ArrayBuffer
          ? new Uint8Array(buf)
          : null;
    if (!view) {
      throw new Error('Supabase guard: base64 encode expects ArrayBuffer or Uint8Array');
    }
    let binary = '';
    for (let i = 0; i < view.byteLength; i += 1) {
      binary += String.fromCharCode(view[i]);
    }
    return base64Encode(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  dec: (str) => {
    const normalized = str.replace(/\s+/g, '');
    const binary = base64Decode(normalized.replace(/-/g, '+').replace(/_/g, '/'));
    const arr = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      arr[i] = binary.charCodeAt(i);
    }
    return arr;
  }
};

// SUBMODULE: constants @internal - interne Schlüssel & Parameter für Lock-State
const LOCK_ENABLED_KEY = 'app_lock_enabled';
const LOCK_CRED_ID_KEY = 'lock_cred_id';
const LOCK_PIN_HASH_KEY = 'lock_pin_hash';
const LOCK_PIN_KDF_KEY = 'lock_pin_kdf';
const LOCK_PIN_SALT_KEY = 'lock_pin_salt';
const LOCK_PIN_ITER_KEY = 'lock_pin_iter';
const LOCK_LAST_OK_KEY = 'lock_last_ok';
const LOCK_PIN_DEFAULT_ITER = 120000;

// SUBMODULE: WebAuthn helpers @internal - Prüft Verfügbarkeit & Domainauflösung
const isWebAuthnAvailable = async () => {
  if (!globalWindow?.PublicKeyCredential) return false;
  try {
    return await globalWindow.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch (_) {
    return false;
  }
};

const resolveRpId = () => {
  if (typeof location === 'undefined') return null;
  const hostname = (location.hostname || '').trim();
  if (!hostname) return null;
  const lower = hostname.toLowerCase();
  if (['localhost', '127.0.0.1', '::1'].includes(lower)) return null;
  const ipv4Pattern = /^(?:\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Pattern = /^[0-9a-f:]+$/i;
  if (ipv4Pattern.test(hostname) || ipv6Pattern.test(hostname)) return null;
  return hostname;
};

const buildRp = () => {
  const rp = { name: 'Gesundheits-Logger' };
  const rpId = resolveRpId();
  if (rpId) {
    rp.id = rpId;
  }
  return rp;
};

const textEncoder =
  typeof TextEncoder !== 'undefined'
    ? new TextEncoder()
    : (() => {
        if (typeof require !== 'function') return null;
        try {
          const { TextEncoder: NodeTextEncoder } = require('util');
          return NodeTextEncoder ? new NodeTextEncoder() : null;
        } catch (_) {
          return null;
        }
      })();

const toUserHandleBytes = (value) => {
  if (value === undefined || value === null || value === '') {
    throw new Error('Supabase guard: user handle missing');
  }
  const normalized = String(value);
  if (textEncoder) {
    const encoded = textEncoder.encode(normalized);
    if (encoded.length >= 64) {
      return encoded.slice(0, 64);
    }
    const padded = new Uint8Array(64);
    padded.set(encoded);
    return padded;
  }
  const result = new Uint8Array(64);
  const len = Math.min(64, normalized.length);
  for (let i = 0; i < len; i++) {
    result[i] = normalized.charCodeAt(i) & 0xff;
  }
  return result;
};

const getSessionUser = async () => {
  const client = supabaseState.sbClient;
  const auth = client?.auth;
  if (!auth?.getSession) return null;
  try {
    const { data } = await auth.getSession();
    return data?.session?.user || null;
  } catch (err) {
    diag.add?.('[guard] session lookup failed: ' + (err?.message || err));
    return null;
  }
};

// SUBMODULE: UI helpers @internal - Overlay-Steuerung & Statusanzeige
const setLockMsg = (msg) => {
  const el = document.getElementById('lockMsg');
  if (el) el.textContent = msg || '';
};

// Only offer methods that can prove this request. Setup uses the same dialog
// and focus trap as unlocking, including on narrow screens.
function configureLockOverlay(request, message = '') {
  const { hasPin, hasPasskey, webAuthnAvailable, setup } = request;
  const canPass = hasPasskey && webAuthnAvailable;
  const blocked = hasPasskey && !canPass && !hasPin;
  const pinAction = hasPin ? 'PIN ändern' : 'PIN einrichten';
  document.getElementById('lockActions').hidden = false;
  const title = document.getElementById('lockTitle');
  title.textContent = setup
    ? (setup === setPinInteractive ? pinAction : 'Passkey einrichten')
    : 'App gesperrt';

  let hint;
  if (request.canRecover && !setup) {
    hint = 'Kein Zugriff auf den Passkey? Melde dich mit demselben Google-Konto an und öffne danach die Arztansicht erneut.';
  } else if (blocked) {
    hint = 'Der bisherige Passkey ist hier nicht verfügbar. Ohne ihn kannst du auf diesem Gerät keine PIN einrichten.';
  } else if (setup) {
    hint = hasPin
      ? (canPass ? 'Bestätige mit deiner bisherigen MIDAS-PIN oder deinem Passkey.' : 'Bestätige mit deiner bisherigen MIDAS-PIN.')
      : 'Bestätige zuerst mit dem bisherigen Passkey.';
  } else if (canPass) {
    hint = hasPin ? 'Entsperre mit Passkey oder MIDAS-PIN.' : 'Für diese Sperre ist bisher nur ein Passkey hinterlegt.';
  } else {
    hint = webAuthnAvailable ? 'Richte einen Passkey oder eine MIDAS-PIN ein.' : 'Richte eine MIDAS-PIN ein.';
    if (hasPin) hint = 'Gib deine MIDAS-PIN ein.';
  }
  document.getElementById('lockHint').textContent = hint;
  const pass = document.getElementById('unlockPasskeyBtn');
  pass.hidden = !canPass;
  pass.disabled = !canPass;
  pass.textContent = setup ? 'Mit Passkey bestätigen' : 'Per Passkey entsperren';
  const pin = document.getElementById('pinInput');
  pin.value = '';
  pin.parentElement.hidden = !hasPin;
  pin.disabled = !hasPin;
  pin.placeholder = setup ? 'Bisherige PIN' : 'MIDAS-PIN';
  pin.setAttribute('aria-label', pin.placeholder);
  document.getElementById('unlockPinBtn').textContent = setup ? 'Bestätigen' : 'PIN';
  document.getElementById('setupPasskeyBtn').hidden = !!setup || !webAuthnAvailable;
  const setPin = document.getElementById('setPinBtn');
  setPin.hidden = !!setup || blocked;
  setPin.textContent = pinAction;
  document.getElementById('recoverPinBtn').hidden = !request.canRecover || !!setup;
  setLockMsg(message);
}

export function lockUi(on, request = null) {
  if (on && request !== pendingUnlock) invalidate();
  if (!on && !__doctorUnlocked) {
    settle(false);
    owner = null;
    __pendingAfterUnlock = null;
  }
  if (on) {
    globalWindow?.AppModules?.hub?.closePanel?.('medical-events');
    globalWindow?.AppModules?.medicalEvents?.forgetPendingCreate?.();
    __doctorUnlocked = false;
    globalWindow?.AppModules?.doctor?.resetDoctorState?.({ preserveUnlock: true, status: 'idle' });
  }
  document.body.classList.toggle('app-locked', !!on);
  const ov = document.getElementById('appLock');
  if (!ov) return;
  const dialog = ov.querySelector('[role="dialog"]') || ov;
  ov.style.display = on ? 'flex' : 'none';
  if (on) {
    globalWindow?.focusTrap?.activate?.(dialog);
    if (request?.hasPin) document.getElementById('pinInput')?.focus();
  } else {
    globalWindow?.focusTrap?.deactivate?.();
    const pin = document.getElementById('pinInput');
    if (pin) { pin.value = ''; pin.blur?.(); }
  }
}

// SUBMODULE: promptForPin @internal - PIN-Eingabe innerhalb der aktiven Sperre
const promptForPin = request =>
  new Promise(resolve => {
    const actions = document.getElementById('lockActions');
    const form = document.getElementById('pinSetup').content.firstElementChild.cloneNode(true);
    const input = form.querySelector('input');
    const close = value => {
      request.cancelSetup = null;
      input.value = '';
      form.remove();
      if (value) {
        document.getElementById('lockTitle').textContent = 'PIN wird gespeichert …';
        document.getElementById('lockHint').textContent = '';
      } else {
        actions.hidden = false;
      }
      resolve(value);
    };
    request.cancelSetup = () => close(null);
    form.querySelector('[type="button"]').addEventListener('click', request.cancelSetup);
    form.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close(null);
      }
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (/^[0-9]{4,10}$/.test(input.value)) close(input.value);
    });
    document.getElementById('lockTitle').textContent = 'PIN festlegen';
    document.getElementById('lockHint').textContent = 'Wähle 4 bis 10 Ziffern für dieses Gerät.';
    actions.hidden = true;
    actions.after(form);
    input.focus();
  });

// SUBMODULE: crypto utils @internal - SubtleCrypto, SHA-256 & PBKDF2-basierte Hashingfunktionen
const getSubtleCrypto = () => {
  const cryptoObj =
    globalWindow?.crypto ||
    (typeof globalThis !== 'undefined' ? globalThis.crypto : undefined);
  if (!cryptoObj?.subtle) {
    throw new Error('Supabase guard: crypto.subtle not available');
  }
  return cryptoObj.subtle;
};

const sha256 = async (text) => {
  if (typeof text !== 'string') {
    throw new TypeError('Supabase guard: sha256 input must be a string');
  }
  if (typeof TextEncoder !== 'function') {
    throw new Error('Supabase guard: TextEncoder not available for sha256');
  }
  const subtle = getSubtleCrypto();
  try {
    const enc = new TextEncoder().encode(text);
    const buf = await subtle.digest('SHA-256', enc);
    if (!(buf instanceof ArrayBuffer) || buf.byteLength === 0) {
      throw new Error('Supabase guard: sha256 produced empty result');
    }
    return b64u.enc(buf);
  } catch (err) {
    throw new Error('Supabase guard: sha256 failed - ' + (err?.message || err));
  }
};

const derivePinHash = async (pin, saltBytes, iterations) => {
  if (typeof pin !== 'string' || !/^\d{4,10}$/.test(pin)) {
    throw new Error('Supabase guard: derivePinHash requires 4-10 digit PIN');
  }
  if (!(saltBytes instanceof Uint8Array) || saltBytes.byteLength === 0) {
    throw new Error('Supabase guard: derivePinHash requires Uint8Array salt');
  }
  if (!Number.isFinite(iterations) || iterations <= 0) {
    throw new Error('Supabase guard: derivePinHash requires positive iteration count');
  }
  if (typeof TextEncoder !== 'function') {
    throw new Error('Supabase guard: TextEncoder not available for derivePinHash');
  }
  const subtle = getSubtleCrypto();
  try {
    const material = await subtle.importKey(
      'raw',
      new TextEncoder().encode('pin:' + pin),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const bits = await subtle.deriveBits(
      { name: 'PBKDF2', salt: saltBytes, iterations: Math.floor(iterations), hash: 'SHA-256' },
      material,
      256
    );
    if (!(bits instanceof ArrayBuffer) || bits.byteLength === 0) {
      throw new Error('Supabase guard: derivePinHash produced empty result');
    }
    return b64u.enc(bits);
  } catch (err) {
    throw new Error('Supabase guard: derivePinHash failed - ' + (err?.message || err));
  }
};

// SUBMODULE: setDoctorAccess @public - aktiviert/deaktiviert Arzt-UI-Elemente
export function setDoctorAccess(enabled) {
  const chartBtn = document.getElementById('doctorChartBtn');
  if (chartBtn) {
    chartBtn.disabled = !enabled;
    chartBtn.title = enabled ? 'Werte als Grafik' : 'Bitte zuerst anmelden';
  }
}

// SUBMODULE: requireDoctorUnlock @public - prüft Login & startet Entsperr-Workflow (PIN/Passkey)
export async function requireDoctorUnlock({ hub = false, target = null } = {}) {
  settle(false);
  if (hub) __pendingAfterUnlock = null;
  const request = { hub, target, generation: supabaseState.clientGeneration, controller: new AbortController() };
  const result = new Promise(resolve => { request.resolve = resolve; });
  pendingUnlock = request;
  request.timer = setTimeout(() => { if (pendingUnlock === request) invalidate(); }, 60000);
  const generation = supabaseState.headerGeneration;
  const headers = await getSessionHeaders();
  if (pendingUnlock !== request) return false;
  const user = headerUser(headers);
  if (!user || (owner && owner !== user)) {
    invalidate();
    if (!user && generation === supabaseState.headerGeneration) showLoginOverlay();
    else globalWindow?.uiError?.('Sitzung hat sich geändert. Bitte erneut öffnen.');
    return false;
  }
  owner = user;
  expires = headerExpiry(headers);
  if (__doctorUnlocked) {
    settle(true);
    return true;
  }

  try {
    const [credential, pin, legacy, preferPin] = await Promise.all([
      getConf(LOCK_CRED_ID_KEY), getConf(LOCK_PIN_KDF_KEY), getConf(LOCK_PIN_HASH_KEY), getConf('lock_prefer_pin')
    ]);
    request.hasPasskey = !!credential;
    request.hasPin = !!(pin || legacy);
    request.configured = !!(credential || pin || legacy);
    request.credential = credential;
    request.preferPin = !!preferPin && request.hasPin;
    request.canRecover = !!credential && !request.hasPin && !globalWindow.MidasAndroidAuth &&
      typeof supabaseState.sbClient?.auth?.signInWithOAuth === 'function';
  } catch (_) {
    if (pendingUnlock === request) {
      invalidate();
      globalWindow?.uiError?.('Sperre konnte nicht geprüft werden.');
    }
    return false;
  }
  request.webAuthnAvailable = await isWebAuthnAvailable();
  if (pendingUnlock !== request) return false;
  const recovery = takePinRecovery();
  if (recovery && request.canRecover) {
    configureLockOverlay(request, 'Anmeldung wird geprüft …');
    lockUi(true, request);
    request.recovery = recovery;
    await finishPinRecovery();
    return hub ? result : false;
  }
  if (request.hasPasskey && request.webAuthnAvailable && !request.preferPin) {
    const ok = await (hub ? Promise.race([unlockWithPasskey(), result]) : unlockWithPasskey());
    if (pendingUnlock !== request) return hub ? result : ok;
    if (ok) return true;
  }
  configureLockOverlay(request);
  lockUi(true, request);
  return hub ? result : false;
}

// SUBMODULE: resumeAfterUnlock @public - führt nach Entsperrung die vorgesehene Aktion aus
export async function resumeAfterUnlock(intent) {
  if (!__doctorUnlocked || pendingUnlock?.hub) return;
  const target = intent || __pendingAfterUnlock || 'doctor';
  __pendingAfterUnlock = null;
  if (target === 'chart' || target === 'export') {
    await globalWindow?.setTab?.('doctor');
    await globalWindow?.AppModules?.doctor?.openConsumerPeriod?.(target);
    return;
  }
  await globalWindow?.setTab?.('doctor');
}

// SUBMODULE: registerPasskey @internal - registriert neuen Passkey via WebAuthn
const buildPublicKeyOptions = ({ challenge, rp, user, residentKeyMode }) => ({
  challenge,
  rp,
  user,
  pubKeyCredParams: [
    { type: 'public-key', alg: -7 },
    { type: 'public-key', alg: -257 }
  ],
  timeout: 60000,
  authenticatorSelection: {
    authenticatorAttachment: 'platform',
    userVerification: 'required',
    residentKey: residentKeyMode
  },
  attestation: 'none'
});

const createPasskeyWithFallback = async (options) => {
  const navigatorCreds = globalWindow?.navigator?.credentials;
  if (!navigatorCreds?.create) {
    throw new Error('WebAuthn nicht verfuegbar.');
  }
  const tryCreate = async (residentKeyMode) => {
    const pkOptions = buildPublicKeyOptions({
      ...options,
      residentKeyMode
    });
    return navigatorCreds.create({ publicKey: pkOptions });
  };
  const preferredMode = options.residentKeyMode || 'required';
  try {
    return await tryCreate(preferredMode);
  } catch (err) {
    const name = err?.name || '';
    const unsupported = name === 'NotSupportedError' || name === 'InvalidStateError';
    if (!unsupported || preferredMode === 'preferred') {
      throw err;
    }
    diag.add?.(`[guard] residentKey required failed (${name}), retrying with preferred`);
    setLockMsg('Geraet unterstuetzt keinen plattformweiten Passkey - versuche Standardmodus...');
    return tryCreate('preferred');
  }
};

const registerPasskey = async request => {
  try {
    const sessionUser = await getSessionUser();
    if (pendingUnlock !== request) return false;
    if (sessionUser?.id !== owner || !sessionUser?.email) {
      setLockMsg('Bitte zuerst bei Supabase anmelden.');
      showLoginOverlay();
      return false;
    }
    const navigatorCreds = globalWindow?.navigator?.credentials;
    if (!navigatorCreds?.create || !globalWindow?.PublicKeyCredential) {
      setLockMsg('WebAuthn wird von diesem Gerät nicht unterstützt.');
      return false;
    }
    const uvPlatformAvailable = await isWebAuthnAvailable();
    if (pendingUnlock !== request) return false;
    const residentKeyMode = uvPlatformAvailable ? 'required' : 'preferred';
    if (!uvPlatformAvailable) {
      diag.add?.('[guard] platform authenticator not available - using residentKey preferred');
    }
    const challenge = u8(32);
    const rp = buildRp();
    const displayName = sessionUser.email.split('@')[0] || sessionUser.email;
    const user = {
      id: toUserHandleBytes(sessionUser.id),
      name: sessionUser.email,
      displayName
    };
    const cred = await createPasskeyWithFallback({
      challenge,
      rp,
      user,
      residentKeyMode
    });
    if (!cred) throw new Error('Keine Antwort vom Authenticator.');
    if (pendingUnlock !== request) return false;
    const idB64 = b64u.enc(cred.rawId);
    await putConf(LOCK_CRED_ID_KEY, idB64);
    await putConf(LOCK_ENABLED_KEY, true);
    if (pendingUnlock !== request) return false;
    request.hasPasskey = true;
    request.webAuthnAvailable = uvPlatformAvailable;
    setLockMsg('Passkey eingerichtet.');
    return true;
  } catch (e) {
    if (pendingUnlock !== request) return false;
    const errName = e?.name || '';
    if (errName === 'NotAllowedError') {
      setLockMsg('Passkey-Setup abgebrochen.');
    } else {
      setLockMsg('Passkey konnte nicht eingerichtet werden.');
    }
    return false;
  }
};

// SUBMODULE: unlockWithPasskey @internal - Entsperrung via WebAuthn
// One verifier per request, including the entire credential change it authorizes.
const serializeUnlock = verify => async () => {
  const request = pendingUnlock;
  if (!request || request.verifying || request.settingUp) return false;
  request.verifying = true;
  try {
    return await verify(request);
  } catch {
    if (pendingUnlock === request) setLockMsg('Entsperren fehlgeschlagen.');
    return false;
  } finally {
    request.verifying = false;
  }
};

const unlockWithPasskey = serializeUnlock(async request => {
  try {
    const credId = await getConf(LOCK_CRED_ID_KEY);
    if (request !== pendingUnlock) return false;
    if (!credId) {
      setLockMsg('Noch kein Passkey eingerichtet.');
      return false;
    }
    const challenge = u8(32);
    const publicKey = {
      challenge,
      allowCredentials: [{ type: 'public-key', id: b64u.dec(credId) }],
      timeout: 60000,
      userVerification: 'required'
    };
    const rpId = resolveRpId();
    if (rpId) {
      publicKey.rpId = rpId;
    }
    const assertion = await globalWindow?.navigator?.credentials?.get({ publicKey, signal: request.controller.signal });
    if (request !== pendingUnlock) return false;
    if (!assertion || b64u.enc(assertion.rawId) !== credId) throw new Error('Abgebrochen.');
    await putConf(LOCK_LAST_OK_KEY, Date.now());
    return completeUnlock(request);
  } catch (e) {
    if (request === pendingUnlock) {
      setLockMsg(request.setup && !request.hasPin
        ? 'Passkey nicht bestätigt. Wenn nur „Anderes Gerät“ erscheint, brauchst du ein Gerät mit dem passenden Passkey.'
        : 'Passkey nicht bestätigt.');
    }
    return false;
  }
});

// One tab, one attempt. The marker is not an authorization or a stored token.
const recoveryKey = 'midas.first-pin.v1';
function takePinRecovery() {
  try {
    const raw = sessionStorage.getItem(recoveryKey);
    sessionStorage.removeItem(recoveryKey);
    return JSON.parse(raw);
  } catch { return null; }
}

async function verifiedLogin(request) {
  const headers = await getSessionHeaders();
  if (!owner || request !== pendingUnlock || headerUser(headers) !== owner) throw new Error();
  const jwt = headers.Authorization.slice(7);
  const { data, error } = await supabaseState.sbClient.auth.getUser(jwt);
  if (error || data?.user?.id !== owner || data.user.is_anonymous) throw new Error();
  const claims = JSON.parse(new TextDecoder().decode(b64u.dec(jwt.split('.')[1])));
  if (!claims.session_id || claims.sub !== owner || claims.app_metadata?.provider !== 'google') throw new Error();
  const binding = await sha256(JSON.stringify([claims.iss, owner, request.credential]));
  const session = await sha256(claims.session_id);
  if (!await isHeaderContextCurrent(headers) || request !== pendingUnlock ||
      request.generation !== supabaseState.clientGeneration) throw new Error();
  return { binding, session, claims, headers };
}

const startPinRecovery = serializeUnlock(async request => {
  if (!request.canRecover || request.setup) return;
  try {
    const { binding, session } = await verifiedLogin(request);
    sessionStorage.setItem(recoveryKey, JSON.stringify({ binding, session, start: Date.now() }));
    const { error } = await supabaseState.sbClient.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } }
    });
    if (error) throw error;
  } catch {
    takePinRecovery();
    if (pendingUnlock === request) setLockMsg('Google-Anmeldung konnte nicht gestartet werden. Bitte erneut versuchen.');
  }
});

const finishPinRecovery = serializeUnlock(async request => {
  try {
    const prior = request.recovery;
    const login = await verifiedLogin(request);
    const age = Date.now() - prior.start;
    if (!Number.isFinite(age) || age < 0 || age > 300000 || prior.binding !== login.binding ||
        !prior.session || prior.session === login.session ||
        !login.claims.amr?.some(a => a.method === 'oauth' && a.timestamp * 1000 >= prior.start - 30000)) throw new Error();
    request.recoveryHeaders = login.headers;
    request.setup = setPinInteractive;
    await runSetup(request);
  } catch {
    if (pendingUnlock === request) setLockMsg('Neue Anmeldung mit demselben Google-Konto erforderlich.');
  } finally {
    request.recoveryHeaders = null;
  }
});

// SUBMODULE: setPinInteractive @internal - Interaktive PIN-Erstellung
const setPinInteractive = async request => {
  const pin = await promptForPin(request);
  if (!pin || pendingUnlock !== request) {
    return false;
  }
  const saltBytes = u8(16);
  const hash = await derivePinHash(pin, saltBytes, LOCK_PIN_DEFAULT_ITER);
  if (pendingUnlock !== request) return false;
  if (request.recoveryHeaders) {
    if (!await isHeaderContextCurrent(request.recoveryHeaders) || request !== pendingUnlock) throw new Error();
    await globalWindow.AppModules.dataLocal.saveFirstPin(request.credential, hash, b64u.enc(saltBytes),
      LOCK_PIN_DEFAULT_ITER, () => pendingUnlock === request && request.generation === supabaseState.clientGeneration);
    request.canRecover = false;
    if (request === pendingUnlock) setLockMsg('PIN eingerichtet. Bitte mit der neuen PIN entsperren.');
    return true;
  }
  await putConf(LOCK_PIN_KDF_KEY, hash);
  await putConf(LOCK_PIN_SALT_KEY, b64u.enc(saltBytes));
  await putConf(LOCK_PIN_ITER_KEY, LOCK_PIN_DEFAULT_ITER);
  await putConf(LOCK_PIN_HASH_KEY, null);
  await putConf(LOCK_ENABLED_KEY, true);
  if (pendingUnlock === request) setLockMsg('PIN gesetzt. Bitte mit der neuen PIN entsperren.');
  return true;
};

// Changing either method requires the existing unlock. Setup itself
// never opens a protected panel or resumes the navigation request.
async function runSetup(request) {
  const setup = request.setup;
  request.setup = null;
  request.settingUp = true;
  const input = document.getElementById('pinInput');
  if (input) input.value = '';
  try {
    setLockMsg('');
    if (await setup(request)) {
      request.configured = true;
      if (setup === setPinInteractive) request.hasPin = true;
      if (request.hasPin) request.canRecover = false;
    }
  } catch {
    if (request === pendingUnlock) invalidate();
  } finally {
    request.settingUp = false;
    if (pendingUnlock === request) {
      configureLockOverlay(request, document.getElementById('lockMsg').textContent);
      document.getElementById(request.hasPin ? 'pinInput' : 'lockTitle').focus();
    }
  }
}

function requestSetup(setup) {
  const request = pendingUnlock;
  if (!request || request.verifying || request.settingUp || request.configured === undefined) return;
  request.setup = setup;
  if (!request.configured) return runSetup(request);
  configureLockOverlay(request);
  document.getElementById('lockTitle').focus();
}

// SUBMODULE: unlockWithPin @internal - Entsperrung via lokaler PIN
const unlockWithPin = serializeUnlock(async request => {
  const input = document.getElementById('pinInput');
  const pin = (input?.value || '').trim();
  if (!pin) {
    setLockMsg('PIN eingeben.');
    return false;
  }
  if (!/^\d{4,10}$/.test(pin)) {
    setLockMsg('PIN muss 4 bis 10 Ziffern enthalten.');
    input?.focus?.();
    return false;
  }
  const storedHash = await getConf(LOCK_PIN_KDF_KEY);
  const storedSaltB64 = await getConf(LOCK_PIN_SALT_KEY);
  const storedIter = await getConf(LOCK_PIN_ITER_KEY);
  let ok = false;
  let verificationError = false;
  if (storedHash && storedSaltB64 && storedIter) {
    try {
      const saltBytes = b64u.dec(storedSaltB64);
      const derived = await derivePinHash(
        pin,
        saltBytes,
        Number(storedIter) || LOCK_PIN_DEFAULT_ITER
      );
      ok = derived === storedHash;
    } catch (err) {
      diag.add?.('PIN derive error: ' + (err?.message || err));
      setLockMsg('PIN konnte nicht verifiziert werden.');
      verificationError = true;
      ok = false;
    }
  } else {
    try {
      const legacy = await getConf(LOCK_PIN_HASH_KEY);
      if (!legacy) {
        setLockMsg('Keine PIN hinterlegt.');
        return false;
      }
      const legacyHash = await sha256('pin:' + pin);
      ok = legacyHash === legacy;
      if (ok) {
        const saltBytes = u8(16);
        const newHash = await derivePinHash(pin, saltBytes, LOCK_PIN_DEFAULT_ITER);
        if (request !== pendingUnlock) return false;
        await putConf(LOCK_PIN_KDF_KEY, newHash);
        await putConf(LOCK_PIN_SALT_KEY, b64u.enc(saltBytes));
        await putConf(LOCK_PIN_ITER_KEY, LOCK_PIN_DEFAULT_ITER);
        await putConf(LOCK_PIN_HASH_KEY, null);
      }
    } catch (err) {
      diag.add?.('Legacy PIN verification error: ' + (err?.message || err));
      setLockMsg('PIN konnte nicht verifiziert werden.');
      verificationError = true;
      ok = false;
    }
  }
  if (request !== pendingUnlock) return false;
  if (!ok) {
    if (!verificationError) {
      setLockMsg('PIN falsch.');
    }
    return false;
  }
  await putConf(LOCK_LAST_OK_KEY, Date.now());
  return completeUnlock(request);
});

// SUBMODULE: bindAppLockButtons @public - Initialisiert UI-Buttons und Events
export function bindAppLockButtons() {
  const hideEvents = () => {
    if (pendingUnlock?.target === 'medical-events' || globalWindow?.AppModules?.medicalEvents?.active) invalidate();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) hideEvents(); });
  globalWindow?.addEventListener('pagehide', hideEvents);
  const btnPass = document.getElementById('unlockPasskeyBtn');
  const btnPin = document.getElementById('unlockPinBtn');
  const btnSetPass = document.getElementById('setupPasskeyBtn');
  const btnSetPin = document.getElementById('setPinBtn');
  document.getElementById('recoverPinBtn')?.addEventListener('click', startPinRecovery);
  if (btnPass) btnPass.addEventListener('click', unlockWithPasskey);
  if (btnPin) btnPin.addEventListener('click', unlockWithPin);
  if (btnSetPass) btnSetPass.addEventListener('click', () => requestSetup(registerPasskey));
  if (btnSetPin) btnSetPin.addEventListener('click', () => requestSetup(setPinInteractive));

  const pinInput = document.getElementById('pinInput');
  if (pinInput) {
    pinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        unlockWithPin();
      }
    });
  }

  const overlay = document.getElementById('appLock');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        __pendingAfterUnlock = null;
        lockUi(false);
        try {
          document
            .querySelectorAll('details[open]')
            .forEach((d) => d.removeAttribute('open'));
        } catch (_) {}
      }
    });
  }

  const cancelBtn = document.getElementById('lockCancelBtn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      __pendingAfterUnlock = null;
      lockUi(false);
      try {
        document
          .querySelectorAll('details[open]')
          .forEach((d) => d.removeAttribute('open'));
      } catch (_) {}
    });
  }
}

// SUBMODULE: authGuardState @public - Getter/Setter für Lock-Zustände
export const authGuardState = {
  get doctorUnlocked() {
    return __doctorUnlocked;
  },
  invalidate,
  cancelHubRequest() { if (pendingUnlock?.hub) invalidate(); },
  get owner() { return owner; },
  remaining() { return Math.min(2147483647, Math.max(0, expires - Date.now())); },
  allowsEvents(user) {
    return !!owner && Date.now() < expires && user === owner && __doctorUnlocked && !supabaseState.configChanging &&
      !document.hidden && !document.body.classList.contains('app-locked') &&
      document.getElementById('loginOverlay')?.style.display !== 'flex';
  },
  set doctorUnlocked(val) {
    if (!val) invalidate();
  },
  get pendingAfterUnlock() {
    return __pendingAfterUnlock;
  },
  set pendingAfterUnlock(val) {
    if (pendingUnlock && val !== __pendingAfterUnlock) invalidate();
    __pendingAfterUnlock = val;
  }
};
