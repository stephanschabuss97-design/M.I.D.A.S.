# MIDAS Zeitjobs – Rolling-Wave-Roadmap

## Identität und Startkarte

- **ZEIT · ROLLING_WAVE · Owner und Dokumentationsowner Stephan.** Stand 12.
  Dezember 2026. **DONE / S6 / STOP.**
  Der Auftrag vom 12. Dezember adoptiert
  [BLUEPRINT / 2026-10-14 / ATLAS-CodeRabbit][blueprint]
  und [NOMOS-QA / 2026-10-15 / E01][nomos]. Der ausführbare Freeze gilt für W1.
- **Ziel und Risiko.** Alle drei Produktivzeitjobs laufen unabhängig von
  Repo-Aktivität und haben einen nachvollziehbaren Betriebs- und Rückweg. R3
  wegen Scheduler, Auth, SQL/Cutover und medizinisch sichtbarer Wirkung.
  Vertiefter Fach-, Sicherheits-, Zeit- und Recoveryreview. Aktuelle
  Client-Einstellung `NOT_OBSERVABLE`. [Strategie][strategy] ·
  [MIDAS-Vertrag](../../AGENTS.md)
- **Lesepfad und Grenze.** AGENTS → diese Startkarte, Entscheidungen und Resume
  → Status/Diff → zuständige Execution, Fachquellen und [Evidence][ev]. Der
  Denkraumauftrag endet mit Review und Startprompt. Bestehende Änderungen am 12.
  Dezember, insbesondere in AGENTS, README, Changelog, Backend-, QA- und
  Operator-Dokumentation, sind geschützt. Vor Schreibarbeit auch spätere fremde
  Arbeit identifizieren und eigene Preimages sichern.

## Gesamtvertrag und Autorität

- **Lieferung.** Drei einzeln reviewte und umgestellte Zeitjobs samt direkter
  Edge-/Modulprüfung, gezielten Delta- und Consumertests sowie Betriebsschritten
  für Zeitplan, Befund, Pause und Rückweg. GitHub-YAMLs bleiben pro Job bis zur
  erfolgreichen Abnahme als Rückweg verfügbar. Für den Wechsel den
  GitHub-Workflow nach Freigabe remote deaktivieren und laufende Aufrufe
  separat klären. Nach bewiesener Übernahme folgen die versionierte Entfernung
  des Zeittriggers und die Stilllegung bisheriger Dispatchs mit ungekürzter
  Ausgabe auf `main`. Dafür ist eine eigene Git-Autorisierung erforderlich.
  Bis zur bestätigten Veröffentlichung bleibt der Workflow remote deaktiviert
  und der Abschluss offen. Ein verbleibender manueller Produktionspfad hat
  eine beschriebene Wirkung, reduzierte Ausgabe und eine Ownergrenze. Je
  Action, Edge Function und direktem Modulpfad wird belegt, ob der Vertrag
  bereits passt oder welche konkrete Änderung und welcher Retest folgen.
- **Testumfang.** In S4R nur Checks für die tatsächlich implementierte
  Änderung und ihre direkten Verträge/Consumer festlegen. Gültige Belege bei
  identischem Vertrag weiterverwenden. Bei unveränderten Speicherwegen, Auth,
  Fachregeln oder UI entfällt ein neuer Testlauf dafür. Der neue
  Scheduler-Aufruf braucht einen gezielten Nachweis für Ziel, Identität und
  Wirkung. Das ist keine Retestpflicht für den bestehenden Auth-Stack.
- **Invarianten.** MIDAS bleibt Single-User. Keine neue medizinische Berechnung
  oder Erinnerungspflicht ohne eigene fachliche Entscheidung. Arztvorgaben,
  Activity-V2-Schreibgrenzen, ACKs, Owner-/Userpfade, vorhandene Aufräumjobs
  sowie GitHub Pages, CI und Deploy wahren. Assistant, Vision, Transcribe, TTS
  und Monthly Report bleiben Aufrufpfade. Native Reminder und ein Anbieter- oder
  Tarifwechsel liegen außerhalb der Lieferungen.
