# ZEIT-EX-03 – Trendpilot Weekly und integrierter Betrieb

## Identität und Startkarte

- **EXECUTION · Owner und Dokumentationsowner Stephan · DONE / S6 / STOP.**
  12. Dezember 2026. [Parent ZEIT/W3][parent]. Prozess- und
  QA-Adoption, Dirty Boundary sowie Capability-Receipt stehen im Parent.
  Der lokale ausführbare Freeze steht in [EV-FR03][evidence].
- **Eigenständiges Ergebnis.** Trendpilot ist als separater Supabase-Wochenjob
  technisch und fachlich nachweisbar. Der Auftrag schließt außerdem den
  Betriebsabgleich aller drei migrierten Jobs ab. R3, voraussichtlich **medium**
  mit gültigen Vorgängernachweisen. Vertiefter Review für State-/Event-Writes,
  Zeitraum, Dedupe, ACK und konsistenten Betrieb. Client-Einstellung
  `NOT_OBSERVABLE`. Nach Autorisierung autonom bis S6 innerhalb grüner Gates.
- **Lesepfad.** [AGENTS](../../AGENTS.md) → Parent/ZEIT-D03 → diese Startkarte,
  Findings und [Evidence][evidence] → Status/Diff und betroffene Verträge. W1/W2
  S6 und gültige Transport-/Consumer-Belege sind Voraussetzung. Bestehende und
  spätere fremde Arbeit schützen.

## Scope, Acceptance und Gates

- **Zeitgeber und Handler.**
  [.github/workflows/trendpilot.yml][github-workflows-trendpilot-yml],
  [midas-trendpilot][edge], eigener
  Cron-/Rollback-Delta und betroffene Betriebsquellen. Weiter
  `trigger=scheduler`, dedizierter `TRENDPILOT_SECRET_KEY` als `apikey` und
  fester Owner. Die Wochen-URL vor dem Wechsel wertfrei dem bestätigten
  Produktionsziel zuordnen. Optionaler Datumsbereich und User-Bearer bleiben
  kompatibel. Der Betriebsstatus unterscheidet Verarbeitung mit und ohne
  Event-Resultate sowie Transport-, Vertrags- und Verarbeitungsfehler.
  Eine leere Eventliste sagt nichts über State-Schreibwirkung aus.
- **Direkte Consumer einzeln prüfen.** [Trendpilot-Modul][trend],
  [Trendpilot-App][trendpilot-app],
  [Events/Ack-API](../../app/supabase/api/trendpilot.js) und der betroffene
  Activity-Kontext. Verarbeitung von Blutdruck, Gewicht und Labor im bestehenden
  medizinischen Vertrag. Die Engine verwendet ohne explizite Range 56
  Kalendertage einschließlich des aktuellen Wiener Datums. `trendpilot_state`,
  `trendpilot_events`, Event-/Range-Identity, ACK, fortgesetzte Fenster und
  Aktivitätskontext gemäß bestehendem Vertrag erhalten.
- **Schutz.** Keine stillen Severity-/Baseline-/Berechnungsänderungen, neuen
  klinischen Hinweise, Änderungen an Doctor/Reports oder Anpassung des
  Proteinfilters für Trendpilot. Geänderte Antwort, Monitoring, Fehlerkorrektur
  oder gezielte Dedupe-Härtung brauchen einen belegten Bedarf und kompatible
  direkte Consumer. Integrationsabgleich bedingt keine erneute Datenmigration
  der vorherigen Jobs.
- **Acceptance.** Genau eine Trendpilot-Produktionsquelle, ein echter geplanter
  Lauf mit erwarteter Range und klassifiziertem Ergebnis, auch bei legitimen
  null Events. Unveränderte State-/Event-Writes, ACKs und Fensterfortsetzung
  werden über passende gültige Belege abgesichert. Geänderte Schreib- oder
  Lesepfade brauchen einen gezielten neuen Nachweis. Je Zeitjob sind die
  aktive Quelle, aktuelle Ausführung und Rückkehr-/Pauseanweisung
  nachvollziehbar. Die alten DB-Aufräumjobs werden nur auf unveränderte
  Konfiguration abgeglichen.

