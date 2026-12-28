'use strict';

// The dialog lives only for the selected card. It never uses Capture's live inputs.
(function (modules) {
  const labels = {
    sys: 'Systolisch (mmHg)', dia: 'Diastolisch (mmHg)', pulse: 'Puls (/min)',
    kg: 'Gewicht (kg)', cm: 'Bauchumfang (cm)', fat_pct: 'Fett (%)', muscle_pct: 'Muskel (%)',
    egfr: 'eGFR (ml/min/1,73 m²)', creatinine: 'Kreatinin (mg/dl)', potassium: 'Kalium (mmol/l)',
    hba1c: 'HbA1c (%)', ldl: 'LDL (mg/dl)', ckd_stage: 'CKD-Stufe',
    comment: 'Kommentar', text: 'Tagesnotiz'
  };
  const decimal = value => value.replace(/^0+(?=\d)/, '').replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  const numeric = key => !['comment', 'text', 'ckd_stage'].includes(key);
  const el = (tag, text, css) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (css) node.className = css;
    return node;
  };
  function button(text, run, css = 'ghost') {
    const node = el('button', text, 'btn ' + css);
    node.type = 'button';
    node.addEventListener('click', run);
    return node;
  }

  function buildFields(form, row, deleting) {
    const { type, fields } = row;
    const ranges = type === 'note' || type === 'activity_event' ? {} :
      modules[type === 'lab_event' ? 'lab' : type].correctionRanges;
    const keys = Object.keys(ranges);
    if (type === 'lab_event') keys.push('ckd_stage');
    if (type === 'lab_event' || type === 'bp') keys.push('comment');
    if (type === 'note') keys.push('text');
    if (type === 'activity_event') {
      const summary = el('p', fields.activity + ' · ' + fields.duration_min + ' Min', 'full');
      if (fields.note) summary.append(el('span', ' · ' + fields.note));
      form.append(summary);
    }
    const inputs = new Map();
    for (const key of keys) {
      const field = el('label', labels[key]);
      const input = key === 'ckd_stage' ? document.getElementById('labCkdStage').cloneNode(true)
        : el(numeric(key) ? 'input' : 'textarea');
      input.removeAttribute('id');
      input.name = key;
      input.autocomplete = 'off';
      input.disabled = deleting;
      if (numeric(key)) input.inputMode = type === 'bp' ? 'numeric' : 'decimal';
      if (input.tagName === 'TEXTAREA') {
        field.className = 'full';
        input.rows = key === 'text' ? 5 : 3;
      }
      const raw = fields[key] ?? '';
      input.value = numeric(key) ? raw.replace('.', ',') : raw;
      if (numeric(key) && raw.length > 10) field.className = 'full';
      if (key === 'ckd_stage' && input.value !== raw) throw new Error('Unsupported stage');
      field.append(input);
      form.append(field);
      inputs.set(key, { input, original: input.value });
    }
    const dirty = () => [...inputs.values()].some(({ input, original }) => input.value !== original);
    function changes() {
      const patch = {};
      const values = {};
      function invalid(key, message) {
        inputs.get(key).input.focus();
        throw new Error(message);
      }
      for (const [key, { input, original }] of inputs) {
        const raw = input.value;
        const value = numeric(key) ? raw.trim().replace(',', '.') : raw;
        if (!value.trim() && ['sys', 'dia', 'egfr', 'creatinine', 'text'].includes(key)) {
          invalid(key, labels[key] + ' fehlt.');
        }
        if (numeric(key) && value) {
          const [min, max] = ranges[key];
          if (value.length > 128 || !(type === 'bp' ? /^\d+$/ : /^\d+(?:\.\d+)?$/).test(value)
              || Number(value) < min || Number(value) > max) {
            invalid(key, labels[key] + ' bitte zwischen ' + String(min).replace('.', ',') + ' und ' + max + ' eingeben.');
          }
        }
        if (!numeric(key) && [...value].length > (type === 'bp' ? 500 : 2000)) {
          invalid(key, labels[key] + ' ist zu lang.');
        }
        values[key] = value.trim() ? value : null;
        if (raw !== original && (values[key] !== null || original !== '') &&
            !(numeric(key) && decimal(value) === decimal(original.replace(',', '.')))) {
          patch[key] = numeric(key) && values[key] ? decimal(value) : values[key];
        }
      }
      if (type === 'bp') {
        const sys = Number(values.sys), dia = Number(values.dia);
        if (modules.bp.validateMeasurement(sys, dia, values.pulse && Number(values.pulse))) {
          invalid('sys', 'Der systolische Wert muss über dem diastolischen liegen.');
        }
        if (modules.bp.highPressure(sys, dia) && !values.comment) {
          invalid('comment', 'Bitte ergänze einen Kommentar zu diesem Blutdruck.');
        }
      }
      if (type === 'body' && !values.kg && !values.cm) invalid('kg', 'Gewicht oder Bauchumfang fehlt.');
      return patch;
    }
    return { dirty, changes };
  }

  let active;
  function reset() {
    const previous = active;
    active = null;
    previous?.dialog.close();
    previous?.dialog.remove();
    window.removeEventListener('beforeunload', protect);
  }
  function protect(event) {
    if (active?.busy || active?.fields?.dirty()) {
      event.preventDefault();
      event.returnValue = true;
    }
  }

  async function commit(row, action, changes, current, owner) {
    const rpc = modules.supabase.correctHealthEvent;
    const local = window.reconcileEntry;
    await local(row, owner, current);
    if (!current()) return;
    let result;
    try {
      result = await rpc(row, current, action, changes);
    } catch { /* No retry, even after 401. Only a fresh read is allowed. */ }
    if (!current()) return;
    const observed = await rpc(row, current).catch(() => null);
    if (!current()) return;
    const confirmed = result?.status === action && (action === 'delete'
      ? observed?.status === 'missing' && result.version === row.version
      : observed?.status === 'read' && observed.version === result.version &&
        result.version !== row.version && Object.entries(changes).every(([key, value]) =>
          value === null ? !Object.hasOwn(observed.fields, key) : observed.fields[key] === value));
    let localFailed = false;
    // A read racing a timed-out request may still return the preimage.
    // Never unhide that copy while the server could still commit.
    if (observed?.status === 'read' && observed.version !== row.version) {
      try { await local(observed, owner, current, true); } catch { localFailed = true; }
    }
    return { confirmed, result, observed, localFailed };
  }

  function open({ targets, deleting, valid, finish, owner, date }) {
    if (active || !valid()) return;
    const dialog = el('dialog', '', 'doctor-correction');
    const task = active = { dialog };
    const current = () => task === active && valid();
    const title = el('h2', deleting ? 'Was möchtest du löschen?' : 'Was möchtest du bearbeiten?');
    title.id = 'correctionTitle';
    dialog.setAttribute('aria-labelledby', title.id);
    const form = el('form');
    const message = el('div', '', 'correction-message');
    message.setAttribute('role', 'status');
    const footer = el('div', '', 'correction-footer');
    const cancel = button('Abbrechen', () => close(true));
    const submit = el('button', deleting ? 'Löschen' : 'Speichern', deleting ? 'btn remove' : 'btn primary');
    submit.type = 'submit';
    footer.append(cancel);
    const choices = el('div', '', 'correction-choices');
    form.append(el('small', date), title, choices, message, footer);
    dialog.append(form);
    document.body.append(dialog);
    window.addEventListener('beforeunload', protect);
    function close(explicit) {
      if (task.busy || !current()) return;
      if (!explicit && task.fields?.dirty() && !window.confirm('Änderungen verwerfen?')) return;
      reset();
      finish();
    }
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape') event.stopPropagation();
    });
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(false); });
    async function select(target) {
      choices.remove();
      title.textContent = target.label + (deleting ? ' löschen?' : ' bearbeiten');
      message.textContent = 'Wird geladen …';
      try {
        const row = await modules.supabase.correctHealthEvent(target, current);
        if (!current()) return;
        if (row.status !== 'read') throw new Error('Missing');
        const grid = el('div', '', 'correction-grid');
        task.fields = buildFields(grid, row, deleting);
        task.row = row;
        form.insertBefore(grid, message);
        message.textContent = deleting ? 'Nur dieser Eintrag wird dauerhaft gelöscht.' : '';
        footer.append(submit);
        if (!deleting) {
          const first = grid.querySelector('input, textarea');
          first?.focus();
          first?.setSelectionRange(0, 0);
          if (first) first.scrollLeft = 0;
        }
        else cancel.focus();
      } catch {
        if (current()) message.textContent = 'Eintrag nicht verfügbar. Bitte lade die Einzelwerte erneut.';
      }
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!task.row || task.busy || !current()) return;
      let changes = {};
      if (!deleting) {
        try { changes = task.fields.changes(); } catch (error) { message.textContent = error.message; return; }
        if (!Object.keys(changes).length) return close(true);
      }
      if (!navigator.onLine) { message.textContent = 'Offline. Deine Eingabe bleibt hier offen.'; return; }
      task.busy = true;
      for (const input of form.elements) input.disabled = true;
      message.textContent = deleting ? 'Wird gelöscht …' : 'Wird gespeichert …';
      let outcome;
      try {
        outcome = await commit(task.row, deleting ? 'delete' : 'update', changes, current, owner);
      } catch {
        if (!current()) return;
        message.textContent = 'Lokale Sicherung fehlgeschlagen. Keine Änderung gesendet.';
        task.busy = false;
        for (const input of form.elements) input.disabled = deleting && !!input.name;
        return;
      }
      if (!current()) return;
      reset();
      finish({ ...outcome, row: task.row, changes, deleting });
    });
    if (targets.length > 1) {
      for (const target of targets) choices.append(button(target.label, () => select(target)));
    }
    dialog.showModal();
    if (targets.length === 1) select(targets[0]);
  }
  modules.doctorCorrections = { open, reset, button, get active() { return !!active; } };
})(window.AppModules);
