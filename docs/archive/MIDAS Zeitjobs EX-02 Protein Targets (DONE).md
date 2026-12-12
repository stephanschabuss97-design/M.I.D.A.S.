# ZEIT-EX-02 – Protein Targets Weekly

## Identität und Startkarte

- **EXECUTION · Owner und Dokumentationsowner Stephan · DONE / S6 / STOP.**
  12. Dezember 2026. [Parent ZEIT/W2][parent]. Autonomie `gated` bis S6
  dieser Execution. [EV-FR02][freeze] führt die lokale Scopefreigabe.
- **Eigenständiges Ergebnis.** Ein Supabase-Wochenjob erreicht den bestehenden
  getrennten Scheduler-Pfad und dokumentiert fachlichen Erfolg, legitimen Skip
  oder Fehler. Arztvorgaben und die App-Pfade behalten ihre Wirkung. R3,
  voraussichtlich **medium** bei Wiederverwendung des geprüften Transports.
  Vertiefter Review für Zeitgeber, Aufrufvertrag und betroffene Profilwrites.
  Client-Einstellung `NOT_OBSERVABLE`. Nach Autorisierung autonom bis S6
  innerhalb grüner Gates.
- **Resume-Einstieg.** [AGENTS](../../AGENTS.md) → Parent/ZEIT-D03 → diese
  Startkarte, Findings und [Evidence][evidence] → Status/Diff und betroffene
  Verträge. W1 S6 und dessen gültiger Transportbeweis sind Voraussetzung für den
  Auftrag. Kein Arbeitsbeginn oder Start von W3 aus diesem Entwurf. Bestehende
  und spätere fremde Arbeit schützen.

## Scope, Acceptance und Gates

- **Scheduler und Handler.**
  [.github/workflows/protein-targets.yml][github-workflows-protein-targets-yml],
  [midas-protein-targets][edge], eigener Cron-/Rollback-Delta und betroffene
  Betriebsquellen. Weiter
  `trigger=scheduler`, dedizierter `PROTEIN_TARGETS_SECRET_KEY` als `apikey`
  und fester Owner. Die Wochen-URL vor dem Wechsel wertfrei dem bestätigten
  Produktionsziel zuordnen. Scheduler-Aufruf ohne `force`. Nutzer-Bearer,
  Profil- und Activity-Verträge bleiben kompatibel.
- **Direkte Consumer einzeln prüfen.** [Protein-Modul][protein],
  [Protein-App](../../app/modules/vitals-stack/protein/index.js),
  [Gewichts-Save](../../app/modules/vitals-stack/vitals/body.js),
  [Activity-V2-Controller][activity-v2-controller] und
  [Hub-Zielanzeige](../../app/modules/hub/index.js). Der Handler bleibt einziger
  Eigentümer der Berechnung. Modernisierung umfasst sichere Ergebnisbewertung,
  nachvollziehbare Zweig-/Skip-Tests und belegte Fehlerkorrektur. Änderungen an
  Produktpfaden nur bei konkret betroffenen Deltas.
- **Geschützte Fachgrenzen.** Ärztlicher Faktor/Doctor-Lock,
  CKD-/Gewichts-/Einheiten- und Activity-V2-Regeln, Profilfelder und
  Fehlerverhalten gemäß Modulvertrag. SQL27-Proteinfilter nur für Protein. Keine
  neue Datenquelle oder Regel für medizinische Zielwerte. Änderungen an
  Activity-Schreibgrenze und fremden Zeitjobs sind außerhalb des Scopes.
- **Acceptance.** Genau eine aktive Produktionsquelle mit freigegebener
  Sollzeit. Ein echter geplanter Lauf belegt HTTP, Ergebnisklasse und
  Verarbeitung. Ein legitimer Skip zählt bei belegt funktionierendem
  Schreibpfad. Bleibt der Schreibpfad unverändert, genügt dafür ein passender
  gültiger Nachweis. Wird der Schreibpfad geändert, ist genau diese Wirkung
  isoliert zu prüfen. Betrieb, Rückweg und S6-Doku sind nutzbar.

