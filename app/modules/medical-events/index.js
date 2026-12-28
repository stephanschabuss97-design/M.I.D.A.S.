(() => {
  'use strict';
  const modules = window.AppModules ||= {};
  const reportNote = 'Gespeicherte Berichte bleiben unverändert und können frühere Angaben weiterhin enthalten.';
  const planned = n => n >= 4 ? 'Erscheint in neuen Berichten, deren Zeitraum sich mit dem Ereignis überschneidet.' :
    'Wird in neue Berichte nicht übernommen.';
  const date = day => day.split('-').reverse().join('.');
  const period = row => row.date_to ? date(row.date_from) + ' – ' + date(row.date_to) :
    'Seit ' + date(row.date_from);

  // Only static markup here. All stored text is inserted via textContent or value.
  const layout = `
    <form novalidate autocomplete="off">
      <fieldset class="event-editor">
        <label>Erkrankung oder Verletzung
          <input id="event-title" type="text" required spellcheck="false" autocorrect="off" placeholder="z. B. Erkältung">
        </label>
        <div class="event-dates">
          <label>Von<input id="event-from" type="date" required></label>
          <label>Bis <span>(optional)</span><input id="event-to" type="date"></label>
        </div>
        <p id="event-duration">Bis leer lassen, solange das Ereignis andauert.</p>
        <fieldset class="event-rating" aria-describedby="event-purpose">
          <legend>Persönliche Relevanz</legend>
          <div>${[1,2,3,4,5].map(n => `<label><input type="radio" name="relevance" value="${n}" required><span>${n}</span></label>`).join('')}</div>
        </fieldset>
        <p id="event-purpose" aria-live="polite"></p>
        <p id="event-impact" hidden>${reportNote}</p>
        <div class="event-actions">
          <button type="button" class="btn ghost" id="event-cancel" hidden>Abbrechen</button>
          <button type="submit" class="btn primary" id="event-save">Speichern</button>
        </div>
      </fieldset>
    </form>
    <p id="event-status" role="status" tabindex="-1"></p>
    <button type="button" class="btn ghost" id="event-check" hidden>Speicherstand prüfen</button>
    <div class="event-heading"><h3 tabindex="-1">Verlauf</h3></div>
    <ol id="event-list"></ol>
    <p id="event-load" role="status"></p>
    <button type="button" class="btn ghost" id="event-more" hidden>Ältere laden</button>
    <dialog aria-labelledby="event-question" aria-describedby="event-which event-warning">
      <h3 id="event-question">Ereignis löschen?</h3>
      <strong id="event-which"></strong>
      <p id="event-warning">Nur dieser Eintrag wird gelöscht. ${reportNote}</p>
      <div class="event-actions">
        <button type="button" class="btn ghost" autofocus>Abbrechen</button>
        <button type="button" class="btn warn">Löschen</button>
      </div>
    </dialog>`;

  let dispose;
  // Only an opaque ID survives normal close within the current unlock.
  // A cancelled fetch cannot prove that the server discarded an insert.
  let unresolvedCreateId = null;
  modules.medicalEvents = {
    get active() { return !!dispose; },
    close() { dispose?.(); },
    forgetPendingCreate() { unresolvedCreateId = null; },
    open(panel, owner) {
      const api = modules.supabase;
      if (dispose || panel.hidden || panel !== document.getElementById('hubEventsPanel') ||
          !api.authGuardState.allowsEvents(owner)) throw new Error('events-locked');
      const controller = new AbortController();
      const scope = { owner, signal: controller.signal };
      const expiry = setTimeout(() => api.authGuardState.invalidate(), api.authGuardState.remaining());
      const current = () => !scope.signal.aborted && api.authGuardState.allowsEvents(owner);
      const body = panel.querySelector('.hub-panel-body');
      const scroll = panel.querySelector('.hub-panel-scroll');
      body.innerHTML = layout;
      const find = selector => body.querySelector(selector);
      const field = key => find('#event-' + key);
      const form = find('form'), editor = find('.event-editor'), title = field('title');
      const from = field('from'), to = field('to'), list = field('list'), dialog = find('dialog');
      const save = field('save'), cancel = field('cancel'), more = field('more');
      const status = field('status'), load = field('load'), check = field('check');
      let rows = [], editing = null, pending = null;
      let busy = false, reading = false, retry = false;
      dispose = () => {
        dispose = null;
        clearTimeout(expiry);
        controller.abort();
        dialog.close();
        form.reset();
        body.replaceChildren();
        rows = [];
        editing = pending = null;
      };

      function describe() {
        from.max = to.max = api.medicalToday();
        const n = Number(form.elements.relevance.value);
        field('purpose').textContent = n ? planned(n) :
          'Nur Stufen 4 und 5 erscheinen in neuen Arztberichten für den passenden Zeitraum.';
        field('duration').textContent = to.value ? 'Abgeschlossen am ' + date(to.value) + '.' :
          'Bis leer lassen, solange das Ereignis andauert.';
        to.min = from.value;
      }
      function reset(row = null) {
        editing = row;
        form.reset();
        from.value = row?.date_from || api.medicalToday();
        to.value = row?.date_to || '';
        title.value = row?.title || '';
        if (row) form.elements.relevance.value = String(row.relevance);
        field('impact').hidden = cancel.hidden = !row;
        save.textContent = row ? 'Änderung speichern' : 'Speichern';
        describe();
      }
      // One live panel, one operation. An unresolved write only offers a read.
      function controls() {
        editor.disabled = busy || !!pending;
        list.inert = busy || reading || !!pending || !!editing;
        more.disabled = reading || list.inert;
        save.disabled = reading || (retry && !rows.length);
        check.hidden = !pending || busy;
      }
      function announce(message) {
        status.textContent = message;
        if (message) status.focus();
      }
      function focusRow(index) {
        const row = list.children[index] || list.lastElementChild;
        (row?.querySelector('button') || find('h3')).focus();
      }
      function render() {
        list.replaceChildren();
        for (const [index, row] of rows.entries()) {
          const item = document.createElement('li');
          item.innerHTML = `
            <div class="event-entry">
              <div class="event-time"><span></span><time></time></div>
              <strong></strong>
              <p></p>
            </div>
            <div class="event-actions">
              <button type="button" class="btn ghost">Bearbeiten</button>
              <button type="button" class="btn ghost">Löschen</button>
            </div>`;
          item.classList.toggle('ongoing', !row.date_to);
          item.querySelector('span').textContent = row.date_to ? 'Abgeschlossen' : 'Andauernd';
          item.querySelector('time').textContent = period(row);
          item.querySelector('strong').textContent = row.title;
          item.querySelector('p').textContent = 'Relevanz ' + row.relevance + ' · ' +
            (row.relevance >= 4 ? 'Für neue Arztberichte' : 'Nicht für neue Berichte');
          item.classList.toggle('planned', row.relevance >= 4);
          const [edit, remove] = item.querySelectorAll('button');
          edit.onclick = () => {
            reset(row);
            controls();
            announce('');
            scroll.scrollTop = 0;
            title.focus();
          };
          remove.onclick = () => {
            field('which').textContent = row.title + ' · ' + period(row) + ' · Relevanz ' + row.relevance;
            find('dialog .warn').onclick = () => {
              dialog.close();
              commit('delete', row, index);
            };
            dialog.showModal();
          };
          list.append(item);
        }
      }

      async function history(append = false, depth = 1) {
        if (reading || !current()) return;
        reading = true;
        const start = append ? rows.length : 0;
        load.textContent = 'Verlauf wird geladen …';
        controls();
        try {
          const next = append ? rows.slice() : [];
          let page;
          do {
            page = await api.readMedicalEvents(scope, { before: next.at(-1) });
            if (!current()) return;
            next.push(...page.items);
          } while (page.more && next.length < depth);
          if (new Set(next.map(row => row.id)).size !== next.length) throw new Error('events-changed');
          rows = next;
          render();
          load.textContent = rows.length ? '' : 'Noch keine Ereignisse eingetragen.';
          retry = false;
          more.hidden = !page.more;
          more.textContent = 'Ältere laden';
          if (append) queueMicrotask(() => { if (current()) focusRow(start); });
        } catch {
          if (!current()) return;
          if (!append) {
            rows = [];
            render();
          }
          load.textContent = 'Verlauf nicht vollständig geladen.';
          retry = true;
          more.hidden = false;
          more.textContent = 'Verlauf neu laden';
        } finally {
          reading = false;
          if (current()) controls();
        }
      }

      async function reconcile(manual = false) {
        if (!pending || busy || !current()) return;
        busy = true;
        controls();
        const { action, row, index, confirmed, conflict } = pending;
        try {
          const page = await api.readMedicalEvents(scope, { id: row.id });
          if (!current()) return;
          const actual = page.items[0];
          if (action === 'recover') {
            if (!actual && !manual) throw new Error('events-unknown');
            pending = null;
            if (actual) unresolvedCreateId = null;
            await history();
            if (current()) announce(actual ? 'Der vorherige Eintrag wurde gespeichert.' :
              'Eintrag noch nicht gefunden. Bitte prüfe den Verlauf vor dem Speichern.');
            return;
          }
          const matches = action === 'delete' ? !actual : actual &&
            ['title', 'date_from', 'date_to', 'relevance'].every(k => actual[k] === row[k]);
          if (!conflict && !confirmed && !matches && (!actual || actual.version === row.version)) {
            throw new Error('events-unknown');
          }
          const depth = rows.length;
          if (action === 'create') unresolvedCreateId = null;
          pending = null;
          reset();
          const changed = conflict || !matches || (confirmed && actual && actual.version !== confirmed);
          const message = changed ? 'Der Eintrag hat sich geändert. Bitte prüfe den aktuellen Verlauf.' :
            action === 'delete' ? 'Ereignis gelöscht.' :
            actual.date_to ? 'Abgeschlossenes Ereignis gespeichert.' : 'Andauerndes Ereignis gespeichert.';
          await history(false, depth);
          if (!current()) return;
          announce(message);
          if (action === 'delete' && rows.length) {
            busy = false;
            controls();
            focusRow(index);
          }
        } catch {
          if (!current()) return;
          const done = action === 'delete' ? 'Gelöscht.' : 'Gespeichert.';
          announce(confirmed ? done + ' Der aktuelle Stand konnte nicht geladen werden.' :
            conflict ? 'Konflikt. Bitte prüfe den Speicherstand.' :
            'Speicherstand unklar. Bitte prüfen, bevor du erneut einträgst.');
        } finally {
          busy = false;
          if (current()) controls();
        }
      }

      async function commit(action, row, index) {
        if (pending || busy || reading || !current()) return;
        busy = true;
        const recovering = !!unresolvedCreateId;
        if (action === 'create') unresolvedCreateId = row.id;
        pending = { action, row, index };
        controls();
        announce(action === 'delete' ? 'Wird gelöscht …' : 'Wird gespeichert …');
        try {
          const version = await api.writeMedicalEvent(scope, action, row);
          if (!current()) return;
          pending.confirmed = version;
        } catch (error) {
          if (!current()) return;
          if (error.message === 'events-rejected') {
            if (action === 'create' && !recovering) unresolvedCreateId = null;
            pending = null;
            busy = false;
            controls();
            announce('Nicht gespeichert. Bitte prüfe die Eingaben und das Datum.');
            return;
          }
          pending.conflict = error.message === 'events-conflict';
        }
        busy = false;
        await reconcile();
      }

      form.oninput = () => {
        status.textContent = '';
        describe();
      };
      form.onsubmit = event => {
        event.preventDefault();
        if (busy || reading || pending || save.disabled || !current()) return;
        const row = {
          id: editing?.id || unresolvedCreateId || crypto.randomUUID(), version: editing?.version ?? null,
          title: title.value.trim(), date_from: from.value, date_to: to.value || null,
          relevance: Number(form.elements.relevance.value)
        };
        const error = to.validity.badInput ? ['to', 'Bitte das Ende vollständig eingeben oder leer lassen.'] :
          api.medicalEventError(row);
        if (error) {
          status.textContent = error[1];
          (field(error[0]) || form.elements.relevance[0]).focus();
          return;
        }
        commit(editing ? 'update' : 'create', row);
      };
      cancel.onclick = () => {
        const index = rows.indexOf(editing);
        reset();
        controls();
        announce('');
        focusRow(index);
      };
      dialog.onclose = () => {
        if (dialog.open || !current()) return;
        field('which').textContent = '';
        find('dialog .warn').onclick = null;
      };
      find('dialog .ghost').onclick = () => dialog.close();
      dialog.onkeydown = event => event.stopPropagation();
      check.onclick = () => reconcile(true);
      more.onclick = () => history(!retry, rows.length);
      panel.addEventListener('keydown', event => {
        if (event.key !== 'Tab' || dialog.open) return;
        const last = [...panel.querySelectorAll('button:not(:disabled),input:not(:disabled)')]
          .filter(el => el.offsetWidth && !el.closest('[inert]')).at(-1);
        const first = panel.querySelector('[data-panel-close]');
        if (event.shiftKey ? event.target === first : event.target === last) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }, { signal: scope.signal });
      reset();
      scroll.scrollTop = 0;
      if (window.matchMedia('(pointer: coarse)').matches) {
        panel.querySelector('[data-panel-close]').focus({ preventScroll: true });
      } else {
        title.focus({ preventScroll: true });
      }
      if (unresolvedCreateId) {
        pending = { action: 'recover', row: { id: unresolvedCreateId } };
        reconcile();
      } else {
        history();
      }
    }
  };
})();