- **G-PLAN · erteilt, 12. Dezember 2026.** Stephans Auftrag deckt Strategie,
  Rolling Wave, die drei Execution-Entwürfe, deren Review und den Startprompt.
  **G-EXEC-01 · erteilt, 12. Dezember 2026.** W1 lokal im ausführbaren Scope.
  **G-EXEC-02 · erteilt, 12. Dezember 2026.** W2 lokal nach S4R.
  **G-EXEC-03 · erteilt, 12. Dezember 2026.** W3 lokal nach S4R.
  Die geführten Freigaben stehen in EV-W01, EV-W02 und EV-W03.
  Produktive SQL-Reads nach lokalem Betriebsvertrag, Erweiterung/ACL,
  Vault, Edge-Deploy, GitHub-Änderung, Cron-Aktivierung und produktive Aufrufe
  werden im jeweiligen Auftrag nach tatsächlicher Wirkung
  freigegeben und in Evidence erfasst. Nach Bedarf können freigegebene, konkret
  benannte Wirkungen im selben Wechseltermin stattfinden. Für W2/W3 brauchen
  Commit, Tag, Push und Publikation jeweils einen Auftrag. [Backend][backend] ·
  [SQL-Cutover](../qa/runbooks/supabase-sql-cutover.md)
- **Gesamt-Acceptance.** Jede Execution ist nach S6 abgeschlossen. Zu jedem der
  drei Jobs sind Termin, eine aktive Quelle, mindestens ein echter geplanter
  Lauf mit fachlichem Ergebnis und der Rückweg nachgewiesen. Incidents umfasst
  den separaten Nachweis für Medikation und BP mit isolierter Runtime und
  soweit verfügbar in der Desktop-PWA. Android ist außerhalb der
  technischen Abnahme und bleibt `NOT_RUN`. Ein produktiver Skip der
  Wochenjobs ist gültig, wenn ein passender Nachweis der jeweiligen
  fachlichen Schreibwirkung vorliegt. Trendpilot kann State
  fortschreiben, obwohl keine Events entstehen. Die alte Zeitquelle und ihre
  ungekürzten Dispatchs sind auf dem produktiven Branch stillgelegt.
  Vorhandene Aufräumjobs und direkte Consumer zeigen keine vom Wechsel
  verursachte Regression.
- **Integration.** [ZEIT-EX-03][ex03] trägt den gemeinsamen Abschlussabgleich.
  Er übernimmt gültige Nachweise von W1/W2. Eine neue Änderung invalidiert nur
  den betroffenen Nachweis. Die Integration umfasst die aktive Zuordnung aller
  drei Zeitjobs, die zwei Aufräumjobs, Rückweg und Betriebsdoku.

## Sources of Truth und Context Receipt