- **G-EXEC-02** · Erteilt am 12. Dezember 2026 für die lokale Ausführung nach
  S4R. Produktive Wirkungen bleiben einzeln freizugeben.
- **G-02-ZEIT** · Erteilt am 12. Dezember 2026. Freitag 02:00 Uhr
  `Europe/Vienna`, nach dem Modell von EX-01. In UTC ist das im Winter
  Freitag 01:00 Uhr und im Sommer Freitag 00:00 Uhr.
- **G-02-SQL-READ** · Erteilt am 12. Dezember 2026 für EV-PRE02 nach
  Review-Disposition. Erfasst reduzierte Job-, ACL-, Edge- und
  GitHub-Metadaten sowie die wertfreie Ziel-/Caller-Bindung.
- **G-02-SQL-PROVISION / G-02-SECRET / G-02-DEPLOY** · Erteilt am
  12. Dezember 2026 für die inaktive Vorbereitung gemäß EV-PRE02. Einmal
  SQL 29 samt ACL und Postcheck, Verwendung der vorhandenen Schlüssel-
  bindungen und Deploy ausschließlich von `midas-protein-targets` und
  `midas-protein-scheduler`. Neue Einträge und Rotation haben ein eigenes
  Gate.
- **G-02-GITHUB / G-02-CRON / G-02-RUN** · Erteilt am 12. Dezember 2026.
  Pause, Drain und Aktivierung sind in EV-W02.3/.4 belegt. Freigegeben
  sind der reguläre Wochenlauf und sein reduzierter Lesepostcheck.
  Der alte manuelle Dispatch bleibt separat freizugeben.
- **G-02-PUBLISH** · Erteilt am 12. Dezember 2026 nach EV-R02 für den
  gezielten EX-02-Commit und Push auf `main`. Der Workflow bleibt bis
  zum Stilllegungspostcheck deaktiviert.
- **G-02-TESTTERMIN** · Erteilt am 12. Dezember 2026 für einen einzelnen
  echten vorgezogenen Cron-Termin des bestehenden Protein-Jobs, inklusive
  möglichem Profilupdate, reduziertem Postcheck und exakter Rückstellung.
  Der reguläre Freitagstermin bleibt die Sollzeit.
- **G-02-RÜCKWEG** · Stephan akzeptiert für EX-02 den geprüften isolierten
  Rückbau und das belegte GitHub-Preimage. Ein geplanter GitHub-Rücklauf
  nach Wiederherstellung bleibt `NOT_RUN`.

## Quellen, Baseline und Risiken

- EV-B01–B03 decken die Planungsbaseline ab. [Protein][protein],
  [Supabase Core][core], [Operatorzuordnung][operator], [IM-012/013][im] und
  [HCR-034][hcr] sind die direkten Verträge. Readiness für S4R hängt vom
  gültigen W1-Receipt, Source-/Branchabgleich und nativem Planreview ab.
  Live-Bundle und Laufzeit metadatenbezogen erst unter EV-PRE02 abgleichen.
  Bei App-/Handler-/Auth-/Store-/Zeit-Drift nur betroffenen
  Scope neu belegen.
- **F01 Konkurrenz.** Der Wochenlauf und ein App-Refresh können dieselbe
  Profilzeile bearbeiten. Serialisierung im Scheduler deckt den App-Pfad nicht
  ab. Einen Konflikttest nur einplanen, wenn die Änderung das
  Überlappungsrisiko berührt oder ein konkreter Befund einen Fix auslöst.
  Unsicherer Ausgang bleibt sichtbar und löst keine Wiederholung aus.