- **G-EXEC-03** · Erteilt am 12. Dezember 2026 für die lokale Ausführung
  nach S4R.
- **G-03-ZEIT** · Erteilt am 12. Dezember 2026. Freitag 02:00 Uhr
  `Europe/Vienna` wie Protein. Der erste mögliche Termin ist am
  18. Dezember um 01:00 UTC. Das erwartete Fachfenster reicht vom
  24. Oktober bis einschließlich 18. Dezember 2026. Siehe ZEIT-D03.
- **G-03-SQL-READ** · Erteilt und unter EV-PRE03 ausgeführt. Die vier
  geschützten Jobs und die Cron-Kapazität sind bestätigt.
- **G-03-BIND-READ** · Erteilt und unter EV-PRE03 wertfrei ausgeführt.
- **G-03-SQL-PROVISION / G-03-SECRET / G-03-DEPLOY** · Erteilt und
  bis zum inaktiven, geprüften Postimage ausgeführt. EV-W03.1/02.
- **G-03-GITHUB / G-03-CRON** · Erteilt und unter EV-W03.3 ausgeführt.
- **G-03-RUN** · Erteilt für einen einmalig vorgezogenen echten
  Cron-Lauf mit Rückstellung auf den Dauerplan. Termin und Delta-Checks
  stehen in EV-R03. Der erste reguläre Freitagslauf bleibt separat.
- **G-03-PUBLISH** · Erteilt nach bestandenem Produktivlauf und
  Rückstellung. Gilt für den begrenzten Commit und Push auf `main`
  einschließlich Stilllegung des alten Zeittriggers und Dispatchs.

## Quellen, Baseline und Risiken

- EV-B01–B03 decken die Planungsbaseline. [Trendpilot][trend],
  [Supabase Core][core], [Operatorzuordnung][operator], [PT-012–016][qa] und
  [HCR-030][hcr-030] bestimmen die direkten Verträge. Vor S4R W1/W2-Identitäten,
  Remote-Ziel, Range-/Write-/ACK-Pfade sowie direkt betroffene Consumer aktuell
  prüfen. Auth-, Provider-, Schema-, Filter-/Zeit- und Eventdelta invalidieren
  jeweils den zugehörigen Teilnachweis.
- **F01 Datum und Dataset.** Die gleiche Uhrzeit in verschiedenen Zeitzonen kann
  ein anderes Wiener Datum bedeuten. Auch beim selben Datum kann ein späterer
  Lauf weitere inzwischen eingetroffene Eingaben sehen. Bei geänderter
  Zeitbasis oder Range vergleichen wir auf identischem synthetischen
  Datenstand. Leere Ergebnisse erhalten eine eigene Ergebnisklasse.
- **F02 Dedupe und Teilwirkung.** Event-Upsert garantiert kein sicheres
  Nebeneinander zweier Läufe. State- und Event-Schritte sowie ein gleichzeitiges
  Nutzer-ACK können separat wirken. Teilwirkung, Wiederholung und ACK nur
  gezielt neu testen, wenn ein entsprechender Schreibpfad geändert wird.
  Einen unbekannten Produktionsausgang vor Ersatzlauf klären.
- **F03 Privacy und Integration.** Antwort kann sensible Aggregationen oder
  Events enthalten. Ergebnis bewusst reduzieren, Health- und Activity-Payloads
  weder loggen noch dauerhaft in Cron-Runs speichern. Ist-Betrieb aller drei
  Jobs wertfrei mit Vorgängerbelegen abgleichen.

## Phasen

