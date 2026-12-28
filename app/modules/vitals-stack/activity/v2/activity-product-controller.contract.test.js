'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(
  path.join(__dirname, 'activity-product-controller.js'),
  'utf8'
);
const cssSource = fs.readFileSync(
  path.join(__dirname, 'activity-product-controller.css'),
  'utf8'
);
const semanticsSource = fs.readFileSync(path.join(__dirname, 'semantics.js'), 'utf8');
const semanticsV2Source = fs.readFileSync(path.join(__dirname, 'semantics-v2.js'), 'utf8');
const dataAccessSource = fs.readFileSync(path.join(__dirname, 'data-access.js'), 'utf8');

class FakeElement {
  constructor(ownerDocument, tagName) {
    this.nodeType = 1;
    this.ownerDocument = ownerDocument;
    this.tagName = String(tagName).toUpperCase();
    this.children = [];
    this.parentNode = null;
    this.dataset = {};
    this.attributes = new Map();
    this.className = '';
    this.textContent = '';
    this.hidden = false;
    this.disabled = false;
    this.listeners = new Map();
    this.name = '';
    this.value = '';
    this.checked = false;
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  append(...children) {
    children.forEach((child) => this.appendChild(child));
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) || new Set();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  removeEventListener(type, listener) {
    this.listeners.get(type)?.delete(listener);
  }

  contains(candidate) {
    if (candidate === this) return true;
    return this.children.some((child) => child.contains?.(candidate));
  }

  closest(selector) {
    if (selector === '[data-action]' && this.dataset.action) return this;
    return this.parentNode?.closest(selector) || null;
  }

  focus() {
    this.ownerDocument.activeElement = this;
  }

  matches(selector) {
    const role = /^\[data-role="([^"]+)"\]$/.exec(selector);
    if (role) return this.dataset.role === role[1];
    if (selector === '[name="range-preset"]') return this.name === 'range-preset';
    return false;
  }

  querySelector(selector) {
    for (const child of this.children) {
      if (child.matches?.(selector)) return child;
      const nested = child.querySelector?.(selector);
      if (nested) return nested;
    }
    return null;
  }

  querySelectorAll(selector) {
    const matches = [];
    this.children.forEach((child) => {
      if (child.matches?.(selector)) matches.push(child);
      matches.push(...(child.querySelectorAll?.(selector) || []));
    });
    return matches;
  }

  replaceChildren(...children) {
    this.children.forEach((child) => {
      child.parentNode = null;
    });
    this.children = [];
    children.forEach((child) => this.appendChild(child));
  }

  removeChild(child) {
    this.children = this.children.filter((candidate) => candidate !== child);
    child.parentNode = null;
    return child;
  }

  get firstChild() {
    return this.children[0] || null;
  }

  remove() {
    if (!this.parentNode) return;
    this.parentNode.children = this.parentNode.children.filter((child) => child !== this);
    this.parentNode = null;
  }
}

class FakeDocument {
  constructor() {
    this.activeElement = null;
    this.listeners = new Map();
  }

  createElement(tagName) {
    return new FakeElement(this, tagName);
  }

  createTextNode(text) {
    return {
      nodeType: 3,
      ownerDocument: this,
      parentNode: null,
      textContent: String(text),
      remove() {
        this.parentNode?.removeChild(this);
      }
    };
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) || new Set();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  removeEventListener(type, listener) {
    this.listeners.get(type)?.delete(listener);
  }
}

function loadModule(window = { AppModules: {}, setTimeout, clearTimeout }) {
  vm.runInNewContext(source, { window, globalThis: window, setTimeout, clearTimeout });
  return window.AppModules.activityV2.productController;
}

function createR15Fixture({ cacheFails = false, ...options } = {}) {
  const window = { AppModules: {}, setTimeout, clearTimeout };
  for (const file of ['semantics.js', 'semantics-v2.js', 'session-draft.js', 'session-template.js']) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, file), 'utf8'), { window, globalThis: window, TextEncoder });
  }
  const api = window.AppModules.activityV2;
  const fixture = createFixture({ ...options, semanticsVersions: new Map([[1, api.semantics], [2, api.semanticsV2]]) });
  let owner = '00000000-0000-4000-8000-000000000001';
  let stored = null;
  const cacheCalls = [];
  api.sessionTemplateCache = { create: () => ({
    load: async () => stored,
    save: async (_owner, value) => { cacheCalls.push('save'); if (cacheFails) throw new Error('quota'); stored = value; },
    close: () => cacheCalls.push('close')
  }) };
  fixture.options.sessionDraft = api.sessionDraft;
  fixture.options.getOwnerId = () => owner;
  fixture.options.now = () => Date.parse('2026-10-04T08:00:00.000Z');
  const controller = loadModule(window).mount(fixture.options);
  const entry = fixture.hosts[0].children[0];
  const file = entry.querySelector('[data-role="template-file"]');
  let pickerCalls = 0;
  file.click = () => { pickerCalls += 1; };
  const click = action => {
    const button = entry.children.flatMap(child => child.children || []).find(child => child.dataset?.action === action);
    for (const listener of entry.listeners.get('click')) listener({ target: button });
  };
  const choose = async text => {
    file.files = [{ size: Buffer.byteLength(text), text: async () => text }];
    for (const listener of file.listeners.get('change')) await listener();
  };
  return { ...fixture, controller, entry, file, click, choose, cacheCalls,
    getStored: () => stored, getPickerCalls: () => pickerCalls, setOwner: value => { owner = value; } };
}