- **F02 Legitimer Skip und Arztbindung.** Doctor-Lock, fehlende Eingaben sowie
  unveränderter oder berechtigt übersprungener Stand sind getrennte Fälle. Ein
  grüner Wrapper ist kein Schreibnachweis. Ein Dry-Run hat keine Profilwirkung
  und kann sensible Eingaben zurückliefern. Betriebsstatus nur aus erlaubten
  Antwortfeldern ableiten.

## Phasen

- **S1** · `PASS` · W1-Identität, Workflow, Handler und direkte App-Consumer
  geprüft. Native Reviewdisposition in EV-S1-02.
- **S2** · `PASS` · Wiener Sollzeit, Scheduler-Identität, Ergebnis- und
  Write-Vertrag entschieden. Native Reviewdisposition in EV-S2-02.
- **S3** · `PASS` · Transportabhängigkeit, fehlende Inputs, Timeout,
  Rotationsgrenze und Rückweg geprüft. Native Reviewdisposition in EV-S3-02.
- **S4R** · `PASS / READY lokal` · Nativer Full Contract Review und
  ausführbarer lokaler Freeze in EV-FR02. Das Live-Preimage ist eine
  Postcondition des separat autorisierten EV-PRE02.
- **S4** · `PASS lokal` · SQL/Cron, Vermittlung, Ergebnisvertrag und
  Rückweg sind umgesetzt. Delta-/Consumerchecks in EV-L02. Während S4
  blieb der bisherige GitHub-Zeitgeber aktiv.
- **S5** · `PASS` · Lokale Prüfungen und nativer Full Review in EV-L02,
  CodeRabbit in EV-CR02. Produktivwechsel, genehmigter echter
  vorgezogener Cron-Termin und Rückstellung in EV-W02/EV-R02.
- **S6** · `PASS` · Protein-/Backend-/Betriebsdoku, Operatorzuordnung, QA
  und Changelog publiziert. Archivierung und Postchecks in EV-S602.

S1, S2, S3 und S4R schließen jeweils mit nativem Full Contract Review und
Findingsdisposition nach [BLUEPRINT][blueprint].

### S4 – geplante Blöcke

1. **S4.1 Wochenjob konfigurieren.** Bestehenden Transport mit eigenem
   SQL-/Rollbackdelta, festem Endpunkt und eigenem Vault-Namen anbinden.
   Neuen Job und seine Bindung am Stub prüfen. Bei Wegfall einer W1-Annahme
   nur den betroffenen Transportcheck neu öffnen.
2. **S4.2 Handler und Consumer prüfen.** Synthetische Fälle und bestehende
   Integrationstests verwenden. Gezielte Änderung am Scheduler-Ergebnis, Schutz
   oder betroffenen Modul nur bei erfasster Vertragslücke. Kompatible
   User-Response und direkte Consumer belegen.
3. **S4.3 Umschaltung vorbereiten.** GitHub-Preimage, Drain, freigegebener
   Wechsel außerhalb des Termins und fachliche Postconditions dokumentieren.
   Alter Workflow bleibt bis Abnahme rückführbar.

### S5 – Gezielte Prüfungen

- **EX02-T01 · Geänderte Ergebnisverarbeitung oder Schreibgrenze.**
  Ein bestehendes oder synthetisches Antwortbeispiel je neu behandelter
  Ergebnisklasse, etwa Profilupdate, Skip oder Fehler, für das neue Mapping
  verwenden. Ein tatsächlicher Profilwrite im isolierten Handler ist nötig,
  wenn der Schreibpfad betroffen ist oder kein passender gültiger Beleg
  vorliegt. Arzt-Lock, C4 und Profil-/Activity-Regeln nur bei direkt
  betroffenem Delta neu prüfen. [IM-012/013][im] · [HCR-034][hcr]
- **EX02-T02 · Neuer Wochenjob.** Termin, genau einen aktiven Aufrufer und
  die Protein-spezifische Ziel-/Caller-Bindung prüfen. Unveränderten
  Transport, Rollen und Speichermechanismus aus W1 übernehmen.