- **S1** · `PASS / EV-S1-03` · Gültige W1/W2-Receipts, alten Workflow und den
  Aufruf des bestehenden Trendpilot-Handlers abgleichen. Nur für konkrete
  Deltas die betroffene Range, den Writer oder Consumer vertiefen.
- **S2** · `PASS / EV-S2-03` · Termin, Range, Ergebnisklassen und sicherer
  Betrieb bei wiederholtem oder unklarem Lauf sind festgelegt.
- **S3** · `PASS / EV-S3-03` · Rollen, Antwortdaten, Datumsgrenzen, Dedupe,
  Teilpersistenz, ACK und Rückweg bewerten. Findings auf sichere Deltas,
  bestätigte Erhaltung oder fachliche Entscheidung disponieren.
- **S4R** · `PASS / EV-FR03` · S1–S3 final reviewen. Betroffene Dateien, Inputs,
  Rechte, gültige W1/W2-Quellen, lokale Preimages, erwartete Produktions-
  und Rückbilder sowie gekürzte Delta-Checks einfrieren. Das Live-Preimage
  ist Teil des produktiven S5-Preflights. Ein für den Freeze zwingender
  Live-Read braucht seine eigene Autorisierung.
- **S4** · `PASS / EV-L03` · Job, Vermittlung und Rückweg lokal umgesetzt.
- **S5** · `PASS` · Lokale Prüfungen, CodeRabbit, produktiver Preflight,
  Wechsel, echter vorgezogener Termin und Rückstellung des Dauerplans
  sind belegt. Integration und veröffentlichte Stilllegung in EV-R03/W03.
- **S6** · `PASS / EV-S603` · Trendpilot-/Backend-/Betriebsdoku,
  Operatorzuordnung, QA und Changelog veröffentlicht. Aktive Zuordnung
  und Rückwege abgeglichen. Roadmap, Strategie, Parent und Evidence
  archiviert und nachgeprüft.

S1, S2, S3 und S4R schließen jeweils mit nativem Full Contract Review und
Findingsdisposition nach [BLUEPRINT][blueprint].

### S4 – geplante Blöcke

1. **S4.1 Wochenjob konfigurieren.** Bewährten Transport mit eigenem
   SQL-/Rollbackdelta, festem Endpunkt und eigenem Key aus der
   Edge-Secret-Map anbinden.
   Termin und neue Bindung prüfen, gültige Transportbelege übernehmen.
2. **S4.2 Fachhandler und direkte Consumer.** Bestätigte Vertragslücken
   oder konkret nötige Betriebsdiagnose abdecken. Tests auf das geänderte
   Ergebnis-Mapping oder den konkret geänderten Writer/Consumer begrenzen.
3. **S4.3 Umschaltung und integrierter Betriebsweg.** Eigenen Wechsel und
   Rückweg vorbereiten. Bestehende Schritte für die drei Jobs zu einem
   nachvollziehbaren Betriebsweg bündeln. Der operative Zustand wird in S5 und
   S6 über gültige Einzelbelege, Zustand und Linkprüfung bestätigt.

### S5 – Gezielte Prüfungen

- **EX03-T01 · Ergebnis-Mapping und Zeitbezug.** Das neue Mapping mit
  repräsentativen Antwortbeispielen prüfen, darunter ein erfolgreiches
  Ergebnis ohne Events. Die reduzierte Ausgabe leitet daraus keine Aussage
  über State-Writes ab. Nur bei geändertem Zeit-/Range-Vertrag die davon
  betroffene Wiener Datumsgrenze zusätzlich isoliert prüfen.
- **EX03-T02 · Bedingt für geänderte Writer oder Consumer.** Bei einem
  Delta an State-/Event-Writes, Dedupe, ACK oder Fensterfortsetzung nur
  den konkret betroffenen Schreib- oder Lesepfad isoliert prüfen.
  Änderungen an der Anzeige am Desktop beobachten. Unveränderte
  Bereiche behalten ihre bisherigen Nachweise. [Push-/Trendpilot-QA][qa]