const r15File = JSON.stringify({ schema_version: 'midas.activity-session-template.v1', catalog_version: 2,
  name: '<b>Einheit</b>', items: [{ item_order: 1, item_key: 'leg_curl' }] });
const settleR15 = async () => { for (let i = 0; i < 8; i += 1) await new Promise(resolve => setImmediate(resolve)); };

test('R15 T03: real entry listener composes normal session, one picker, last plan and cache failure', async () => {
  for (const cacheFails of [false, true]) {
    const fixture = createR15Fixture({ cacheFails });
    await fixture.controller.setAuthenticated(true);
    await settleR15();
    fixture.click('import-template'); fixture.click('import-template');
    await settleR15();
    assert.equal(fixture.getPickerCalls(), 1);
    await fixture.choose(r15File);
    assert.equal(fixture.controller.getState().state, 'editing');
    const draft = fixture.getRecovery().getDraft().getSnapshot();
    assert.equal(draft.items[0].item_key, 'leg_curl');
    assert.equal(draft.items[0].sets[0].reps, null);
    assert.equal(draft.protein_target_relevant, true);
    assert.ok(fixture.calls.indexOf('shell.open') < fixture.calls.indexOf('recovery.flush'));
    assert.equal(fixture.cacheCalls.filter(call => call === 'save').length, 1);
    assert.equal(fixture.getStored() === null, cacheFails);
    assert.equal(fixture.entry.children.at(-1).textContent.includes('konnte lokal'), cacheFails);
    await fixture.controller.destroy();
  }
});

test('R15 T03: cancelled/invalid file and refused recovered draft leave normal session untouched', async () => {
  const fixture = createR15Fixture();
  await fixture.controller.setAuthenticated(true);
  fixture.click('import-template'); await settleR15();
  for (const listener of fixture.file.listeners.get('cancel')) listener();
  assert.equal(fixture.getRecovery().getDraft(), null);
  fixture.click('import-template'); await settleR15();
  await fixture.choose('{');
  assert.equal(fixture.calls.includes('recovery.startNew'), false);
  assert.equal(fixture.cacheCalls.includes('save'), false);
  await fixture.controller.destroy();
  const recovered = createR15Fixture({ initialRecoveryState: 'recoverable', confirmDiscard: false });
  await recovered.controller.setAuthenticated(true);
  recovered.click('import-template'); await settleR15();
  assert.equal(recovered.getPickerCalls(), 0);
  assert.equal(recovered.calls.includes('recovery.discard'), false);
  assert.equal(recovered.controller.getState().state, 'recoverable');
  await recovered.controller.destroy();
});

test('R15 T03: late file after logout, destroy, owner change or another session cannot publish', async () => {
  for (const boundary of ['logout', 'destroy', 'owner', 'session']) {
    const fixture = createR15Fixture();
    await fixture.controller.setAuthenticated(true);
    fixture.click('import-template'); await settleR15();
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    fixture.file.files = [{ size: Buffer.byteLength(r15File), text: () => pending }];
    const reading = [...fixture.file.listeners.get('change')][0]();
    await settleR15();
    if (boundary === 'logout') await fixture.controller.setAuthenticated(false);
    if (boundary === 'destroy') await fixture.controller.destroy();
    if (boundary === 'owner') fixture.setOwner('00000000-0000-4000-8000-000000000002');
    if (boundary === 'session') await fixture.controller.startSession();
    const starts = fixture.calls.filter(call => call === 'recovery.startNew').length;
    release(r15File); await reading;
    assert.equal(fixture.calls.filter(call => call === 'recovery.startNew').length, starts, boundary);
    assert.equal(fixture.cacheCalls.includes('save'), false, boundary);
    await fixture.controller.destroy();
  }
});

function api(methods) {
  return Object.fromEntries(methods.map((method) => [method, () => {}]));
}