- **Projekt- und Planungsvertrag**
  - [AGENTS](../../AGENTS.md),
    [README](../../README.md#hinweise-fuer-llms-und-coding-agents),
    [BLUEPRINT][blueprint], [NOMOS][nomos], [QA](../qa/README.md#testfallschema)
  - `FOCUSED_COMPLETE` und `SUFFICIENT` für Planungsauftrag, R3, Evidence,
    Testfelder und Ownergrenzen.
  - G-PLAN gültig. Bestehende Diffs `PROTECTED`. Vertragsänderung → konkrete
    Klausel und betroffene Execution neu lesen.
- **Workflow- und Backend-Verträge**
  - [Workflows](../../.github/workflows), [Backend](../../backend/README.md),
    [Operatorzuordnung][operator], [SQL](../../sql/HOW_TO.md)
  - `FOCUSED_COMPLETE` für drei Aufrufer, Payload/Auth, Source, produktive
    Zugriffsgrenzen und deklarierte Aufräumjobs.
  - EV-B01/03. Änderung an Workflow/Guard/Migration/Store → Abgleich des
    betroffenen Callers.
- **Betroffene Fachmodule**
  - [Push][push], [Medikation][med], [Protein][protein],
    [Trendpilot][trend], [Supabase Core][core]
  - `FOCUSED_COMPLETE` für Betriebs- und Fachgrenzen der Strategie.
    `INSUFFICIENT` für den konkreten ausführbaren Delta- und Consumer-Scope.
  - Fach- und Authvertrag `PROTECTED`. S1 jedes Jobs prüft die tatsächliche
    Kette und Zielidentität.
- **GitHub-/Supabase-Metadaten und Stephans Zeitjob-Entwurf**
  - `FOCUSED_COMPLETE` für Status der Workflows, Laufhistorie, Functions,
    verfügbare und installierte Extensions sowie Tarif. Zeitjob-Entwurf belegt
    den Cron-Katalog vom 8. Dezember.
  - EV-B01–B03, datierter Befund. Vor Cutover aktueller Cron-Katalog inkl.
    Rollen/ACL und Taktgeber-Zeitzone, aktuelle Workflowzustände und relevante
    Zielbindung.

### Capability-Preflight

- **Git, Suche, Markdownprüfung für die Planung**
  - [ATLAS PowerShell][ps] · [MIDAS-Dokuchecks][midas-dokuchecks]
  - `AVAILABLE_VERIFIED` für Gitstatus, Quellenreads, Pfad-/Textchecks und
    den bestehenden direkten Markdownlint-CLI-Aufruf. Details in EV-P01.
- **GitHub Actions lesen und Zustand vergleichen**
  - [ATLAS GitHub CLI][gh]
  - `AVAILABLE_VERIFIED` via `gh api` für Workflow-Metadaten und Run-Historie.
    Schreibwirkung ungetestet und owner-gated.
- **Supabase Status und lokale Runtime/SQL**
  - [ATLAS Supabase CLI][supa] · [ATLAS Docker/PostgreSQL][docker] ·
    [Backend lokal](../../backend/README.md#lokaler-supabase-stack)
  - Supabase-Connector `AVAILABLE_VERIFIED` für lesende
    Projekt-/Function-/Extension-Metadaten. CLI und Docker im Pfad, Daemon,
    lokaler SQL-/HTTP-Beweis und produktiver SQL-Zugriff `UNKNOWN`. Zielscope,
    Isolation und Autorität werden vor dem jeweiligen Block geprüft.
- **Deno, CodeRabbit und Desktop-Browser/PWA**
  - [ATLAS Deno][deno] · [ATLAS CodeRabbit][cr] · [Browser-Orakel][browser-qa]
  - Deno im Pfad `AVAILABLE_UNVERIFIED_OR_STALE` für die konkrete Matrix.
    CodeRabbit und ein geeigneter Desktop-Browserpfad `UNKNOWN` für die
    konkreten späteren Blöcke. Android-Verbindung `NOT_REQUIRED`.
    Externer Review ist in der aktuellen Planlieferung `NOT_REQUIRED`.

## Entscheidungslog und Findings

- **ZEIT-D01**
  - EX-01 nutzt Supabase Cron, einen kurzlebigen einmaligen Wake-Token und
    eine Edge-Vermittlung mit festem Aufruf zum bestehenden Fachhandler.
    Der direkte POST mit benanntem Schlüssel scheiterte am Redirect-Verhalten.
    Lokaler Transport und produktiver Durchlauf sind in EV-L01 und EV-R01
    belegt. EX-02 übernahm das Muster mit eigener Bindung und eigenem
    Ergebnisregister. EX-03 prüft die Trendpilot-spezifische Übernahme.
    [Evidence][ev]
- **ZEIT-D02**
  - Incidents-Takt an Wiener Schwellen plus zweiter Tick. BP-Regel bleibt als
    Ausgangsvertrag bestehen.
  - Erteilt von Stephan am 12. Dezember 2026 als G-01-FACH. Erstprüfung um
    10:00, 12:00, 14:00, 16:00, 20:00, 22:00, 22:30 und 23:30 Uhr Wien,
    zweiter Tick jeweils zehn Minuten später. Auf dem kontrollierten Desktop
    regulär bis fünf Minuten ab Schwelle, bei nachweislich ausgefallenem
    Ersttick bis fünfzehn. Sperre bei möglicher Überlappung nach unklarem
    Ausgang. Verpasste historische Termine bleiben ausgespart. Die
    bestehende BP-Regel nutzt den 20:00-Tick.
- **ZEIT-D03**
  - Für W2 hat Stephan die Wiener Zeit wie in W1 freigegeben. Protein läuft
    freitags um 02:00 Uhr Wien.
  - Stephan hat am 12. Dezember 2026 den gemeinsamen Wochenzeitpunkt für
    W3 nach Prüfung freigegeben. Trendpilot wechselt von Dienstag 01:00 UTC
    auf Freitag 02:00 Uhr `Europe/Vienna`. Der tägliche Incidents-Takt
    aus ZEIT-D02 bleibt eigenständig. Der unabhängige Start beider
    Wochenjobs zur selben Minute ist Teil des Live-Preflights.
- **ZEIT-D04**
  - Stephan hat Desktop und isolierte Tests als Abnahmepfad festgelegt.
    Android-Zustellung ist eine separate Beobachtung und bleibt hier
    `NOT_RUN`. Je Execution werden nur echte Änderungen und direkt
    betroffene Verträge erneut geprüft.
- **ZEIT-F01**
  - GitHub-Laufhistorie deckt Incidents-Fenster unzureichend. Geräteursache und
    aktuelle Cron-Belegung offen.
  - W1 isoliert Timer, Fachentscheid, Transport und Desktop-Anzeige.
    Ergebnisse gelten für die jeweils beobachtete Schicht.
- **ZEIT-F02**
  - Supabase Free hängt von Projektaktivität ab.
  - Betriebsgrenze und Wiederanlauf in W1 belegen bzw. dokumentieren. Tarifwahl
    bleibt bei Stephan.
- **ZEIT-F03**
  - Jede Rohantwort kann Gesundheits- oder Abo-Kontext enthalten. Timeouts
    können unbekannte Seiteneffekte hinterlassen.
  - Privacy- und Recovery-Pflicht aller Executions. Nur erlaubte Statuscodes
    beobachten. Bei unbekanntem Ausgang auch reguläre Folgeticks auf mögliche
    Überlappung prüfen.

## Lieferpakete, Abhängigkeiten und Status

- **W1 · Incidents Push**
  - Neuer Zeitgeber deckt Medikation und BP ab. Timer, Fachentscheid,
    Pushannahme und eine soweit mögliche Desktop-Anzeige werden getrennt
    nachgewiesen. Gemeinsame Betriebsbasis für die Wochenjobs.
  - G-EXEC-01, ZEIT-D01/D02/D04 und konkrete Live-Gates.
  - [ZEIT-EX-01][ex01] · `DONE / S6 / STOP`. Terminnachweis, veröffentlichte
    Stilllegung und Rückwegdisposition sind in EV-R01 und EV-S601 belegt.
- **W2 · Protein Targets Weekly**
  - Ein verlässlicher Wochenlauf mit nachweisbarem Skript-/Schreib- oder
    Skip-Ergebnis. Nutzerpfade behalten Arzt-/Activity-Vertrag.
  - W1 S6 und gültiger Transportbeweis, G-EXEC-02, ZEIT-D03 und jobeigene
    Live-Gates.
  - [ZEIT-EX-02][ex02] · `DONE / S6 / STOP`. Nachweise EV-R02 und EV-S602.
- **W3 · Trendpilot Weekly**
  - Verlässlicher Wochenlauf mit geprüftem Zeitraum, State, Events und
    ACK-Fortsetzung. Drei Jobs gemeinsam im Betriebsabgleich.
  - W2 S6, G-EXEC-03, ZEIT-D03 und jobeigene Live-Gates.
  - [ZEIT-EX-03][ex03] · `DONE / S6 / STOP`. EV-R03 und EV-S603.

### Abschluss W2

[ZEIT-EX-02][ex02] bindet den Protein-Aufruf an den in W1 belegten
Transport und ein eigenes Ergebnisregister. EV-R02 belegt den
freigegebenen vorgezogenen Termin, das Profilupdate und den exakten
Wochenplan. EV-W02.5 belegt die veröffentlichte Stilllegung.

### Abschluss W3

[ZEIT-EX-03][ex03] belegt den echten vorgezogenen Lauf, die Rückstellung
auf Freitag 02:00 Uhr Wien und die veröffentlichte Stilllegung. Der
[Betriebsabgleich][ev-r03] übernimmt die gültigen W1/W2-Nachweise.

## Übergreifender Review und Abschluss

- Der native Planreview prüft vollständige Start-/Resume-Routen, Quellen,
  eindeutige Deltas, direkte Consumer, Sicherheitsgrenzen, Gates, Beobachtung
  und Rückweg. Ergebnisse und korrigierte Findings stehen in
  [EV-P01][ev-plan]. Der Denkraumauftrag endete mit dem geprüften
  Plan und dem Startprompt. Die Ausführungsaufträge wurden jeweils
  ausdrücklich erteilt.
- Integrationsnachweis ist [EV-R03][ev-r03] mit
  [EV-R01][ev-r01] und [EV-R02][ev-r02]. Neue
  Änderungen an Takt, Transport, Auth, Ablage, Function, App-Consumer oder Gerät
  invalidieren ihre jeweiligen Teilnachweise. Vor Wellenwechsel gilt die engste
  betroffene Prüfebene.
- **S6 PASS** für alle drei Wellen. Betriebshandbuch-/Modul-/QA-Sync,
  Integrationsnachweis, Archivierung und finale Pfad-/Anker-/Encoding-/
  Gitchecks stehen in [EV-S603][ev-s603].

## Resume Card

- W1–W3 sind abgeschlossen. [EV-R01][ev-r01], [EV-R02][ev-r02] und
  [EV-R03][ev-r03] belegen die produktiven Läufe und den
  Betriebsabgleich. Protein und Trendpilot laufen freitags um 02:00 Uhr
  Wien. Ihre ersten regulären Freitagsbeobachtungen sind `NOT_RUN`.
- **STOP.** Die verbleibenden Beobachtungsgrenzen stehen in
  [EV-S603][ev-s603]. Kein Folgeauftrag begonnen.

[strategy]: <MIDAS Zeitjobs Strategie (DONE).md>
[ev]: <MIDAS Zeitjobs Evidence (DONE).md>
[ev-plan]: <MIDAS Zeitjobs Evidence (DONE).md#ev-p01--nativer-planreview>
[ev-r01]: <MIDAS Zeitjobs Evidence (DONE).md#ev-r01--produktiver-incidents-termin>
[ev-r02]: <MIDAS Zeitjobs Evidence (DONE).md#ev-r02--produktiver-protein-termin>
[ev-r03]: <MIDAS Zeitjobs Evidence (DONE).md#ev-r03--produktiver-trendpilot-termin>
[ev-s603]: <MIDAS Zeitjobs Evidence (DONE).md#ev-s603--integrierter-s6-abschluss>
[ex01]: <MIDAS Zeitjobs EX-01 Incidents Push (DONE).md>
[ex02]: <MIDAS Zeitjobs EX-02 Protein Targets (DONE).md>
[ex03]: <MIDAS Zeitjobs EX-03 Trendpilot und Integration (DONE).md>
[blueprint]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md
[nomos]: ../../../codex-tools/apps/nomos/QA_STANDARDS.md
[operator]: <../reference/supabase/MIDAS Supabase Operator Key and Store Map.md>
[push]: <../modules/Push Module Overview.md>
[med]: <../modules/Medication Module Overview.md>
[protein]: <../modules/Protein Module Overview.md>
[trend]: <../modules/Trendpilot Module Overview.md>
[core]: <../modules/Supabase Core Overview.md>
[ps]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#windows-powershell
[gh]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#github-cli
[supa]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#supabase-cli
[docker]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#docker-wsl-und-postgresql-client
[deno]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#python-und-deno
[cr]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#coderabbit

[backend]: ../../backend/README.md#produktive-sql--und-workflowgrenzen
[midas-dokuchecks]: ../qa/README.md#lokale-source--und-dokumentchecks
[browser-qa]: ../qa/README.md#browser--und-pwa-orakel