- **EX03-T03 · Neuer Wochenjob.** Termin, genau einen aktiven Aufrufer
  und die Trendpilot-spezifische Ziel-/Caller-Bindung prüfen. Unveränderten
  Transport, Rollen und Speichermechanismus aus W1/W2 übernehmen.
- **EX03-T04 · produktiver Terminnachweis und Betriebsabgleich**
  - Nach Freigabe echten Trendpilot-Wochenlauf und dessen Ergebnis prüfen.
    Drei Zeitjobs und zwei DB-Aufräumjobs wertfrei mit der Sollkonfiguration
    und gültigen Vorgängernachweisen vergleichen.
  - Termin, ausgewertetes Wiener Datumsfenster und Ergebnisklasse sind
    zuordenbar. Der Abgleich der anderen Jobs prüft Zuordnung und
    Konfiguration. Weitere Laufzeitprüfungen folgen nur bei tatsächlicher
    Änderung.

EX03-T01 und EX03-T03 lokal `PASS`. EX03-T02 `NOT_REQUIRED`.
EX03-T04 `PASS` für vorgezogenen Termin, Rückstellung und Cron-Abgleich.
Dauerhafte Prüfaussagen stehen in PT-020 und PT-021.
S5-Versuchsbuch für CodeRabbit in EV-CR03 nach [BLUEPRINT][blueprint].

## Rückweg und Resume

Vor der Aktivierung nur Trendpilot auf GitHub pausieren und laufende Aufrufe
abschließen lassen. Für einen etwaigen Edge-Deploy Caller-Kompatibilität
vorab belegen oder erst nach der GitHub-Pause deployen. Nach Abnahme die
versionierte Stilllegung gemäß Parent auf `main` prüfen. Bei Störung nur den
neuen Trendpilot-Job stoppen und State-/Event-Teilwirkung vor Rückkehr oder
Ersatzlauf klären. Bestehende Events und ACKs bleiben geschützt. Soll ein
Caller mit ungekürzter Ausgabe wieder aktiv werden, braucht diese Wirkung
eine explizite Entscheidung. GitHub-Rückweg erst nach echtem Zeitplanlauf als
funktionsfähig werten. W1/W2 bleiben bei einem Trendpilot-Problem aktiv,
solange der Fehler die gemeinsame Betriebsbasis nicht betrifft. Gemeinsame
Änderungen haben eine eigene Auswirkungs- und Rückwegprüfung.

**DONE / S6 / STOP am 12. Dezember 2026.** EV-R03 hält den produktiven
Lauf, die Rückstellung und die erste reguläre Freitagsbeobachtung fest.
Die akzeptierte Rückweggrenze umfasst isolierten Rückbau und den
dokumentierten früheren GitHub-Aufruf. Der produktive Rücklauf bleibt
`NOT_RUN`. Kein Folgeauftrag begonnen.

[parent]: <MIDAS Zeitjobs Rolling Wave Roadmap (DONE).md>
[evidence]: <MIDAS Zeitjobs Evidence (DONE).md>
[blueprint]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md
[operator]: <../reference/supabase/MIDAS Supabase Operator Key and Store Map.md>
[edge]: ../../backend/supabase/functions/midas-trendpilot/index.ts
[trend]: <../modules/Trendpilot Module Overview.md>
[core]: <../modules/Supabase Core Overview.md>
[qa]: ../qa/push-trendpilot.md

[github-workflows-trendpilot-yml]: https://github.com/stephanschabuss97-design/M.I.D.A.S./blob/0c2772d5580b7472d7fd2b23dae65bf5bf1ae069/.github/workflows/trendpilot.yml
[trendpilot-app]: ../../app/modules/vitals-stack/trendpilot/index.js
[hcr-030]: ../qa/health-capture-reports.md#hcr-030---activity-v2-r12-protein-trendpilot-kompatibilität-bleibt-isoliert