function compositionUuid(number) {
  return `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
}

function makeCompositionResult(context, rpcBody, outcome) {
  const semantics = rpcBody.p_payload.catalog_version === 2
    ? context.AppModules.activityV2.semanticsV2
    : context.AppModules.activityV2.semantics;
  const responseTime = '2026-08-29T05:30:00.123456Z';
  return {
    schema_version: 'midas.activity-session-result.v1',
    outcome,
    session: {
      id: compositionUuid(900),
      request_id: rpcBody.p_request_id,
      started_at: rpcBody.p_payload.started_at,
      ended_at: rpcBody.p_payload.ended_at,
      day: rpcBody.p_payload.started_at.slice(0, 10),
      duration_min: rpcBody.p_payload.duration_min,
      title: rpcBody.p_payload.title,
      note: rpcBody.p_payload.note,
      created_at: responseTime,
      updated_at: responseTime,
      items: rpcBody.p_payload.items.map((item, itemIndex) => {
        const entry = semantics.getEntryByKey(item.item_key);
        return {
          id: compositionUuid(100 + itemIndex),
          catalog_version: rpcBody.p_payload.catalog_version,
          item_key: item.item_key,
          item_order: item.item_order,
          item_label_snapshot: entry.label,
          tracking_mode_snapshot: entry.tracking_mode,
          equipment_snapshot: entry.equipment,
          load_comparability_snapshot: entry.load_comparability,
          field_policy_snapshot: JSON.parse(JSON.stringify(entry.fields)),
          duration_min: item.duration_min,
          distance_km: item.distance_km,
          note: item.note,
          created_at: responseTime,
          sets: item.sets.map((set, setIndex) => ({
            id: compositionUuid(200 + setIndex),
            set_order: set.set_order,
            tracking_mode: 'strength_sets',
            reps: set.reps,
            duration_sec: set.duration_sec,
            distance_m: set.distance_m,
            weight_kg: set.weight_kg,
            assistance_kg: set.assistance_kg,
            created_at: responseTime
          }))
        };
      })
    }
  };
}

function createCompositionDataAccess() {
  const state = { requests: [], diagnostics: [] };
  const response = (body) => ({
    status: 200,
    ok: true,
    async json() { return JSON.parse(JSON.stringify(body)); },
    clone() { return response(body); }
  });
  const supabase = {
    baseUrlFromRest: (value) => String(value).replace(/\/rest\/v1\/?$/, ''),
    async fetchWithAuth(makeRequest) {
      return await makeRequest({ authorization: 'Bearer test-token' });
    }
  };
  const context = vm.createContext({
    AppModules: { activity: { sentinel: true }, supabase },
    Headers,
    URL,
    diag: { add(message) { state.diagnostics.push(String(message)); } },
    async fetch(_url, options) {
      state.requests.push({ body: options.body });
      const request = JSON.parse(options.body);
      return response(makeCompositionResult(
        context,
        request,
        state.requests.length === 1 ? 'created' : 'replayed'
      ));
    },
    async getConf(key) {
      assert.equal(key, 'webhookUrl');
      return 'https://example.supabase.co/rest/v1/';
    }
  });
  new vm.Script(semanticsSource).runInContext(context);
  new vm.Script(semanticsV2Source).runInContext(context);
  new vm.Script(dataAccessSource).runInContext(context);
  return {
    dataAccess: context.AppModules.activityV2.dataAccess,
    semanticsByVersion: new Map([
      [1, context.AppModules.activityV2.semantics],
      [2, context.AppModules.activityV2.semanticsV2]
    ]),
    state
  };
}

function makeCompositionPayload(catalogVersion) {
  const v2 = catalogVersion === 2;
  return {
    schema_version: 'midas.activity-session.v1',
    catalog_version: catalogVersion,
    started_at: '2026-08-29T05:00:00.000000Z',
    ended_at: '2026-08-29T05:30:00.000000Z',
    duration_min: 30,
    title: null,
    note: v2 ? 'composition-sensitive-marker' : null,
    items: [{
      item_key: v2 ? 'high_row' : 'bench_press',
      item_order: 1,
      sets: [{
        set_order: 1,
        reps: 8,
        duration_sec: null,
        distance_m: null,
        weight_kg: 50,
        assistance_kg: null
      }]
    }]
  };
}

function freezeRecoveryState(state, reason = null, itemCount = 0) {
  return Object.freeze({
    state,
    started_at: state === 'empty' ? null : '2026-08-29T05:00:00.000Z',
    saved_at: state === 'recoverable' ? '2026-08-29T05:01:00.000Z' : null,
    item_count: itemCount,
    reason
  });
}

function freezeCommitState(state, reason = null, intentPresent = false) {
  return Object.freeze({
    state,
    reason,
    focus_target: null,
    intent_present: intentPresent
  });
}

function createFixture({
  initialRecoveryState = 'empty',
  recoveredCatalogVersion = 2,
  flushFails = false,
  confirmDiscard = false,
  semanticsVersions = null,
  dataAccess = null
} = {}) {
  const document = new FakeDocument();
  const hosts = Array.from({ length: 4 }, () => document.createElement('div'));
  const calls = [];
  const semanticsByVersion = semanticsVersions || new Map();
  if (!semanticsVersions) {
    [1, 2].forEach((version) => {
      semanticsByVersion.set(version, {
        getCatalog: () => ({ catalog_version: version, entries: [] }),
        getEntryByKey: () => null,
        normalizeSearchText: (value) => String(value),
        search: () => []
      });
    });
  }
  const makeDraft = (catalogVersion) => ({
    getSnapshot: () => Object.freeze({
      catalog_version: catalogVersion,
      draft_schema_version: 'midas.activity-session-draft.v3',
      items: Object.freeze([]),
      note: null,
      request_id: '00000000-0000-4000-8000-000000000001',
      revision: 0,
      started_at: '2026-08-29T05:00:00.000Z'
    })
  });
  let recoveryOpenCount = 0;
  let activeRecovery = null;
  let activeCommit = null;
  let activeCommitOptions = null;
  let historyCreateOptions = null;
  let exportRoot = null;

  function createRecovery(openState) {
    let state = freezeRecoveryState(
      openState,
      openState === 'blocked' ? 'unknown_recovery_schema' : null,
      openState === 'recoverable' ? 1 : 0
    );
    let draft = null;
    const listeners = new Set();
    const publish = (next) => {
      state = next;
      listeners.forEach((listener) => listener(state));
    };
    const recovery = {
      getState: () => state,
      getDraft: () => draft,
      startNew: (snapshot) => {
        calls.push('recovery.startNew');
        draft = snapshot ? { getSnapshot: () => snapshot } : makeDraft(2);
        publish(freezeRecoveryState('active'));
        return draft;
      },
      continueSession: () => {
        calls.push('recovery.continueSession');
        draft = makeDraft(recoveredCatalogVersion);
        publish(freezeRecoveryState('saved', null, 1));
        return draft;
      },
      flush: async () => {
        calls.push('recovery.flush');
        if (flushFails) throw new Error('safe fixture flush failure');
        return state;
      },
      discard: async () => {
        calls.push('recovery.discard');
        publish(freezeRecoveryState('destroyed'));
        return state;
      },
      subscribe: (listener) => {
        listener(state);
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      destroy: () => {
        calls.push('recovery.destroy');
        publish(freezeRecoveryState('destroyed'));
      },
      getCommitIntent: () => null,
      prepareCommit: async () => null,
      beginCommitAttempt: async () => null,
      releaseCommit: async () => null,
      completeCommit: async () => null
    };
    return recovery;
  }

  function createCommit() {
    let state = freezeCommitState('editing');
    const listeners = new Set();
    const publish = (next) => {
      state = next;
      listeners.forEach((listener) => listener(state));
    };
    const commit = {
      getState: () => state,
      preflight: () => {
        calls.push('commit.preflight');
        return Object.freeze({
          state: 'ready',
          reason: null,
          focus_target: null,
          intent_present: false
        });
      },
      finish: async () => state,
      retry: async () => state,
      subscribe: (listener) => {
        listener(state);
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      destroy: () => calls.push('commit.destroy')
    };
    activeCommit = { controller: commit, publish };
    return commit;
  }

  const shell = {
    open: () => {
      calls.push('shell.open');
      shell.opened = true;
      return shell;
    },
    render: () => {},
    setProteinRefreshState: (status, message, retry) => {
      shell.protein = { status, message, retry };
    },
    requestClose: async () => {
      calls.push('shell.requestClose');
      shell.opened = false;
      return true;
    },
    isOpen: () => shell.opened === true,
    refreshLastPerformance: async (itemKeys) => ({
      status: 'success',
      items: itemKeys.map((itemKey) => ({ item_key: itemKey, status: 'success' }))
    }),
    destroy: () => {
      calls.push('shell.destroy');
      shell.opened = false;
    }
  };
  const options = {
    host: hosts[0],
    sessionHost: hosts[1],
    historyHost: hosts[2],
    exportHost: hosts[3],
    semantics: semanticsByVersion.get(2),
    resolveSemantics: (version) => {
      calls.push(`resolveSemantics:${version}`);
      return semanticsByVersion.get(version) || null;
    },
    sessionDraft: api(['create', 'restore']),
    sessionRecovery: {
      createIndexedDbStore: () => {
        calls.push('recovery.createStore');
        return { close: () => calls.push('store.close') };
      },
      open: async () => {
        calls.push('recovery.open');
        const state = recoveryOpenCount === 0 ? initialRecoveryState : 'empty';
        recoveryOpenCount += 1;
        activeRecovery = createRecovery(state);
        return activeRecovery;
      }
    },
    sessionCommit: {
      create: (value) => {
        calls.push('commit.create');
        assert.equal(value.semantics.getCatalog().catalog_version, value.draft.getSnapshot().catalog_version);
        activeCommitOptions = value;
        return createCommit();
      }
    },
    sessionShell: {
      mount: (value) => {
        calls.push('shell.mount');
        assert.equal(value.recovery, activeRecovery);
        assert.equal(value.sessionCommit, activeCommit.controller);
        return shell;
      }
    },
    dataAccess: dataAccess || api([
      'commitSession',
      'loadLastPerformance',
      'listSessions',
      'loadSessionDetail',
      'loadCoachingExport',
      'replaceSession',
      'deleteSession'
    ]),
    sessionCorrection: {
      create: (detail, value) => {
        calls.push(`correction.create:${detail.catalog_version}`);
        assert.equal(value.semantics.getCatalog().catalog_version, detail.catalog_version);
        return {};
      }
    },
    sessionHistory: {
      createMutationGuard: (value) => {
        calls.push('history.guard');
        assert.equal(value.getRecovery(), activeRecovery);
        return { check: () => Object.freeze({ allowed: true, reason: null }) };
      },
      create: (value) => {
        calls.push('history.create');
        historyCreateOptions = value;
        return {
          refreshAdmission: () => {},
          subscribe: () => () => {},
          destroy: () => calls.push('history.destroy')
        };
      }
    },
    sessionHistoryShell: {
      mount: ({ host }) => {
        calls.push('historyShell.mount');
        const element = document.createElement('section');
        host.appendChild(element);
        return {
          getElement: () => element,
          destroy: () => {
            calls.push('historyShell.destroy');
            element.remove();
          }
        };
      }
    },
    coachingExport: api([
      'validateExport',
      'validateRange',
      'createPresetRange',
      'buildDownloadName'
    ]),
    coachingExportController: {
      create: () => {
        calls.push('export.create');
        return { destroy: () => calls.push('export.destroy') };
      }
    },
    coachingExportShell: {
      mount: (rootElement) => {
        calls.push('exportShell.mount');
        exportRoot = rootElement;
        ['form', 'custom-fields', 'from', 'to', 'submit', 'status', 'retry', 'download']
          .forEach((role) => assert.ok(rootElement.querySelector(`[data-role="${role}"]`)));
        return { destroy: () => calls.push('exportShell.destroy') };
      }
    },
    now: () => 0,
    createRequestId: () => '00000000-0000-4000-8000-000000000001',
    createLeaseToken: () => '00000000-0000-4000-8000-000000000002',
    confirmDiscard: () => confirmDiscard,
    refreshActivityConsumers: function refreshActivityConsumers() {
      calls.push(`refreshActivityConsumers:${arguments.length}`);
    },
    getProteinRefreshState: () => ({ status: 'idle', trigger: null }),
    refreshProteinTargets: async (trigger) => {
      calls.push(`refreshProteinTargets:${trigger}`);
      return { ok: true };
    }
  };
  return {
    document,
    hosts,
    options,
    calls,
    getRecovery: () => activeRecovery,
    getCommit: () => activeCommit,
    getShell: () => shell,
    getCommitOptions: () => activeCommitOptions,
    getHistoryOptions: () => historyCreateOptions,
    getExportRoot: () => exportRoot
  };
}

test('S4.1 registers one frozen product API with the exact controller surface', () => {
  const productController = loadModule();
  assert.deepEqual(Object.keys(productController), ['mount']);
  assert.ok(Object.isFrozen(productController));

  const fixture = createFixture();
  const controller = productController.mount(fixture.options);
  assert.deepEqual(Object.keys(controller), [
    'getState',
    'subscribe',
    'startSession',
    'continueSession',
    'preflightSessionCommit',
    'discardRecoveredSession',
    'openHistory',
    'openHistorySession',
    'openExport',
    'requestClose',
    'setAuthenticated',
    'destroy'
  ]);
  assert.ok(Object.isFrozen(controller));
  assert.deepEqual(fixture.calls, []);
});

test('S4.1 validates the complete dependency contract before DOM mutation', () => {
  const productController = loadModule();
  const missing = createFixture();
  delete missing.options.sessionCommit;
  assert.throws(
    () => productController.mount(missing.options),
    (error) => error.code === 'INVALID_OPTIONS'
  );
  assert.equal(missing.hosts[0].children.length, 0);

  const unknown = createFixture();
  unknown.options.unplanned = true;
  assert.throws(
    () => productController.mount(unknown.options),
    (error) => error.code === 'INVALID_OPTIONS'
  );
  assert.equal(unknown.hosts[0].children.length, 0);

  const accessor = createFixture();
  const semantics = accessor.options.semantics;
  Object.defineProperty(accessor.options, 'semantics', {
    get: () => semantics,
    enumerable: true
  });
  assert.throws(
    () => productController.mount(accessor.options),
    (error) => error.code === 'INVALID_OPTIONS'
  );
  assert.equal(accessor.hosts[0].children.length, 0);
});

test('S4.1 rejects duplicate host or document ownership and releases it on destroy', async () => {
  const productController = loadModule();
  const fixture = createFixture();
  const first = productController.mount(fixture.options);
  assert.throws(
    () => productController.mount(fixture.options),
    (error) => error.code === 'ALREADY_MOUNTED'
  );
  assert.equal(fixture.hosts[0].children.length, 1);
  await first.destroy();
  assert.equal(fixture.hosts[0].children.length, 0);
  assert.doesNotThrow(() => productController.mount(fixture.options));
});

test('S4.2 basis renders safe German entry UI, exact public state and focus', async () => {
  const productController = loadModule();
  const fixture = createFixture();
  const controller = productController.mount(fixture.options);
  const rootElement = fixture.hosts[0].children[0];
  const [heading, status, , , primary, secondary] = rootElement.children;

  assert.equal(rootElement.dataset.activityV2R14Surface, 'capture-entry');
  assert.equal(heading.textContent, 'Training');
  assert.equal(status.getAttribute('aria-live'), 'polite');
  assert.equal(status.getAttribute('role'), 'alert');
  assert.deepEqual(Object.keys(controller.getState()), [
    'state',
    'reason',
    'busy',
    'recovery_state',
    'commit_state',
    'active_surface'
  ]);
  assert.equal(controller.getState().state, 'blocked');
  assert.equal(controller.getState().reason, 'auth_required');
  assert.ok(Object.isFrozen(controller.getState()));
  assert.equal(primary.children[0].textContent, 'Training starten');
  assert.equal(secondary.children[0].textContent, 'Verlauf');
  assert.doesNotMatch(source, /innerHTML|insertAdjacentHTML|request_id|console|diag|CustomEvent|dispatchEvent/i);
  assert.equal(source.match(/\brequestId\b/g)?.length, 2);
  assert.equal(source.match(/\bpayload\b/g)?.length, 2);

  const observed = [];
  const unsubscribe = controller.subscribe((state) => observed.push(state.state));
  await controller.setAuthenticated(true);
  assert.equal(controller.getState().state, 'idle');
  assert.equal(status.getAttribute('role'), 'status');
  assert.equal(fixture.document.activeElement, primary.children[0]);
  assert.equal(observed[0], 'blocked');
  assert.equal(observed.at(-1), 'idle');
  assert.match(cssSource, /min-height:\s*44px/);
  assert.match(cssSource, /@media\s*\(max-width:\s*390px\)/);
  assert.doesNotMatch(cssSource, /overflow-x:\s*(?:scroll|auto)/);
  unsubscribe();
});

test('S4.3 composes one v2 recovery, commit and session shell graph', async () => {
  const productController = loadModule();
  const fixture = createFixture();
  const controller = productController.mount(fixture.options);

  await controller.setAuthenticated(true);
  await controller.startSession();

  assert.equal(fixture.calls.filter((value) => value === 'recovery.open').length, 1);
  assert.equal(fixture.calls.filter((value) => value === 'recovery.startNew').length, 1);
  assert.equal(fixture.calls.filter((value) => value === 'commit.create').length, 1);
  assert.equal(fixture.calls.filter((value) => value === 'shell.mount').length, 1);
  assert.equal(fixture.calls.filter((value) => value === 'shell.open').length, 1);
  assert.equal(controller.getState().state, 'editing');
  assert.equal(controller.getState().active_surface, 'session');
  assert.deepEqual(
    JSON.parse(JSON.stringify(controller.preflightSessionCommit())),
    {
      state: 'ready',
      reason: null,
      focus_target: null,
      intent_present: false
    }
  );
  assert.equal(fixture.calls.filter((value) => value === 'commit.preflight').length, 1);

  fixture.getCommit().publish(freezeCommitState('committed'));
  fixture.getCommit().publish(freezeCommitState('committed'));
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(controller.getState().state, 'committed');
  assert.deepEqual(
    fixture.calls.filter((value) => value.startsWith('refreshActivityConsumers')),
    ['refreshActivityConsumers:0']
  );
});

test('R14 redundant authenticated lifecycle events preserve the active session surface', async () => {
  const productController = loadModule();
  const fixture = createFixture();
  const controller = productController.mount(fixture.options);

  await controller.setAuthenticated(true);
  await controller.startSession();
  assert.equal(controller.getState().state, 'editing');
  assert.equal(controller.getState().active_surface, 'session');

  await controller.setAuthenticated(true);

  assert.equal(controller.getState().state, 'editing');
  assert.equal(controller.getState().active_surface, 'session');
  assert.equal(fixture.calls.filter((value) => value === 'recovery.open').length, 1);
  assert.equal(fixture.calls.filter((value) => value === 'commit.create').length, 1);
  assert.equal(fixture.calls.filter((value) => value === 'shell.mount').length, 1);
  assert.equal(fixture.calls.filter((value) => value === 'shell.open').length, 1);
  assert.equal(fixture.calls.includes('shell.destroy'), false);
});

test('R14 composes selected draft semantics through real data access without RPC or retry drift', async () => {
  const requestId = 'aaaaaaaa-0000-4000-8000-000000000001';
  const v2Composition = createCompositionDataAccess();
  const v2Fixture = createFixture({
    semanticsVersions: v2Composition.semanticsByVersion,
    dataAccess: v2Composition.dataAccess
  });
  const v2Controller = loadModule().mount(v2Fixture.options);
  await v2Controller.setAuthenticated(true);
  await v2Controller.startSession();

  const v2Payload = makeCompositionPayload(2);
  const v2Before = JSON.stringify(v2Payload);
  const commitV2 = () => v2Fixture.getCommitOptions().commitSession({ requestId, payload: v2Payload });
  const created = await commitV2();
  const replayed = await commitV2();

  assert.equal(created.outcome, 'created');
  assert.equal(replayed.outcome, 'replayed');
  assert.equal(created.session.items[0].catalog_version, 2);
  assert.equal(JSON.stringify(v2Payload), v2Before);
  assert.equal(v2Composition.state.requests.length, 2);
  assert.equal(new Set(v2Composition.state.requests.map(({ body }) => body)).size, 1);
  const v2Body = JSON.parse(v2Composition.state.requests[0].body);
  assert.deepEqual(Object.keys(v2Body), ['p_request_id', 'p_payload']);
  assert.equal(v2Body.p_request_id, requestId);
  assert.equal(v2Body.p_payload.catalog_version, 2);
  assert.equal(v2Composition.state.requests[0].body.includes('semantics'), false);
  assert.equal(JSON.stringify(v2Composition.state.diagnostics).includes(requestId), false);
  assert.equal(JSON.stringify(v2Composition.state.diagnostics).includes('composition-sensitive-marker'), false);

  const v1Composition = createCompositionDataAccess();
  const v1Fixture = createFixture({
    initialRecoveryState: 'recoverable',
    recoveredCatalogVersion: 1,
    semanticsVersions: v1Composition.semanticsByVersion,
    dataAccess: v1Composition.dataAccess
  });
  const v1Controller = loadModule().mount(v1Fixture.options);
  await v1Controller.setAuthenticated(true);
  await v1Controller.continueSession();
  const recovered = await v1Fixture.getCommitOptions().commitSession({
    requestId,
    payload: makeCompositionPayload(1)
  });

  assert.equal(recovered.outcome, 'created');
  assert.equal(recovered.session.items[0].catalog_version, 1);
  assert.equal(v1Composition.state.requests.length, 1);
  const v1Body = JSON.parse(v1Composition.state.requests[0].body);
  assert.deepEqual(Object.keys(v1Body), ['p_request_id', 'p_payload']);
  assert.equal(v1Body.p_payload.catalog_version, 1);
  assert.ok(v1Fixture.calls.includes('resolveSemantics:1'));
});

test('S4.3 restores with the draft catalog version instead of current v2', async () => {
  const productController = loadModule();
  const fixture = createFixture({
    initialRecoveryState: 'recoverable',
    recoveredCatalogVersion: 1
  });
  const controller = productController.mount(fixture.options);

  await controller.setAuthenticated(true);
  assert.equal(controller.getState().state, 'recoverable');
  await controller.continueSession();

  assert.ok(fixture.calls.includes('recovery.continueSession'));
  assert.ok(fixture.calls.includes('resolveSemantics:1'));
  assert.equal(controller.getState().state, 'editing');
});

test('S4.3 logout waits for commit settlement, flushes and never discards', async () => {
  const productController = loadModule();
  const fixture = createFixture();
  const controller = productController.mount(fixture.options);
  await controller.setAuthenticated(true);
  await controller.startSession();
  fixture.getCommit().publish(freezeCommitState('preparing', null, true));

  let logoutSettled = false;
  const logout = controller.setAuthenticated(false).then(() => {
    logoutSettled = true;
  });
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(logoutSettled, false);
  assert.equal(fixture.calls.includes('recovery.flush'), false);
  assert.equal(fixture.calls.includes('commit.destroy'), false);

  fixture.getCommit().publish(freezeCommitState('unknown', 'REQUEST_FAILED', true));
  await logout;
  assert.equal(logoutSettled, true);
  assert.ok(fixture.calls.indexOf('recovery.flush') < fixture.calls.indexOf('commit.destroy'));
  assert.equal(fixture.calls.includes('recovery.discard'), false);
  assert.equal(controller.getState().state, 'blocked');
  assert.equal(controller.getState().reason, 'auth_required');
});

test('S4.4 unknown close and reopen keeps the same commit controller for retry', async () => {
  const productController = loadModule();
  const fixture = createFixture();
  const controller = productController.mount(fixture.options);
  await controller.setAuthenticated(true);
  await controller.startSession();
  fixture.getCommit().publish(freezeCommitState('unknown', 'REQUEST_FAILED', true));

  assert.equal(await controller.requestClose(), true);
  assert.equal(controller.getState().state, 'unknown');
  assert.equal(controller.getState().active_surface, 'entry');
  await controller.continueSession();

  assert.equal(controller.getState().state, 'unknown');
  assert.equal(controller.getState().active_surface, 'session');
  assert.equal(fixture.calls.filter((value) => value === 'commit.create').length, 1);
  assert.equal(fixture.calls.filter((value) => value === 'recovery.open').length, 1);
});

test('S4.3 failed logout flush preserves the live recovery composition', async () => {
  const productController = loadModule();
  const fixture = createFixture({ flushFails: true });
  const controller = productController.mount(fixture.options);
  await controller.setAuthenticated(true);
  await controller.startSession();

  await controller.setAuthenticated(false);
  assert.equal(controller.getState().state, 'blocked');
  assert.equal(controller.getState().reason, 'recovery_flush_failed');
  assert.equal(fixture.calls.includes('shell.destroy'), false);
  assert.equal(fixture.calls.includes('commit.destroy'), false);
  assert.equal(fixture.calls.includes('recovery.destroy'), false);
  assert.equal(fixture.calls.includes('recovery.discard'), false);
});

test('S4.3 explicit recovered-draft discard uses only the normal recovery path', async () => {
  const productController = loadModule();
  const fixture = createFixture({
    initialRecoveryState: 'recoverable',
    confirmDiscard: true
  });
  const controller = productController.mount(fixture.options);
  await controller.setAuthenticated(true);

  assert.equal(await controller.discardRecoveredSession(), true);
  assert.equal(fixture.calls.filter((value) => value === 'recovery.discard').length, 1);
  assert.equal(fixture.calls.filter((value) => value === 'recovery.open').length, 2);
  assert.equal(fixture.calls.includes('commit.create'), false);
  assert.equal(controller.getState().state, 'idle');
});

test('S4.5 composes guarded history and safe export without health data events', async () => {
  const productController = loadModule();
  const fixture = createFixture();
  const controller = productController.mount(fixture.options);
  await controller.setAuthenticated(true);

  await controller.openHistory();
  const historyOptions = fixture.getHistoryOptions();
  assert.deepEqual(Object.keys(historyOptions.adapter), [
    'listSessions',
    'loadSessionDetail',
    'replaceSession',
    'deleteSession'
  ]);
  historyOptions.createCorrection({ catalog_version: 1 });
  assert.ok(fixture.calls.includes('correction.create:1'));
  assert.equal(controller.getState().state, 'history');

  await controller.requestClose();
  await controller.openExport();
  assert.ok(fixture.getExportRoot());
  assert.equal(controller.getState().state, 'export');
  assert.doesNotMatch(source, /CustomEvent\([^)]*,|console\.|localStorage/);
});

test('S4.5 rolls partial history and export composition back before exposure', async () => {
  const productController = loadModule();
  const historyFixture = createFixture();
  historyFixture.options.sessionHistoryShell.mount = () => {
    throw new Error('safe fixture shell failure');
  };
  const historyProduct = productController.mount(historyFixture.options);
  await historyProduct.setAuthenticated(true);
  await assert.rejects(
    historyProduct.openHistory(),
    (error) => error.code === 'HISTORY_COMPOSITION_FAILED'
  );
  assert.equal(historyFixture.hosts[2].children.length, 0);
  await historyProduct.destroy();

  const exportFixture = createFixture();
  exportFixture.options.coachingExportShell.mount = () => {
    throw new Error('safe fixture shell failure');
  };
  const exportProduct = productController.mount(exportFixture.options);
  await exportProduct.setAuthenticated(true);
  await assert.rejects(
    exportProduct.openExport(),
    (error) => error.code === 'EXPORT_COMPOSITION_FAILED'
  );
  assert.equal(exportFixture.hosts[3].children.length, 0);
});

test('S4.3 unknown recovery is quarantined and cannot be discarded', async () => {
  const productController = loadModule();
  const fixture = createFixture({ initialRecoveryState: 'blocked' });
  const controller = productController.mount(fixture.options);
  await controller.setAuthenticated(true);

  assert.equal(controller.getState().state, 'blocked');
  assert.equal(controller.getState().reason, 'unknown_recovery_schema');
  await assert.rejects(
    controller.discardRecoveredSession(),
    (error) => error.code === 'INVALID_STATE'
  );
  assert.equal(fixture.calls.includes('recovery.discard'), false);
});


test('C4 failed Protein refresh keeps committed state; only explicit Retry calls Protein again', async () => {
  const fixture = createFixture();
  let attempts = 0;
  fixture.options.refreshProteinTargets = async (trigger) => {
    assert.equal(trigger, 'activity_save');
    if (++attempts === 1) throw new Error('private transport error');
    return { ok: true };
  };
  const controller = loadModule().mount(fixture.options);
  await controller.setAuthenticated(true);
  await controller.startSession();
  fixture.getCommit().publish(freezeCommitState('committed'));
  fixture.getCommit().publish(freezeCommitState('committed'));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(attempts, 1);
  assert.equal(controller.getState().state, 'committed');
  assert.equal(fixture.getShell().protein.status, 'error');
  assert.equal(fixture.getShell().protein.message, 'Training gespeichert; Proteinziel noch nicht aktualisiert.');
  fixture.getShell().protein.retry();
  fixture.getShell().protein.retry();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(attempts, 2);
  assert.equal(fixture.getShell().protein.status, 'ready');
  assert.equal(fixture.calls.filter(x => x === 'commit.create').length, 1);
});

test('C4 observes confirmed History correction and delete once and skips error/unknown states', async () => {
  const fixture = createFixture();
  let listener;
  fixture.options.sessionHistory.create = () => ({
    refreshAdmission() {}, destroy() {}, subscribe(fn) { listener = fn; return () => { listener = null; }; }
  });
  const controller = loadModule().mount(fixture.options);
  await controller.setAuthenticated(true);
  await controller.openHistory();
  const next = (correction, deletion) => listener({ correction: { status: correction }, deletion: { status: deletion } });
  next('unknown', 'error'); next('refreshing', 'idle'); next('confirmed', 'idle');
  next('confirmed', 'idle'); next('confirmed', 'deleting'); next('confirmed', 'confirmed');
  next('confirmed', 'confirmed');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(fixture.calls.filter(x => x.startsWith('refreshProteinTargets')),
    ['refreshProteinTargets:activity_correction', 'refreshProteinTargets:activity_delete']);
  await controller.destroy();
  assert.equal(listener, null);
});

test('C4 restored stale marker presents a retry without replaying an Activity write', async () => {
  const fixture = createFixture();
  fixture.options.getProteinRefreshState = () => ({ status: 'error', trigger: 'activity_delete' });
  const controller = loadModule().mount(fixture.options);
  await controller.setAuthenticated(true);
  const element = fixture.hosts[0].children[0];
  assert.equal(element.children[2].textContent, 'Training gelöscht; Proteinziel noch nicht aktualisiert.');
  assert.equal(element.children[3].hidden, false);
  assert.equal(fixture.calls.some(x => x.startsWith('refreshProteinTargets')), false);
});