- **EX02-T03 · IM-013/HCR-034**
  - Reale App-Einstiege mit isolierten Daten prüfen, wenn sich ihr Pfad
    ändert. Bei identischem Pfad genügt ein passender gültiger Nachweis.
  - Refresh und Anzeige behalten ihren Vertrag. Retest bei betroffener
    Bridge, App-Response oder Anzeige.
- **EX02-T04 · produktiver Terminnachweis**
  - Nach Freigabe den echten Wochenlauf anhand reduzierter Betriebsdaten
    prüfen. Bei nötigem produktiven Postcheck dessen autorisierten Scope
    einhalten.
  - Geplanter Termin und Write, legitimer Skip oder Fehler sind erkennbar.
    Bei produktivem Skip den passenden Schreibnachweis verlinken.

Lokale EX02-T01/T02/T03 in EV-L02. EX02-T04 und der echte geplante
GitHub-Rücklauf stehen auf `NOT_RUN`. Die Zeitgeberverträge stehen in
[PT-018 und PT-019][qa]. S5-Versuchsbuch in EV-CR02.

## Rückweg und Resume

Nach Preflight nur den Protein-Workflow pausieren und laufende Aufrufe
abschließen lassen. Danach den neuen Job aktivieren. Für einen etwaigen
Edge-Deploy Caller-Kompatibilität vorab belegen oder erst nach der
GitHub-Pause deployen. Nach Abnahme die versionierte Stilllegung gemäß Parent
auf `main` prüfen. Bei Störung nur diesen Job nach genehmigtem Rückweg
stoppen. Unklaren Ausgang vor einem Ersatzlauf wertfrei klären. Produktive
Profilwerte bleiben bei der Wiederherstellung geschützt. GitHub zählt erst
nach einem bestätigten Zeitplanlauf als Rückweg. Soll ein Caller mit
ungekürzter Ausgabe wieder aktiv werden, braucht diese Wirkung eine
explizite Entscheidung.
Die Wiederherstellung der bisherigen YAML stellt auch deren Fixtermin
Freitag 01:00 UTC wieder her. Das ist im Sommer 03:00 Uhr Wien.

EV-R02 belegt den geplanten vorgezogenen Cron-Termin, das bestätigte
Profilupdate und den exakt wiederhergestellten Wochenplan. GitHub zeigt
den bisherigen Workflow als gelöscht. Der erste reguläre Freitagstermin
und ein echter GitHub-Rücklauf bleiben `NOT_RUN`. Der Auftrag endet nach
W2 S6. ZEIT-EX-03 braucht einen eigenen Auftrag.

[parent]: <MIDAS Zeitjobs Rolling Wave Roadmap (DONE).md>
[evidence]: <MIDAS Zeitjobs Evidence (DONE).md>
[blueprint]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md
[operator]: <../reference/supabase/MIDAS Supabase Operator Key and Store Map.md>
[edge]: ../../backend/supabase/functions/midas-protein-targets/index.ts
[protein]: <../modules/Protein Module Overview.md>
[core]: <../modules/Supabase Core Overview.md>
[im]: ../qa/intake-medication.md#im-012---protein-ziel-nutzt-ckd-fallback-konservativ
[hcr]: ../qa/health-capture-reports.md#hcr-034---c4-bewahrt-aktivität-und-isoliert-protein-berücksichtigung

[github-workflows-protein-targets-yml]: https://github.com/stephanschabuss97-design/M.I.D.A.S./blob/fdd11807a22c69102dbb33b4650eadb426ffedc5/.github/workflows/protein-targets.yml
[activity-v2-controller]: ../../app/modules/vitals-stack/activity/v2/activity-product-controller.js
[freeze]: <MIDAS Zeitjobs Evidence (DONE).md#ev-fr02--lokaler-ausführbarer-freeze>
[qa]: ../qa/push-trendpilot.md#pt-018---protein-zeitjob-bindet-den-fachhandler-und-seinen-status
