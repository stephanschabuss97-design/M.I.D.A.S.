# MIDAS QA - Health Capture and Reports

Historie der früheren Ergebnisköpfe: [E02-Originale][e02-history].
D32/D33-Nachweis: [Programmevidence][programme];
Restumfang und Recovery bleiben [lokal dokumentiert][supabase-recovery].
Die historischen Aussagen sind keine aktuellen Testresultate.

[supabase-recovery]: ../reference/supabase/MIDAS%20Supabase%20Modernization%20Deferred%20Work%20and%20Recovery.md

Diese Suite besitzt aktuelle, statuslose Regressionstests mit dem Präfix
`HCR-`. Der allgemeine Testfall- und Evidence-Vertrag steht im
[QA-Einstieg](README.md).

## Zuständigkeit

- Activity, Appointments und Breath Timer
- Capture, Charts und gesundheitsbezogene Lesepfade
- Medizinische Ereignisse, Doctor View und Reports
- Profile und Ticker Bar
- fachliche Darstellung und Verarbeitung langfristiger Gesundheitsdaten

## Abgrenzung

- Hydration, Salz, Protein und Medikation gehören `IM-`.
- Pushzustellung und Trendpilot-Entscheidungen gehören `PT-`.
- Reine RLS-, RPC- oder Plattformverträge gehören `BS-`.
- Produktarchitektur bleibt in den zuständigen Module Overviews.

## Stillgelegte IDs

- `HCR-008`: ehemaliger Monthly-Idempotenzvertrag; Monthly Reports entfernt.
- `HCR-011`: ehemaliger Report-Inbox-Lifecycle; Inbox und Archiv entfernt.

Die IDs bleiben historisch reserviert und werden nicht neu verwendet.

## Testfälle

### HCR-035 - R15 startet vorbereitete Sessions über den normalen Writer

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [R15 Roadmap](<../archive/MIDAS Activity V2 R15 Prepared Session Template Import V1 Roadmap (DONE).md>),
  [R15 Evidence](<../archive/MIDAS Activity V2 R15 Prepared Session Template Import V1 Evidence (DONE).md>)
  und [Vorlagenschema](../reference/activity-v2/activity-session-template-v1.schema.json).
- Ebene: gebündelte lokale Parser-/Cache-/Controller-/Consumerchecks und eine
  isolierte echte Browserwelle Desktop und 390×844; 320px nur Layoutcheck.
  Produktiver unsaved Import und Android nur mit eigener Ownerentscheidung.
- Voraussetzung: kohärenter Productload einschließlich CSS-/SW-Consumer,
  geladener Katalog und disposable Cache/Recovery sowie kontrollierter
  Data-Access-/RPC-Transport. Vorhandene Nachweise gemäß Invalidation übernehmen.
- Aktion: T-R15-01/02 validieren unveränderten/geänderten Plan, Grenzen und
  ungültige Identitäten, Ownerbindung, Replace, Cachefehler und Timeout.
  T-R15-03 prüft aktive Datei-/Last-Plan-Listener, Abbruch, Busy/Race,
  Logout/Destroy, bestehende/recoverte Sessions und atomare normale Übernahme.
  T-R15-04 folgt der realen Dateiaktion bis zum normalen Save-Transportstub.
  T-R15-05 prüft tatsächliche Script-/Parent-CSS-/SW-Verdrahtung, mobilen
  Recoveryreload, Offline-Last-Plan und schmale Darstellung.
- Erwartung: direkter Start ohne Vorschau/zweiten Startbutton, reine
  Metadaten/aktive eindeutige Keys/Reihenfolge, leere Ist-Felder, normaler Timer
  und Lookup, C4-Default `true`, kein stilles Überschreiben. Genau ein letzter
  Plan pro Owner; Sessionänderungen ersetzen ihn nicht. Cachefehler ist
  fail-soft, Name bleibt Text, Recovery-DB/Store/Version und normaler
  Writer/Commit/Correction bleiben geschützt. Abbruch/ungültige Datei erzeugen
  keinen neuen Draft oder Write; die bestehende Abbruch-Statusmeldung ist
  außerhalb des Reparaturscopes.
- Produktive Grenze: T-R15-06 erst nach freigegebener Publikation und lokalen
  Cache-/Recovery-Testwrites; gültig importieren, nicht als Training speichern,
  genau den neuen Draft normal verwerfen. T-R15-07 benötigt Android-Smoke oder
  explizite OWNER-WAIVED/DEFERRED-Entscheidung, nie angenommenes PASS.
- Invalidiert durch: Parser/Schema/Kataloggrenze → T01; Cache/Owner-/Updatezeitpunkt
  → T02 und betroffene T03/T05; Listener/Draftübernahme/Lifecycle → T03/T04;
  Script-/CSS-/SW-/Offlinevertrag → betroffene T04/T05; anderer publizierter
  Build → T06; Device-/Pickerfinding → T07. Unveränderte C4-/SQL-/Protein-/
  Doctor-Volltests und funktionale Browserwellen nicht vorsorglich wiederholen.

### HCR-034 - C4 bewahrt Aktivität und isoliert Protein-Berücksichtigung

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [C4 Roadmap](<../archive/MIDAS Activity V2 C4 Activity Truth and Protein Relevance Roadmap (DONE).md>) und [C4 Evidence](<../archive/MIDAS Activity V2 C4 Activity Truth and Protein Relevance Evidence (DONE).md>).
- Ebene: lokale Draft-/Recovery-/Commit-/History-/Export-Verträge und echter
  UI-Lifecycle bis zum Transport; produktive Aktionen nur owner-gated.
- Voraussetzung: SQL27, kohärenter Productload und isolierte Fixtures;
  produktiv nur ausdrücklich abgegrenzter Testtag mit Cleanup.
- Aktion: Default/Ausnahme durch Recovery, Commit, Korrektur und Export verfolgen;
  Save/Correction/Delete mit getrenntem Proteinrefresh prüfen.
- Erwartung: ein Writer, stabiles `protein_target_relevant`, vollständige
  Ist-Daten in History/Export, Retry ohne zweiten Commit. Nur Protein filtert;
  Doctor, Report, Health Export und Trendpilot behalten alle Aktivitäten.
- Verwandt: HCR-033 (Writer), IM-013 (Protein), BS-006/007/008 (Grants/RLS/RPC).
  Ergebnisse und nicht beobachtete Teilpfade stehen ausschließlich in Evidence.
- Invalidiert durch: SQL27, Draft-/Recovery-/Fingerprint-/CAS-/Exportvertrag,
  aktive Listener/Lifecycle, Proteinbridge oder Productload.
- Cleanup: nur den ausdrücklich freigegebenen Testdatensatz über R9 löschen;
  keinen Produktivtest ohne Invalidation beziehungsweise erforderliches Gate.

### HCR-033 - R14 aktiviert Activity V2 als einzigen produktiven Writer

- Vertrag: archivierte R14-Roadmap und Evidence sowie Activity-, Capture- und
  Hub-Overviews.
- Ebene: lokale Fullmatrix und native Reviews, produktiver Pages-/Web-/PWA-
  Cutover, genau ein kontrollierter Write, read-only Consumer und bestätigter
  R9-Smoke-Delete.
- Voraussetzung: R13 und C3 `DONE`; produktives V1-Postimage mit Root-SW v23,
  gültiger Recovery-/Commitvertrag und datenverlustfreie V1-Inverse v25.
- Ausführung: v24-Productload mit genau einem V2-Controller und null V1-
  Writercallsite ausrollen; Fresh, Upgrade, stale-client, Offline und Recovery
  prüfen. Genau eine kataloggebundene Session ohne Retry speichern, fehlenden
  Dual Write sowie History, Detail, Coaching-Export und R13 prüfen und nur
  diesen Datensatz bestätigt über den normalen R9-UI-Flow löschen.
- Erwartung: Activity V2 bleibt alleiniger produktiver Writer; Activity V1-
  Daten bleiben unverändert lesbar. Request-ID und Recovery bleiben stabil,
  Cache v24 ist kohärent und die höhere v25-V1-Inverse löscht keine Daten.
- Abschlussnachweis 2026-09-09: `PASS`. Commit `4ef1153`, Pages-Run
  `34340915792`, Live V1/V2/R13 `0/1/2`, Root-SW v24. Genau ein Write erzeugte
  V2 1/1/1 ohne V1-/Dual-Write; History, Detail, Export und R13 PASS. Nach
  bestätigtem R9-Delete V2 0/0/0 und V1 unverändert 69. v25-Rollback nicht
  erforderlich. Android bleibt gemäß Ownerentscheidung `DEFERRED / NOT PASS`.
- Invalidiert durch: erneuten V1-Writerload, zweiten V2-Writer, Änderung an
  Commit-/Recovery-/Request-ID-, R13-, Productload-, Cache- oder Rollbackpfad.

### HCR-032 - C3 trennt Training und projiziert Protein-Kontext read-only

- Vertrag: archivierte C3-Roadmap sowie Activity-, Capture-, Hub-, Profile-
  und Protein-Overviews.
- Ebene: lokale Contract-/Isolation-/Produktsmokes, eine gebündelte
  Browsersession, nativer Full Contract/Security/Scope Review und externer
  CodeRabbit-Review.
- Wirkung: lokales Web-/PWA-UI-Delta; kein SQL, Remote-Write, Deploy,
  Workflow-, Device- oder Activity-V2-Capture-Lauf.
- Voraussetzung: R13 ist `DONE`; Activity V1 ist alleiniger produktiver Writer
  und Activity V2 Sessions/Items/Sets stehen auf 0/0/0.
- Ausführung: C3-Contract, R13-Isolation, Doctor-, Activity-V2-Isolation- und
  Product-Smokes ausführen. Danach Desktop, 390x844 und 320x800 in einer
  Browsersession auf Navigation, Panelrouting, Datumstrennung, Protein-
  Dialogzustände, Fokus, Touchziele, Overflow und Cache v13 prüfen.
- Erwartung: Training folgt unmittelbar auf Vitals, besitzt ein eigenes Datum
  und schreibt ausschließlich Activity V1; Vitals enthält BP/Body/Lab. Profile
  verwendet `Personal_data_v3.png`, Activity die bytegleiche Kopie des
  früheren Profilmotivs. Der Protein-Dialog liest gespeicherte Werte, berechnet
  nichts neu, schreibt nichts und hält den Fokus modal gebunden.
- Abschlussnachweis 2026-08-28: `PASS`. C3 Contract `PASS`, R13-Isolation
  `cache_version=13`, Doctor `4/4`, Activity-V2-Isolation `5/5`, Product-Smoke
  `5/5`; Browsermatrix Desktop/390/320 grün. Der manuelle CodeRabbit-Fund zur
  Fokus-Rückholung wurde berechtigt korrigiert und gezielt browsergeprüft. Der
  Gewicht-Cache-Fund wurde als nicht berechtigt verworfen, weil beide Caller
  Body-Save und Remote-Sync vor dem Protein-Recompute erfolgreich abschließen.
- Invalidiert durch: Hub-/Training-/Vitals-/Protein-Dialogcode, relevante
  Assets oder Cacheversion, Activity-V1-Persistenz, Activity-V2-Productload
  oder Writer-Cutover.

### HCR-031 - R13 Read-Consumer-Aktivierung hält V1-Parität und R14-Grenze

- Vertrag: archivierte R13-Roadmap und Evidence sowie Activity-, Doctor-,
  Reports-, Protein-, Trendpilot- und Supabase-Core-Overviews.
- Ebene: produktiver Browser + Supabase-Control-Plane + GitHub Actions +
  geschütztes Metadata-only-Datenpostimage.
- Voraussetzung: SQL26/F48-ACL, Monthly v61/true, Protein v31/false,
  Trendpilot v32/false, Incident v27/true, Commit A `d121adad` und Commit B
  `4aa97f92` sind aktiv; 0 Zielworkflows inflight.
- Ausführung: Fresh- und v6→v7-Upgradeclient öffnen, Doctor View entsperren,
  einen expliziten Range-Bericht erzeugen und Health Export V3 über den
  sichtbaren Produktpfad anstoßen. Protein- und Trendworkflow getrennt auf
  exakt Commit A dispatchen; Pages exakt auf Commit B prüfen.
- Erwartung: beide Workflows und Pages erfolgreich; Bericht bleibt
  report-first ohne Satz-/Gewichtsdetails; V1-Activityzahl/-hash unverändert,
  V2 Sessions/Items/Sets 0/0/0; kein V2-Writer-, Coaching- oder Captureload.
- Abschlussnachweis 2026-08-26: `PASS`. Protein `32962050543`, Trend
  `32962149903`, Pages `32962301099`; V1 66/`cfddb1fa`, V2 0/0/0, Report
  1/`04619cae`, Profil 1/`e17f64da`, Trend 2/`976373b6` + 0/`4f53cda1`.
- Invalidiert durch: Änderung an SQL26/F48, Shared Auth, den vier Edgequellen,
  Schedulerheaders/-Secrets, Productload/SW, Doctor-/Report-/Exportvertrag oder
  irgendeine Activity-V2-Writeraktivierung.

### HCR-001 - Activity erfassen und aggregieren

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: disposable
- Voraussetzung: Ein isolierter Testtag ohne Activity-Eintrag ist gewählt.
- Aktion: Ungültige Dauer, einen gültigen Eintrag und einen zweiten Eintrag am
  selben Tag speichern; danach Arztansicht und Bericht öffnen.
- Erwartung: Dauer kleiner oder gleich null wird blockiert, pro Tag bleibt ein
  Eintrag und der gültige Datensatz erscheint in Arztansicht und Aggregation.
- Invalidiert durch: Activity-Validierung, Tages-Constraint, Doctor View oder
  Report-Aggregation.
- Cleanup: Den Testeintrag nach der Report-Prüfung wieder löschen.

### HCR-002 - Capture speichert die vier Gesundheitsbereiche

- Vertrag: [Capture Module Overview](<../modules/Capture Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: disposable
- Voraussetzung: Isolierte Testwerte für BP, Body, Lab und Training sind
  vorbereitet.
- Aktion: Datum wechseln, Pflichtfelder leer absenden, danach gültige Werte
  speichern und die Reset-Aktionen ausführen.
- Erwartung: Pflichtfelder blockieren ungültige Saves, gültige Daten erscheinen
  im richtigen Tag und in der Arztansicht, Reset leert nur die Formfelder.
- Invalidiert durch: Capture-, Validierungs-, Datums-, Save- oder Reset-Änderungen.
- Cleanup: Alle vier eindeutig markierten Testereignisse wieder löschen.

### HCR-003 - Appointments CRUD und Statusfilter

- Vertrag: [Appointments Module Overview](<../modules/Appointments Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: disposable
- Voraussetzung: Ein eindeutig benannter Testtermin ist vorbereitet.
- Aktion: Termin anlegen, zwischen Offen/Erledigt/Neu wechseln, auf erledigt
  setzen, zurücksetzen und abschließend löschen.
- Erwartung: Liste und Ticker aktualisieren, Filter zeigen nur passende
  Zustände und alle Aktionen funktionieren in Offen- und Erledigt-Ansicht.
- Invalidiert durch: Appointments-CRUD, Statusmodell, Tabs, Realtime oder Ticker.
- Cleanup: Der Testtermin wird im letzten Aktionsschritt gelöscht.

### HCR-004 - Appointments Darstellung und Upcoming-Vertrag

- Vertrag: [Appointments Module Overview](<../modules/Appointments Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: read-only
- Voraussetzung: Mindestens ein geplanter und ein erledigter Termin existieren.
- Aktion: Appointments auf Mobile öffnen und `getUpcoming()` über einen
  direkten Consumer verwenden.
- Erwartung: Cards bleiben kompakt ohne horizontale Überbreite, Datum und Zeit
  erscheinen als `dd.mm.yyyy` und `HH:mm`, und Upcoming liefert nur kommende
  offene Termine.
- Invalidiert durch: Appointments-Layout, Datumsformat, Statusfilter oder
  `getUpcoming()`.

### HCR-005 - Ticker im Sieben-Tage-Fenster

- Vertrag: [Ticker Bar Module Overview](<../modules/Ticker Bar Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: read-only
- Voraussetzung: Testtermine innerhalb und außerhalb des Sieben-Tage-Fensters
  sind verfügbar.
- Aktion: UI vor dem Fenster, innerhalb des Fensters und ab Startzeitpunkt
  aktualisieren; mehrere Termine und Reduced Motion prüfen.
- Erwartung: Der Ticker erscheint nur im Fenster, kombiniert mehrere Termine
  ruhig, verschwindet ab Start beim nächsten Refresh und respektiert Safe Area
  sowie reduzierte Bewegung.
- Invalidiert durch: Ticker-Fenster, Terminformat, Refresh, Safe Area oder Motion.

### HCR-006 - Charts Range, A11y und Trendpilot-Bänder

- Vertrag: [Charts Module Overview](<../modules/Charts Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: read-only
- Voraussetzung: BP- und Body-Daten sowie Trendpilot-Ereignisse liegen im
  gewählten Zeitraum vor.
- Aktion: Range wechseln, Tooltip per Maus und Tastatur öffnen und den
  Body-Composition-Toggle betätigen.
- Erwartung: Daten und Bänder entsprechen dem Zeitraum, Tooltip ist per
  Tastatur nutzbar und BIA-Balken, Status und Trendpfeile folgen dem Toggle.
- Invalidiert durch: Charts, Range-Queries, A11y, Trendpilot-Bänder oder Body-Toggle.

### HCR-007 - Einzelwerte, Verlauf und Unlock

- Vertrag: [Doctor View Module Overview](<../modules/Doctor View Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: read-only
- Voraussetzung: Geschützte Arztansicht mit Messungen und einer Tagesnotiz.
- Aktion: Zugriff abbrechen, dann entsperren. Einzelwerte öffnen und zwischen Blutdruck, Körper, Labor und Training wechseln. Verlauf gesondert bestätigen.
- Erwartung: Bis zum Unlock bleibt die Ansicht geschlossen. Die Liste hat keine Datumspflicht. Nur das Diagramm ist auf die bestätigte Periode begrenzt.
- Invalidiert durch: Unlock, Detailreader, Zeitraumwahl oder Doctor-Darstellung.

### HCR-009 - Range-Bericht validiert Eingaben atomar

- Vertrag: [Reports Module Overview](<../modules/Reports Module Overview.md>)
- Ebene: remote
- Ausführung: manual
- Wirkung: productive
- Voraussetzung: Owner-Freigabe und kontrollierte Report-Testdaten sind vorhanden.
- Aktion: Fehlende oder ungültige Range, ungültigen `report_type`, ungültiges
  JSON und anschließend einen gültigen Zeitraum senden.
- Erwartung: Ungültige Requests liefern HTTP 400 ohne Report-Write; nur der
  gültige Request erzeugt einen vollständigen Bericht.
- Invalidiert durch: Request-Parser, Range-Validierung, Report-Type oder Write-Pfad.
- Runbook: [Edge Function Deploy Smoke](runbooks/edge-function-deploy-smoke.md)

### HCR-010 - Bericht behandelt Medication-Reads atomar

- Vertrag: [Reports Module Overview](<../modules/Reports Module Overview.md>)
- Ebene: local-runtime
- Ausführung: automated
- Wirkung: disposable
- Voraussetzung: Leere, erfolgreiche und fehlerhafte Medication-/Slot-Reads
  können isoliert simuliert werden.
- Aktion: Für alle drei Zustände einen Range-Bericht anfordern.
- Erwartung: Erfolgreiche Leere bleibt als Leere erkennbar, aktive Medikation
  wird strukturiert dargestellt und ein Read-Fehler erzeugt weder Teilbericht
  noch `health_events`-Write.
- Invalidiert durch: Medication-Reader, Report-Aufbau oder atomaren Write-Vertrag.
- Cleanup: Isolierte Testdatenbank beziehungsweise Mocks verwerfen.

### HCR-012 - Profilzustände und Consumer-Refresh

- Vertrag: [Profile Module Overview](<../modules/Profile Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: disposable
- Voraussetzung: Profil kann als vorhanden, leer und fehlerhaft geladen werden.
- Aktion: Profil laden, ungültige E-Mail testen, gültige Änderung speichern
  und Charts sowie Assistant-Consumer beobachten.
- Erwartung: Lade-, Leer- und Fehlerzustand bleiben unterscheidbar,
  HTML5-Mailvalidierung greift und `profile:changed` aktualisiert die Consumer
  genau einmal.
- Invalidiert durch: Profile-CRUD, Validierung, Events oder Consumer-Listener.
- Cleanup: Den zuvor gesicherten Profilstand wiederherstellen.

### HCR-013 - Profil-Medikationssnapshot bleibt read-only

- Vertrag: [Profile Module Overview](<../modules/Profile Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: read-only
- Voraussetzung: Einmal einfache und einmal mehrteilige Medikation ist aktiv.
- Aktion: Profil öffnen und Medication-Snapshot sowie leeren und fehlerhaften
  Read-Zustand prüfen.
- Erwartung: Plan-Zusammenfassung ist lesbar, Leere und Fehler unterscheiden
  sich, Profil-Save schreibt keine Legacy-Medikation und es gibt keine sichtbare
  Push-Steuerung.
- Invalidiert durch: Profil-Medication-Reader, Snapshot-Copy oder Profile-Save.

### HCR-014 - Atemtimer-Zustandsmaschine und Darstellung

- Vertrag: [Breath Timer Module Overview](<../modules/Breath Timer Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: read-only
- Voraussetzung: Atemtimer ist auf Desktop und Mobile verfügbar.
- Aktion: Drei- und Fünf-Minuten-Preset starten, Atemphasen beobachten, den
  zweistufigen Abbruch einmal verfallen lassen und einmal bestätigen sowie einen
  Lauf regulär abschließen.
- Erwartung: Countdown und 3s/4s-Phasen bleiben synchron, der erste Abbruch-Tap
  beendet nichts, Abschluss oder bestätigter Abbruch räumt den Timer vollständig
  auf und kehrt in denselben BP-Kontext zurück.
- Invalidiert durch: Atemtimer-State, Zeitquelle, Abbruchfenster, BP-Guards oder
  Animation.

### HCR-015 - Arzt-Bericht bleibt ein atomarer Singleton

- Vertrag: [Reports Module Overview](<../modules/Reports Module Overview.md>)
- Ebene: remote
- Ausführung: manual
- Wirkung: productive
- Voraussetzung: Owner-Freigabe, gültige Session und ein gesicherter aktueller
  Bericht oder ein verifizierter Zero-State liegen vor.
- Aktion: Einen gültigen Zeitraum bis maximal 400 inklusive Tage erzeugen und
  danach denselben Bericht mit einem anderen gültigen Zeitraum ersetzen.
- Erwartung: Es existiert höchstens ein `range_report`; ID und `created_at`
  bleiben beim Replacement stabil, Inhalt und `generated_at` werden erneuert.
  Ein Build-, Read- oder Updatefehler bewahrt den vorherigen gültigen Bericht.
- Invalidiert durch: Request-Vertrag, Report-Lifecycle, partiellen
  Singleton-Index, Edge-Deploy oder Report-Schema.
- Runbook: [Edge Function Deploy Smoke](runbooks/edge-function-deploy-smoke.md)

### HCR-016 - Doctor View ist report-first und lädt Details sekundär

- Vertrag: [Doctor View Module Overview](<../modules/Doctor View Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: read-only
- Voraussetzung: Doctor-Unlock ist verfügbar; einmal ein aktueller Bericht und
  einmal ein verifizierter Zero-State können dargestellt werden.
- Aktion: Doctor View öffnen, Current-/Zero-State prüfen, Einzelwerte und
  Verlauf nacheinander öffnen und einen Health Export V3 für eine eigene Periode bestätigen.
- Erwartung: Der aktuelle Bericht oder der ruhige Zero-State erscheint zuerst.
  Einzelwerte und Verlauf laden erst nach explizitem Öffnen; das Chart behält
  seinen Zeitraum-Snapshot. Der Export ist ein atomarer
  `midas.health-export.v3` ohne Owner-ID oder erfundene Messzeitpunkte.
- Invalidiert durch: Doctor-Unlock, Current-Read, Lazy-State, Chart-Range,
  Exportvertrag, responsive Doctor-CSS oder Fokusführung.

### HCR-017 - Activity V2 Semantikvertrag bleibt deterministisch

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>)
  und [R1 Catalog Baseline](<../archive/MIDAS Activity V2 R1 Catalog Baseline Contract (DONE).md>)
- Ebene: local-runtime
- Ausführung: automated
- Wirkung: read-only
- Voraussetzung: Node ist verfügbar; R1-Katalog, Testdatei und Baseline
  gehören zum selben Repo-Stand.
- Aktion:
  `node --test app/modules/vitals-stack/activity/v2/semantics.contract.test.js`
  aus dem Repo-Root ausführen.
- Erwartung: Die 78 Baseline-Entries stimmen vollständig überein; Katalog,
  Taxonomien, acht Feldpolicies, neun Fehlercodes, Mutationsschutz, Namespace,
  Normalisierung und die deterministische Suchmatrix einschließlich 565
  Oracle-Abfragen sind grün.
- Invalidiert durch: R1-Katalog, Schema, Validator, Normalisierung, Ranking,
  öffentliche API, Baseline Contract oder Contract-Test.

### HCR-018 - Activity V2 Semantik lädt isoliert im Browser

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>)
- Ebene: browser
- Ausführung: manual
- Wirkung: read-only
- Voraussetzung: Repo-Root wird über einen lokalen statischen HTTP-Server
  bereitgestellt; produktive `index.html` bleibt unverändert.
- Aktion:
  `app/modules/vitals-stack/activity/v2/semantics-harness.html` öffnen und
  Ergebnisliste sowie Browserkonsole prüfen.
- Erwartung: Das klassische Script zeigt `7/7 Contract-Fälle PASS`; die
  Konsole bleibt fehlerfrei, Activity V1 unverändert und der
  `AppModules.activityV2.semantics`-Slot korrekt geschützt.
- Invalidiert durch: Semantikdatei, öffentliche API, Namespacevertrag,
  Browser-Harness oder Script-Ladeform.

### HCR-019 - Activity V2 Datenzugriff bleibt isoliert und deterministisch

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>)
- Ebene: local-runtime
- Ausführung: automated
- Wirkung: read-only
- Voraussetzung: R1-Semantik, R2-Datenzugriff und beide Contract-Testdateien
  gehören zum selben Repo-Stand.
- Aktion: `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`
  aus dem Repo-Root ausführen und die produktive Script-Reihenfolge prüfen.
- Erwartung: 20/20 Contract-Fälle sind grün. Commit-Requests behalten ihre
  Request-ID über Retries, Responses und Fehler werden strikt abgebildet,
  Lookup liefert einen vollständigen Block oder `null`, und weder
  `data-access.js` noch V2-Semantik werden produktiv durch `index.html` geladen.
- Invalidiert durch: R1-/R2-JS, Supabase-HTTP-Bridge, Namespace,
  Request-/Response-Schema, Fehlertokens oder produktive Script-Reihenfolge.

### HCR-020 - Activity V2 R3 Draft und Shell bleiben isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [R3 Roadmap](<../archive/MIDAS Activity V2 R3 Shared Session Draft and UI Shell Roadmap (DONE).md>)
- Ebene: local-runtime + browser
- Ausführung: automated + manual
- Wirkung: read-only; Draft und UI sind flüchtig und lokal
- Voraussetzung: R1-/R2-/R3-JS und Contract-Tests gehören zum selben Repo-Stand;
  der Repo-Root wird für den Harness über einen lokalen HTTP-Server angeboten.
- Aktion: `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`
  ausführen und `session-shell-harness.html` bei 1440x900, 390x844 sowie
  320x800 prüfen; danach mindestens 30 Sekunden in einen Fremdtab wechseln.
- Erwartung: 50/50 Contract-Fälle sind grün. Picker, Items, Reihenfolge, Notiz,
  Fokus, Timer, Discard und Cleanup funktionieren ohne Konsolen- oder
  Viewportfehler; Items und Notiz bleiben beim Tabwechsel unverändert, die
  Zeitstempeluhr läuft fort. `index.html`, Activity V1, Netzwerk, Storage und
  R2-RPCs bleiben unberührt.
- Invalidiert durch: R1-/R3-JS oder CSS, Harness, Draft-/Shell-API,
  Lifecycle-/Fokusvertrag, produktive Script-Reihenfolge oder neue
  Netzwerk-/Storage-Nutzung.

### HCR-021 - Activity V2 C2 Katalog v2 und Studio-Suche bleiben vertragsgleich

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [C2 Catalog Contract](<../archive/MIDAS Activity V2 C2 Catalog Version 2 Contract (DONE).md>)
  und [C2 Roadmap](<../archive/MIDAS Activity V2 C2 Catalog Version 2 Studio Vocabulary Roadmap (DONE).md>)
- Ebene: local-runtime + static
- Ausführung: automated
- Wirkung: read-only
- Voraussetzung: R1-/R3-/C2-Semantik, maschinenlesbarer C2-Vertrag, SQL 21
  und Katalog-Inspector gehören zum selben Repo-Stand.
- Aktion: Gesamte Activity-V2-Contract-Suite ausführen und danach
  `node tools/activity-catalog.mjs check` sowie die produktive Scriptgrenze
  prüfen.
- Erwartung: 56/56 Contract-Fälle sind grün. Katalog v1 bleibt exakt 78;
  Katalog v2 besitzt 80 aktive Entries, 47 Aliasergänzungen an 24 Basis-Keys
  und ausschließlich die neuen Keys `high_row`/`total_abdominal`. Alle 58
  Suchfälle, jede Alias-Rang-1-/Kollisionsprüfung, R3-Injection sowie
  Contract-/Runtime-/SQL-Parität sind grün. `index.html`, Activity V1,
  Netzwerk, Storage und R2-RPC-Aufrufe bleiben unberührt.
- Invalidiert durch: C2-Vertrag, `semantics-v2.js`, C2-Contract-Test, SQL 21,
  R1-Semantik/API, R3-Injection, Ranking oder produktive Script-Reihenfolge.

### HCR-022 - Activity V2 R4 Suche und letzte Ausführung bleiben isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>)
  und [R4 Roadmap](<../archive/MIDAS Activity V2 R4 Search and Last-Performance Lookup Roadmap (DONE).md>)
- Ebene: local-runtime + browser + static
- Ausführung: automated
- Wirkung: read-only; Shellcache und Draft bleiben flüchtig und lokal
- Voraussetzung: R1-R4-/C2-JS, CSS, Harness und Contract-Tests gehören zum
  selben Repo-Stand; der Repo-Root wird für den Harness über einen lokalen
  HTTP-Server angeboten.
- Aktion: `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`
  und `node tools/activity-catalog.mjs check` ausführen; danach
  `session-shell-harness.html` bei 1440x900, 390x844 und 320x800 prüfen und
  mindestens 30 Sekunden in einen Fremdtab wechseln.
- Erwartung: 65/65 Contract-Fälle sind grün. Suche bleibt lokal und auf acht
  kanonische Treffer begrenzt; Hidden Mount und Tippen erzeugen keinen Lookup.
  Loading, Success, Empty und Error sind getrennt, historische Snapshots und
  vollständige Satzreihenfolge erscheinen ausschließlich read-only. Pro Key
  erfolgt höchstens ein automatischer Lookup je Mount, Retry nur explizit;
  verspätete Antworten respektieren Remove, Close, Guard und Destroy. Drei
  Viewports bleiben ohne horizontalen Overflow, hostile Markup bleibt Text,
  Konsole und Remote-Requestlog sind leer. Nach dem Fremdtab bleiben Draft,
  Notiz und Historie identisch, der Timer ist fortgeschritten und der
  Lookupzähler unverändert. `index.html`, Activity V1, SQL/RPC/RLS/ACL/Grants,
  `commitSession`, Draftschema, Storage und Save bleiben unverändert.
- Invalidiert durch: R4-Data-Access-/Shell-JS, Shell-CSS, Harness,
  R4-Contracttests, C2-Semantik/API, R3-Draft-/Lifecyclevertrag, produktive
  Script-Reihenfolge oder neue Netzwerk-/Storage-/SQL-Nutzung.

### HCR-023 - Activity V2 R5 Strength-Set-Editor bleibt isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>)
  und [R5 Roadmap](<../archive/MIDAS Activity V2 R5 Strength Set Editor Roadmap (DONE).md>)
- Ebene: local-runtime + browser + static
- Ausführung: automated + manual
- Wirkung: read-only; Draft und UI bleiben flüchtig und lokal
- Voraussetzung: R1-R5-/C2-JS, CSS, Harness und Contract-Tests gehören zum
  selben Repo-Stand; der Repo-Root wird für den Harness über einen lokalen
  HTTP-Server angeboten.
- Aktion: `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`
  und `node tools/activity-catalog.mjs check` ausführen; danach die Harness-
  Routen `empty`, `policies`, `history` und `all` bei 1440x900, 390x844 und
  320x800 prüfen und mindestens 30 Sekunden in einen Fremdtab wechseln.
- Erwartung: 81/81 Contract-Fälle sind grün. Das Draftschema v2 besitzt die
  exakte Set-API und die vereinbarten Setkeys; alle acht realen Strength-
  Feldpolicies sind fail-closed. Strength-Items beginnen mit drei leeren
  Eingabezeilen, Non-Strength-Items mit `sets: []`; leere Zeilen behaupten
  keine Leistung. Parser, abgeleitete Zustände, 1-bis-50-Grenze, Fokus-,
  Close- und Raceguards bleiben deterministisch. Historie bleibt read-only
  und befüllt den Draft nie vor. Die vier Harness-Fixtures liefern 0/8/4/12
  Items, alle drei Viewports bleiben ohne horizontalen Overflow und die
  Touchziele bei 320px mindestens 44 Pixel hoch. Produktiver Scriptload,
  Netzwerk, Storage, SQL/RPC und `commitSession` bleiben unberührt; Activity
  V1 und `index.html` bleiben unverändert.
- Invalidiert durch: R5-Draft-/Shell-JS, Shell-CSS, Harness und Contracttests;
  R1-/C2-Semantik oder Feldpolicies; R3-/R4-Draft-, Lifecycle- oder
  Historienvertrag; produktive Script-Reihenfolge oder neue Netzwerk-,
  Storage-, SQL-/RPC- oder Commitnutzung.

### HCR-024 - Activity V2 R6 Duration-/Distance-Editor bleibt isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>)
  und [R6 Roadmap](<../archive/MIDAS Activity V2 R6 Duration and Distance Editor Roadmap (DONE).md>)
- Ebene: local-runtime + browser + static
- Ausführung: automated + manual
- Wirkung: Draft-mutierend nur in flüchtiger isolierter Runtime und Harness;
  keine produktive Schreibwirkung
- Voraussetzung: R1-R6-/C2-JS, CSS, Harness und Contract-Tests gehören zum
  selben Repo-Stand; der Repo-Root wird für den Harness über einen lokalen
  HTTP-Server angeboten.
- Aktion: `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`
  und `node tools/activity-catalog.mjs check` ausführen; die zehn Activity-V2-
  JS-Dateien mit `node --check` prüfen. Danach die Harness-Routen `empty`,
  `policies`, `history` und `all` bei 1440x900, 390x844 und 320x800 prüfen und
  mindestens 30 Sekunden in einen Fremdtab wechseln.
- Erwartung: 85/85 Contract-Fälle sind grün. Draftschema v3 besitzt exakt sechs
  Itemkeys und elf Methoden; alle vier realen `duration`- und sieben
  `duration_distance`-Policies sind fail-closed. Pflichtdauer `1..1440`,
  optionale Distanz `0.01..1000` mit höchstens zwei Dezimalstellen und die
  optionale 500-Codepoint-Itemnotiz bewahren Rohtext und erzeugen ausschließlich
  abgeleitete ungespeicherte Itemzustände. R5-Strength-Sätze einschließlich
  `duration_sec` und `distance_m` bleiben unverändert. Historie bleibt read-only
  und befüllt den Draft nie vor; Sessionuhr und Itemdauer bleiben getrennt.
  Mixed Sessions, Rebuilds, Fokus-, Close-, Background- und Raceguards sind
  deterministisch. Die zwölf Fixture-/Viewportkombinationen bleiben ohne
  horizontalen Overflow, 320px-Touchziele mindestens 44 Pixel hoch. Produktiver
  Scriptload, Activity V1, `index.html`, Netzwerk, Storage/IndexedDB, SQL/RPC,
  Intensität und `commitSession` bleiben unberührt.
- Invalidiert durch: R6-Draft-/Shell-JS, Shell-CSS, Harness und Contracttests;
  R1-/C2-Semantik oder Non-Strength-Feldpolicies; R3-R5-Draft-, Set-,
  Lifecycle- oder Historienvertrag; produktive Script-Reihenfolge oder neue
  Netzwerk-, Storage-, SQL-/RPC-, Intensitäts- oder Commitnutzung.

### HCR-025 - Activity V2 R7 IndexedDB-Draft-Recovery bleibt isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [R7 Roadmap](<../archive/MIDAS Activity V2 R7 IndexedDB Draft Recovery Roadmap (DONE).md>)
  und [R7 Evidence](<../archive/MIDAS Activity V2 R7 IndexedDB Draft Recovery Evidence (DONE).md>)
- Ebene: local-runtime + disposable IndexedDB + browser + static
- Ausführung: automated + manual
- Wirkung: lokaler Write ausschließlich in der getrennten Activity-V2-
  IndexedDB des isolierten Harness; keine produktive Schreibwirkung
- Voraussetzung: R1-R7-/C2-JS, CSS, beide Harnesses und Contracttests gehören
  zum selben Repo-Stand; der Repo-Root wird für den Recovery-Harness über einen
  lokalen HTTP-Server angeboten. Keine echten Gesundheitsdaten verwenden.
- Aktion: `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`
  und `node tools/activity-catalog.mjs check` ausführen; alle zwölf Activity-
  V2-JS-Dateien mit `node --check` prüfen. Danach
  `session-recovery-harness.html` mit den kontrollierten Empty-, Recoverable-,
  Malformed-, Unavailable-, Saving-, Lifecycle-, Degraded-, Conflict- und
  Discard-Fixtures prüfen. Save -> Reload -> Continue sowie Discard ->
  Tombstone -> Reload in realer IndexedDB ausführen; Desktop, 390x844 und
  320x800 sowie Alertdialog, Fokus, Touchziele, Overflow und Konsole prüfen.
- Erwartung: 119/119 Contract-Fälle, Katalog `v2 / 80 / 47 / 58` und Syntax
  `12/12` sind grün. Draft v3 rehydriert exakt mit gespeicherter
  `catalog_version`; die feste DB `midas_activity_v2_recovery` v1 enthält nur
  Store `session_recovery` und Slot `active_session`. Vollständiger Token-/
  Lease-CAS serialisiert höchstens einen Write und hält nur den neuesten
  Pending-Snapshot. Save gilt erst nach Transaction Complete. Discard schreibt
  einen tokenrotierten Generationstombstone; ein alter Tab kann den Draft nicht
  wiederbeleben. Storage-/Discardfehler schließen die RAM-Session nicht.
  Unknown, corrupt und nicht auflösbare Katalogstände bleiben fail-closed; es
  gibt kein stilles Resume, Upgrade oder Delete. Der Recovery-Harness bleibt in
  allen drei Viewports ohne horizontalen Overflow, Touchziele mindestens 44
  Pixel hoch und die Browserkonsole frei von Fehlern. Activity V1,
  `index.html`, `healthlog_db`, Service Worker, Netzwerk, Supabase, SQL/RPC/
  RLS/Grants, `commitSession`, Android und Produktnavigation bleiben unverändert.
- Invalidiert durch: R7-Draft-Restore, Recovery-/Shell-JS, Shell-CSS,
  Recovery-Harness oder Contracttests; Semantik-/Katalogresolver; IDB-Name,
  Version, Store, Slot, Envelope, CAS, Autosave, Lifecycle oder Discardvertrag;
  produktive Script-Reihenfolge oder neue Netzwerk-, Supabase-, SQL-/RPC-,
  Commit-, Service-Worker-, Android- oder Legacy-Storage-Nutzung.

### HCR-026 - Activity V2 R8 Commit und Katalogkompatibilität bleiben isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [R8 Roadmap](<../archive/MIDAS Activity V2 R8 Core Commit and Android Recovery Integration Roadmap (DONE).md>)
  und [R8 Evidence](<../archive/MIDAS Activity V2 R8 Core Commit and Android Recovery Integration Evidence (DONE).md>)
- Ebene: local-runtime + disposable PostgreSQL 17 + Browser + produktiver
  SQL-Postcheck + Android-Build; Android Device nicht ausgeführt
- Ausführung: automated + manual + owner-gated SQL
- Wirkung: produktiv ersetzt SQL 22 ausschließlich
  `activity_v2_commit_session(uuid,jsonb)` und reassertiert dessen bestehende
  ACL. Kein Katalog-, Tabellen-, Policy-, Index- oder Sessionwrite; kein Web-,
  Edge- oder APK-Deploy und kein Activity-V1-Write.
- Voraussetzung: R1-R8-/C2-Sources und Tests gehören zum selben Repo-Stand;
  PostgreSQL-Fixtures laufen nur disposable. Produktives SQL erfordert den
  exakten Source-/Hash-/Owner-/ACL-/RLS-/Katalog-Preflight und ein separates
  Owner-Gate. Keine echten Trainingssessions für den Smoke erzeugen.
- Aktion:
  `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`, alle
  Activity-V2-JS-Dateien rekursiv mit `node --check`,
  `node tools/activity-catalog.mjs check` und
  `node tools/activity-v2-r8-isolation.mjs --current` ausführen. Danach das guarded
  Fixture `sql/tests/22_Activity_V2_Commit_Compatibility_fixture.sql` auf
  PostgreSQL 17 ausführen. Die lokale Test-PWA unter
  `/app/modules/vitals-stack/activity/v2/test-pwa/?fixture=all` für
  Unknown/identischen Retry, Reload, Offline, Races und drei Viewports prüfen.
  Android Debug und Release bauen; ein Device-Smoke darf nur mit eigenem Gate
  und genau einem autorisierten ADB-Gerät beginnen.
- Erwartung: 179/179 Contracts, Syntax 21/21, Katalog
  `v2 / 80 / 47 / 58` und Isolation
  `protected=7, product_v2_loads=0, core_network_edges=0,
  unsafe_diagnostics=0, secret_material=0, recovery_deletes=0,
  local_worker_scope=1`. Das PostgreSQL-17.6-Full-Fixture beweist Forward,
  Rerun, exakten R2-Rollback, Wiederherstellung, v1/v2/v3, Missing/Policy,
  Replay, Responseverlust und zwei Races; Endstand Katalog 78/80/0 und
  Sessions/Items/Sets 0/0/0. Der Browser beweist All, Unknown/Retry,
  Preparing/Committing-Freeze, Reload, Offline, 2-/3-Tab-Races sowie
  1440x900, 390x844 und 320x800. Debug-Merge ist
  `de.schabuss.midas.activityv2test` mit localhost/Cleartext; Release-Merge
  bleibt `de.schabuss.midas` ohne Cleartext und mit Produkt-URL.
- Produktiver Nachweis 2026-08-11: Forward-SHA-256
  `429520e59295939c7f9279a2a694c6f9d7b4770d4bb9106bf8b7d2cb35b3d0e3`;
  RPC-Source R2 `2241cea9…1418e` -> R8 `7cdabca3…5177e`; Katalog 78/80/0
  und Historie 0/0/0 vor/nach, Owner/ACL/RLS/Policies unverändert.
- Bewusste Evidence-Grenze: Der Owner beendete S5 nach der grünen technischen
  Kernmatrix. ADB und Wireless Debugging meldeten 0 Geräte; deshalb gab es
  keine Installation, Reverse-Regel, Force-Stop oder Prozess-Reclaim. Der
  finale CodeRabbit-Null-Lauf blieb nach Korrektur von F-ACT-R8-43 bis -61
  rate-limitiert. Diese beiden Nachweise sind `NOT EXECUTED`, nicht `PASS`.
- Invalidiert durch: Draft-/Recovery-/Commit-/Shell-/Data-Access-JS,
  Semantik/Katalog, SQL 22 oder Rollback, RLS/ACL/Owner/Functionsource,
  Test-PWA-/Worker-/Android-Debuggrenze, Produkt-Scriptload, Activity V1,
  Dual-Write, physisches Recovery-Delete oder ein späterer Produktcutover.

### HCR-027 - Activity V2 R9 History, Correction und Delete bleiben isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [R9 Roadmap](<../archive/MIDAS Activity V2 R9 Session History Detail Correction and Deletion Roadmap (DONE).md>)
  und [R9 Evidence](<../archive/MIDAS Activity V2 R9 Session History Detail Correction and Deletion Evidence (DONE).md>)
- Ebene: local-runtime + Browser + disposable PostgreSQL 17/PostgREST +
  produktiver read-only SQL-Postcheck
- Ausführung: automated + manual + einmalig owner-gatetes SQL 23
- Wirkung: produktiv ausschließlich additive Revision/RPC/ACL-Struktur; kein
  Productload, keine reale Activity-V2-Session, Korrektur oder Löschung
- Voraussetzung: R1-R9-/C2-Sources und Tests gehören zum selben Repo-Stand.
  SQL-Fixtures laufen nur disposable. Produktive Mutation-RPC-Smokes bleiben
  verboten, solange keine eigene reale Session und gesonderte Freigabe
  existieren.
- Aktion: `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`,
  rekursive `node --check`-Prüfung und
  `node tools/activity-v2-r8-isolation.mjs --current` ausführen. Bei SQL- oder Fixture-
  Änderung das guarded Fixture
  `sql/tests/23_Activity_V2_History_Lifecycle_fixture.sql` auf PostgreSQL 17
  vollständig ausführen. Den isolierten R9-Harness bei 1440x900, 390x844 und
  320x800 auf History/Detail/Correction/Delete, Conflict, Unknown Outcome,
  Admission, Fokus, A11y, Overflow und Konsole prüfen. Produktiv nur read-only
  Revision, Funktionsquellen/ACLs, Data-API-Negativgrenze, R8-Kanonik und
  Session-/Item-/Set-Zähler prüfen.
- Erwartung: 208/208 lokale Contracts und Isolation
  `protected=7, product_v2_loads=0, core_network_edges=0,
  unsafe_diagnostics=0, secret_material=0, recovery_deletes=0,
  local_worker_scope=1`. Die Historie ist bounded und keyset-paginiert;
  Details verwenden gespeicherte Snapshots. Correction ist atomarer Vollersatz
  unter Revision-/Content-Dual-CAS, bewahrt Erstellungsidentität und
  ursprüngliche Katalogversion und behandelt Child-UUIDs nicht als fachliche
  Identität. Delete ist ownergebunden, bestätigt, wiederholsicher und cascaded.
  Edit/Edit-, Edit/Delete- und Delete/Delete-Races, Replay und Unknown Outcomes
  bleiben deterministisch. SQL 23 besteht Fresh/Rerun/Drift/Rollback/Race/
  Security; `midas_private` bleibt außerhalb der Data API. Das produktive
  Postimage bleibt 0/0/0 und Activity V1 der einzige sichtbare Consumer.
- Reviewgrenze: Vier erfolgreiche CodeRabbit-Läufe lieferten berechtigte
  Findings, die vollständig korrigiert und revalidiert wurden. Der danach
  angeforderte Null-Lauf endete vor Analyse rate-limitiert; er ist kein PASS,
  sondern eine am 2026-08-13 ausdrücklich owner-akzeptierte, nicht blockierende
  Restunsicherheit. R8-T16/T19 bleiben ebenfalls keine R9-PASS-Evidence.
- Invalidiert durch: R9-Data-Access-/Canonicalization-/Correction-/History-/
  Shell-/CSS-/Harness-/Contractteständerungen; SQL 23, Rollback, Fixture oder
  SQL-16-Grants; Revision-, Cursor-, Snapshot-, Fingerprint-, CAS-, ACL-/RLS-/
  Auth-/Owner-/Search-Path-/Overload-/Data-API- oder Cachevertrag; neue
  Produkt-Scriptloads, Activity-V1-/R7-/R8-Kopplung, reale Lifecycle-Nutzung
  oder späterer Produktcutover.

### HCR-028 - Activity V2 R10 Coaching-Export bleibt vollständig, sicher und isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [R10 Roadmap](<../archive/MIDAS Activity V2 R10 Completed Activity Coaching Export V1 Roadmap (DONE).md>)
  und [R10 Evidence](<../archive/MIDAS Activity V2 R10 Completed Activity Coaching Export V1 Evidence (DONE).md>)
- Ebene: local-runtime + isolierter Browser + disposable PostgreSQL 17.6 +
  produktiver read-only SQL-Postcheck
- Ausführung: automated + manual + einmalig owner-gatetes SQL 24
- Wirkung: produktiv ausschließlich eine additive read-only Exportfunction
  und deren ACL; kein Productload, keine Session-/Item-/Set-DML, kein Doctor-
  oder Health-Export-Delta
- Voraussetzung: R1-R10-/C2-Sources und Tests gehören zum selben Repo-Stand.
  SQL-Fixtures laufen nur disposable. Produktiv sind ausschließlich read-only
  Function-/ACL-/Auth-/Count-/Empty-V1-Postchecks erlaubt, sofern kein neues
  Owner-Gate vorliegt.
- Aktion: `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`
  und `node tools/activity-v2-r8-isolation.mjs --current` ausführen. Bei SQL-24-,
  Rollback-, Fixture-, SQL-16- oder direkter Dependencyänderung das guarded
  Fixture `sql/tests/24_Activity_V2_Coaching_Export_fixture.sql` vollständig auf
  PostgreSQL 17.6 ausführen. Den isolierten R10-Harness bei Desktop, 390x844
  und 320x800 auf Presets, Custom Range, Invalid/Empty/Error/Retry, stale
  responses, A11y/Overflow/Konsole und parsebaren/revoketen JSON-Download
  prüfen. Produktiv keinen Browserharness und keine synthetischen Daten nutzen.
- Erwartung: Schema `midas.activity-coaching-export.v1`; inklusive Vienna-
  Range bis 366 Tage; exakt ein vollständiger ownergebundener Snapshot-RPC;
  keine R9-N+1-Pagination; deterministische Session-/Item-/Set-/Caution-
  Reihenfolge; historische Semantik aus `catalog_version` + `item_key`;
  exakte Units und Counts; Caps 1000/10000/50000 als expliziter Fehler statt
  Truncation. Function ist `postgres`-owned, `STABLE SECURITY INVOKER`,
  `search_path=''`; Execute nur für `authenticated`, nicht für PUBLIC/anon/
  service_role. Fehlender Auth und fremder Owner liefern keine Daten.
- Abschlussbaseline 2026-08-22: Activity-V2-Contracts `237/237`, fokussierte
  R10-Matrix `29/29`, Isolation `product_v2_loads=0` und
  `r10_negative_oracles=6`, Browser Desktop/390/320 `3/3` sowie vollständiges
  PostgreSQL-17.6-Fixture PASS. SQL-24-Dateihash
  `fad0af25e471553a7d1f7263e502d0e5a58423560fc655753a7630f5ba3bd1b6`,
  Functiondef-Hash
  `ef3b00b9e674fa379d0e190c8c8b9866d14d4994f488e4b1279c66d174c22376`.
  Produktiv waren und blieben Sessions/Items/Sets 0/0/0; ein angemeldeter
  Realuser erhielt ein clientvalidiertes Empty-V1, Anon/fehlender Auth wurden
  abgelehnt und es entstand keine neue R10-Advisorwarnung.
- Watchlists: Die bekannten R8/R9-Security-Advisorhinweise bleiben
  R10-fremd. Wenn der In-App-Browser-Service fehlt, ist der dokumentierte
  lokale Edge-/Playwright-Fallback zulässig; ein nicht ausgeführter
  Browsercheck darf dennoch nie als PASS behauptet werden.
- Invalidiert durch: Exportvertrag/-validator/-controller/-shell/-fixture,
  `loadCoachingExport`, SQL 24 oder Rollback, SQL-16-R10-Grantguard, R8/R9-
  Dependencyfunction, Tabellen-/Katalogschema, RLS/ACL/Owner/Search Path,
  Range-/Cap-/Snapshot-/Sortier-/All-or-Error-Vertrag, neuer Produkt-Scriptload,
  Activity-V1-/Doctor-/Health-/MCP-/Importkopplung oder R14-Capture-Cutover.

### HCR-029 - Activity V2 R11 Doctor-, Report- und Health-Consumer bleiben sicher und isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [Doctor View Module Overview](<../modules/Doctor View Module Overview.md>),
  [Reports Module Overview](<../modules/Reports Module Overview.md>),
  [R11 Roadmap](<../archive/MIDAS Activity V2 R11 Doctor View and Report Integration Roadmap (DONE).md>)
  und [R11 Evidence](<../archive/MIDAS Activity V2 R11 Doctor View and Report Integration Evidence (DONE).md>)
- Ebene: local-runtime + isolierter Browser + Deno + disposable PostgreSQL 17
  + produktiver read-only SQL-Postcheck
- Ausführung: automated + manual + genau einmal owner-gatetes SQL 25
- Wirkung: im fachlichen Public-Schema ausschließlich eine additive read-only
  Consumerfunction und deren ACL; die Supabase-DDL-Aktion schreibt ihren
  operativen Migration-History-Eintrag. Kein Productload, keine Activity-/
  Report-DML und kein Web-, Edge-, Service-Worker-, APK- oder Device-Deploy
- Voraussetzung: R1-R11-/C2-Sources und Tests gehören zum selben Repo-Stand.
  SQL-Fixtures laufen nur disposable. Activity V1 bleibt produktiv aktiv;
  R13 besitzt die read-only Consumeraktivierung und R14 allein den Capture-
  Cutover.
- Aktion: `node --test app/modules/vitals-stack/activity/v2/*.contract.test.js`
  sowie die direkten Doctor-Contracts und
  `node tools/activity-v2-r8-isolation.mjs --current` ausführen. Die vier R11-Deno-
  Contracts samt Check/Lint/Format ausführen. Bei SQL-25-, Rollback-, Fixture-
  oder SQL-16-Änderung das guarded Fixture
  `sql/tests/25_Activity_Consumer_Compatibility_fixture.sql` und die SQL-16-
  Driftmatrix vollständig auf PostgreSQL 17 ausführen. Den isolierten Doctor-
  Harness bei Desktop, 390x844 und 320x800 auf report-first, Lazy, Empty,
  Error, Stale, Logout, V1-Delete, V2-read-only, Health Export V3, Overflow und
  Konsole prüfen. Produktiv nur Function-/ACL-/Auth-/Daten- und Runtime-
  Postconditions lesen.
- Erwartung: `midas.activity-consumer.v1`; V1-Ereignis und V2-Session sind je
  eine Aktivitätseinheit, aktive Tage sind unterschiedliche Wiener
  Kalendertage und Sessiondauer wird genau einmal gezählt. Der inklusive Range
  umfasst höchstens 400 Tage; Caps sind 1000 V2-Sessions und 50 Items pro
  Session. Ungültige Quellen und Caps schlagen ohne Teilantwort fehl. Function
  ist `postgres`-owned, `STABLE SECURITY INVOKER`, `search_path=''`; Execute
  nur für nicht anonyme `authenticated`-Aufrufe, kein Ownerparameter. Doctor-
  und Reportcopy bleiben report-first und enthalten keine Übungen, Sätze,
  Reps, Gewichte, Volumen oder Empfehlungen. Health Export V2 und R10-
  Coaching-Export bleiben getrennt; V3 ist strikt, privat und all-or-error.
- Abschlussbaseline 2026-08-23: Node `276/276`, Deno `37/37`, Browser `5/5`,
  PostgreSQL-17.11-Full-Fixture und SQL16-Driftmatrix PASS. SQL-25-Dateihash
  `77be7b9fb633d324a9f51f11640b015fcc54bea7e50dcf5392dc22ea424bc572`,
  Functiondef-Hash
  `f7226f6a81e2057cd4ea345fc5d2c099b1ad88f54d8066d9b7f1759f191b3c3d`.
  Produktiv blieben V1 `65`, ungültige V1-Quellen `0`, Katalog `78/80`, V2
  Sessions/Items/Sets `0/0/0` und ein bestehender Range-Report samt Hashes
  unverändert. Authenticated Empty-Runtime und anonyme Ablehnung sind PASS;
  Report-Edge blieb ACTIVE Version 50.
- Reviewgrenze: CodeRabbit 0.7.5 lief in S5 genau einmal initial und einmal
  verifizierend. Alle fünf berechtigten Findings wurden korrigiert; weitere
  Läufe waren nach dem vereinbarten Reviewvertrag nicht vorgesehen. Der native
  Full Review und alle direkt invalidierten Checks sind grün.
- Watchlists: drei intentional gehärtete R8/R9-`SECURITY DEFINER`-Hinweise,
  deaktivierte Leaked-Password-Protection und acht `unused_index`-Infos. Keine
  Warnung betrifft den R11-RPC; die Watchlist bleibt separat zu pflegen.
- Invalidiert durch: Consumer-/Validator-/Data-Access-/Doctor-/Report-/Health-
  Export-V3-Änderungen; SQL 25, Rollback, Fixture oder SQL 16; V1-View,
  V2-Tabellen, Katalog, RLS/ACL/Owner/Search Path, Auth-/Anonymous-, Range-,
  Count-, Sortier-, Sanitization-, Report-first- oder All-or-Error-Vertrag;
  Productimport, Web-/Edge-/SW-/APK-Deploy, Activity-/Report-DML oder eine
  vorgezogene R13-/R14-Aktivierung.

### HCR-030 - Activity V2 R12 Protein-/Trendpilot-Kompatibilität bleibt isoliert

- Vertrag: [Activity Module Overview](<../modules/Activity Module Overview.md>),
  [Protein Module Overview](<../modules/Protein Module Overview.md>),
  [Trendpilot Module Overview](<../modules/Trendpilot Module Overview.md>) und
  [R12 Roadmap](<../archive/MIDAS Activity V2 R12 Protein Target and Trendpilot Compatibility Roadmap (DONE).md>)
- Ebene: pure Deno-Contracts + Node/static Product-Isolation
- Ausführung: automated; keine Datenbank, kein Browser, kein Device und kein
  produktiver Runtime-Smoke
- Wirkung: ausschließlich sieben neue unreferenzierte lokale TypeScript-,
  Test- und Isolationstool-Dateien; keine SQL-, ACL-, Workflow-, Handler-,
  Productload-, Deploy- oder Schreibwirkung
- Voraussetzung: Der R11-Validator und SQL25-Postimagefingerprint aus HCR-029
  sind unverändert. Activity V1 bleibt der einzige produktive Capture-Pfad;
  R13 besitzt Auth-/Schedulerbrücke, Version, Payload und Aktivierung.
- Aktion: `deno test` für Shared Context, Protein- und Trendpilotadapter sowie
  Deno Check/Lint/Format ausführen; danach
  historische R12-Evidence (Snapshottool im Archiv, kein aktueller
  Produktcheck) und `git diff --check`.
- Erwartung: Ein validierter R11-Snapshot darf mehrere explizite,
  vollständig enthaltene 28-Tage-Fenster bedienen. Unterschiedliche Wiener
  Tage zählen einmal, belegte Wochen laufen Montag bis Sonntag. Protein bleibt
  bei ACT1 `<2`/`0.1`, ACT2 `2-5`/`0.2`, ACT3 `>=6`/`0.3`. Trendpilot bleibt
  beim Gate `>=4` Aktivtage oder `>=2` Wochen, high `>=8`, low `<=3`, sonst
  ok beziehungsweise vor Gate unknown; der neue Output heißt
  `active_days_4w`, alte `sessions_4w`-Events bleiben unberührt.
- Abschlussbaseline 2026-08-23: Deno `15/15`, Check/Lint/Format, Node-Syntax,
  Isolation `protected=14`, `r12_files=7`, `product_wiring=0`,
  `runtime_dependencies=0` und diff-check PASS. CodeRabbit 0.7.5 lief genau
  einmal initial und einmal verifizierend; alle R12-relevanten Issues wurden
  korrigiert, drei fremde Baseline-Issues nicht angefasst. Die Verifikation
  ergänzte noch ein lokal grün bestätigtes Empty-Postimage; kein dritter Lauf
  gemäß Reviewbudget.
- Nicht erneut ausgeführt: HCR-029-/R11-Fullmatrix, IM-013, PT-014, Browser,
  Docker/PostgreSQL, Supabase Local/Remote, Workflow, Edge/Web/SW/APK/Device
  und Deploy, weil keine jeweilige Invalidation oder produktive Wirkung
  eingetreten ist.
- Invalidiert durch: R11-Snapshot/Validator oder SQL25; Shared-Context-
  Schema/Range/Wien-/Wochenlogik; Protein-ACT-Schwellen/Modifier;
  Trendpilot-Gates/Level/Payload; Producthandler-, Workflow-, Auth-, Scheduler-,
  SQL-, Productload- oder R13-/R14-Aktivierungsdelta.


### HCR-036 - Capturegeste erreicht den aktiven Writer und Transport

- Vertrag: [Capture Module Overview](<../modules/Capture Module Overview.md>)
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable
- Voraussetzung: echte index.html/Listener/Module, isolierte IndexedDB und gültige synthetische Session; alle Transporte lokal fulfilled.
- Aktion: Bodywerte eingeben und sichtbaren Speichernbutton klicken; Domainbody, lokale Speicherung, RESTrequest und Feedback verfolgen.
- Erwartung: genau normale Capturekette mit raw-public/User-JWT-Headern und passender Rückantwort; Felder/Feedback konsistent; kein alternativer Writer oder echter Gesundheitswrite.
- Invalidiert durch: Capturelistener, Bodydomain, DBadapter, Webhooks, Auth oder Feedback.
- Cleanup: isolierten Browser-/VM-/Envzustand verwerfen; keine produktive Wirkung.


### HCR-037 - Reportgeste beweist positiven Read-back und Renderlifecycle

- Vertrag: [Reports Module Overview](<../modules/Reports Module Overview.md>)
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable
- Voraussetzung: echter Doctor/PIN/Formularpfad, gültige synthetische Session, lokal persistierende Reportresponsefixture.
- Aktion: zulässigen Zeitraum per aktivem Formular erzeugen; erfolgreichen Transport und nachfolgenden Reportread/render beobachten.
- Erwartung: ein sichtbarer range_report, User-JWT/public Header getrennt, Narrativ als Text; Singleton-/Replacementbackend separat nach HCR-015 prüfen, keine echte Report-/Gesundheitswirkung.
- Invalidiert durch: Doctorunlock, Formlistener, Reportheader, Responseform, Lifecycle oder Renderer.
- Cleanup: isolierten Browser-/VM-/Envzustand verwerfen; keine produktive Wirkung.

### HCR-038 - Verlauf und Export sind von den Einzelwerten unabhängig

- Vertrag: [Doctor View](<../modules/Doctor View Module Overview.md>), Chart-Snapshot und strikter Health Export V3.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Aktive Listener, mit und ohne Bericht. Testwerte vor, an und nach
  den Grenzen, mehr als eine Serverseite.
- Aktion: Über Hub, Arztansicht und Entsperrung Verlauf öffnen. Export auslösen
  und abbrechen bzw. bestätigen. 1/400/401 Tage, Zukunft und Domänenfehler
  prüfen. Requests und Datei vergleichen.
- Erwartung: Beide Grenzen im Transport wirksam. Exakte Reihenmenge, kein
  Teil-Download. Ungültig oder abgebrochen ohne Aktion. Neuer Bericht hat eigene
  gültige Vorgabe.
- Invalidiert durch: Datumshilfe, URL-Builder, Auth-Resume, V3, Chart oder
  Reportdefaults.
- Cleanup: Eigenes isoliertes Browserprofil und Fixtures verwerfen.

### HCR-039 - Ältester Wert bleibt auch hinter einer Lücke erreichbar

- Vertrag: [Doctor View](<../modules/Doctor View Module Overview.md>), alle vier Doctor-Tabs.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Bekannte ID-Mengen über mehr als 800 Tage mit leerem
  Zwischenfenster, künstlich kurzen Antworten, gleichem Tag, Notiz ohne BP, V1
  und V2.
- Aktion: Bericht öffnen, dann Tabs nacheinander bis zum Ende scrollen.
  Seitenkante durch BP-Tag legen. Per Tastatur nachladen. Ergebnis gegen
  Fixture-IDs prüfen.
- Erwartung: Vor Öffnung keine Detailanfrage. Alle erwarteten Einträge genau
  einmal, BP getrennt, Anmerkungen korrekt, keine Datumspflicht, kein Abbruch bei
  leerem Teilfenster. Explizites Ende.
- Invalidiert durch: Filter, IDs, Sortierung, Snapshot, Tab- oder Scrolllogik.
- Cleanup: Eigenes isoliertes Browserprofil und Fixtures verwerfen.

### HCR-040 - Ladefehler und Sperre schützen vor veralteten Karten

- Vertrag: [Doctor View](<../modules/Doctor View Module Overview.md>), Doctor-Lifecycle, getrennte Datenquellen und Session.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Gedrosselte Seiten, getrennter lokaler Teilbestand, zwei
  Testidentitäten, Desktop und schmaler Viewport.
- Aktion: Doppelt scrollen, Tab wechseln, Timeout, Retry, offline, Panel
  schließen, abmelden und verspätet antworten lassen. In der offenen Liste
  eine Änderung simulieren, die Aktualisierung fehlschlagen lassen und die
  Antwort beim Wiederholen gezielt zurückhalten. Den Vorgang mit einer
  lokalen Änderung und einem Lesefehler auch offline ausführen.
- Erwartung: Keine Doppelzeile, kein Sprung, Fehler wiederholbar am selben Anker.
  Während der Wiederholung bleibt der bisherige Wert mit Ladestatus sichtbar.
  Erst nach der Antwort erscheint der neue Wert. Online das bestätigte
  Listenende prüfen, offline die Kennzeichnung des Teilbestands.
  Fehlende Quelle sichtbar. Nach Sperre weder alte Daten noch wirksame Aktionen.
- Invalidiert durch: Lifecycle, Aktualisierungslogik, Worker, Scrollcontainer, Auth oder Fallback.
- Cleanup: Eigenes isoliertes Browserprofil und Fixtures verwerfen.

### HCR-041 - Trendpilot behält seine eigenen Zeitfenster und Aktionen

- Vertrag: [Doctor View](<../modules/Doctor View Module Overview.md>), zu PT-016 ergänzende Seitenintegration.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Hinweise über einer Seitengrenze mit gleicher Startzeit,
  simulierte lokale Antwort auf Bestätigung und Löschung.
- Aktion: Aufklappen, weiterladen, einen Hinweis bestätigen, anderen nach
  Rückfrage löschen, Fehler wiederholen und neu öffnen.
- Erwartung: Jeder Hinweis einmal, Originalzeitraum erhalten, korrekte Ziel-ID
  und Rücklesen. Keine Abhängigkeit von entfernten Datumsfeldern oder Mutation
  eines Messwerts.
- Invalidiert durch: Trendpilot-Abfrage, Aktionen, DOM-Bindung oder
  Seitenbildung.
- Cleanup: Eigenes isoliertes Browserprofil und Fixtures verwerfen.

### HCR-042 - Nur die ausgewählte Quelle darf sich ändern

- Vertrag: [SQL31](../../sql/31_Single_Event.sql), atomare Änderung oder Löschung über den echten Datenadapter.
- Ebene: local-runtime
- Ausführung: automated
- Wirkung: disposable, isolierter Teststack mit Testowner
- Voraussetzung: Zwei isolierte Identitäten, mehrere Typen und BP-Kontexte am
  selben Wiener Tag sowie Nachbareinträge an UTC- und Sommerzeitgrenzen.
- Aktion: Mit falschem Owner, Typ, Kontext und alter Version schreiben. Zwei
  parallele Korrekturen und gezielte Löschung mit Bestandsvergleich ausführen.
- Erwartung: Genau eine passende Mutation gewinnt, Konflikt oder fehlendes Ziel
  erkennbar. ID stabil, Nachbarn und nicht freigegebene Felder identisch. Ohne
  Berechtigung kein Zugriff.
- Invalidiert durch: Auth, Mutation, RLS, Zeitbezug, Konflikt- oder
  Rückgabevertrag.
- Cleanup: Nur eigene Testdaten zurückrollen und Ausgangsstand prüfen.

### HCR-043 - Korrektur erhält Rohwerte und medizinische Bedeutung

- Vertrag: [Feldvertrag](<../modules/Capture Module Overview.md#korrekturen-in-den-einzelwerten>), Editor und bestehende Feldregeln.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Aktive Seite mit isolierter DB und echtem lokalen Transport.
  Gültige Originale mit Nachkommastellen, optionale Lücken,
  Teil-Body, getrennte BP-Kommentare und Tagesnotiz, Labor mit allen
  Feldern und zweites Labor ohne optionale Werte.
- Aktion: Je Karte öffnen, abbrechen, ungültig und gültig speichern, gezielt
  löschen. Auch letzte Zeile einer älteren Karte per Tastatur entfernen.
  Aktiven Listener, Request, Quelle und Anzeige erneut prüfen.
  Bei Labor jedes Feld einzeln ändern, Kommentar leeren und erneut laden.
  Bei parallelem Edit den konkurrierenden Originalstand stehen lassen.
- Erwartung: Keine Mutation bei Abbruch, Konflikt oder ungültigem Feld.
  Unveränderte Felder und Präzision bleiben erhalten. Nur gewählte Quelle
  geändert. Labor behält Einheit, übrige Felder und Lücken. Keine
  abgeleitete CKD-Stufe. MAP/PP stimmen mit dem bestehenden Pfad überein.
  Fokus bleibt auf der Quelle oder ihrem sichtbaren Nachbarn, bei Leere
  auf dem Tab.
- Invalidiert durch: Feldmapping, Einheiten, Parser, Editor, Trigger oder
  Rücklesen.
- Cleanup: Isoliertes Profil und eigene DB-Fixtures zurücknehmen.
  Unberührte Vergleichszeilen prüfen.

### HCR-044 - Ein Klick bleibt auch bei Netzfehler eine Aktion

- Vertrag: [Einzelwerte](<../modules/Doctor View Module Overview.md#eine-karte-korrigieren>), Mutationsstatus und lokale Kopien.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Aktive Listener, isolierte IndexedDB mit verknüpften und
  mehrdeutigen Kopien. Antwort nach erfolgreichem Write geht verloren.
- Aktion: Doppelklick, Timeout, Neuladen und Offlineansicht auslösen. Logout vor
  verspäteter Antwort und sichtbaren Login bei bereits aktiver Sperre prüfen.
  Nach Servererfolg lokalen Fehler provozieren. Zwischen Auswahl beim
  Reconnect und Versand eine Kopie sperren, eine zweite unverändert lassen.
- Erwartung: Kein zweiter Write, ungeklärter Stand sichtbar. Kein
  Wiederauftauchen veralteter Werte als gültig. Andere Daten bleiben intakt, nach
  Logout keine fremde Karte und kein blockierender Editor. Gesperrte Kopie
  nicht versenden, die unabhängige ausstehende Zeile genau einmal senden.
- Invalidiert durch: Listener, Retry, IndexedDB, Session, Refresh oder Cache.
- Cleanup: Eigenes isoliertes Browserprofil und Fixtures verwerfen.

### HCR-045 - Alte und aktuelle Korrekturen haben unterschiedliche Folgen

- Vertrag: [Einzelwerte](<../modules/Doctor View Module Overview.md#eine-karte-korrigieren>), Profil, Protein, Trendpilot, Abendstatus, Chart, V3 und Bericht.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Alte und jüngste Messung, mit und ohne Nachfolger, aktiver
  Doctor-Lock an/aus, isolierte Uhr, lokale Consumer mit Testdaten,
  keine Verbindung zu produktiven Push- oder Zeitjobpfaden.
- Aktion: Altes Gewicht ändern, neueste Labor- bzw. Körperquelle berichtigen und
  löschen. CKD-Stufe, eGFR und Kommentar getrennt prüfen. Lokale
  Protein- und Trendpilot-Leser am neuen Stand ausführen, ohne Zeitjob.
  Heutige Abendmessung entfernen. Antworten zu Labor und BP zeitversetzt
  überholen lassen. Während einer Abfrage einen Abendwert speichern,
  die jüngere Abfrage auch scheitern lassen. Profilentwurf bei Erfolg
  und Fehler vergleichen. Consumer und lokale Requests prüfen.
- Erwartung: Kein historischer Input als aktuelles Gewicht. Jüngster gültiger
  Stand oder offener Zustand, Schutzregeln wirksam. Abendstatus nach Bestand.
  Profil und Protein lesen die maßgebliche Stufe nach ihren Regeln.
  Trendpilot erhält den korrigierten Laborstand im passenden Fenster.
  V3 enthält den aktualisierten Laborkommentar. Verlauf nach Geltung
  aktualisiert, gespeicherter Bericht unverändert. Hinweis zur
  Neuerstellung bei erfolgreicher Korrektur oder Löschung, kein falscher
  Erfolg bei Konflikt oder Abbruch. Keine veraltete Laborstufe, keine
  lokale Abendmeldung bei unbestätigtem Bestand. Bei bestätigter Lücke
  erst zur regulären Bewertung melden. Medikationsfeld verlässt den
  Ladezustand, offene Profileingaben bleiben erhalten.
- Invalidiert durch: Datumslogik, Profil-, Protein-, Trendpilot-, Export-,
  Incident- oder Refreshpfad.
- Cleanup: Eigenes isoliertes Browserprofil und lokale Fixtures verwerfen.
  Unveränderten Stand der Vergleichsdaten prüfen.

### HCR-046 - Training öffnet die richtige Sitzung

- Vertrag: [Activity-Historie](<../modules/Activity Module Overview.md#einzelwerte-im-lokalen-webstand-v36>) und V1-Grenze.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Gemischter Tag, V2-Ziel außerhalb der ersten History-Seite,
  zusätzlich Recovery- und Sperrzustand.
- Aktion: Aus Einzelwerten zu V2 wechseln, vorhandene Korrektur ausführen und
  zurückkehren. Blockierten Übergang und V1-Löschung getrennt versuchen.
- Erwartung: Richtige ID, genau der vorhandene V2-Writer. Entwurf bleibt
  geschützt. V1 nur gezielte Löschung ohne V2-Wirkung, kein V1-Writer für neue
  Einheiten. Rücksprung an derselben Stelle.
- Invalidiert durch: ProductLifecycle, Controller, Sitzungs-ID, Recovery, V1-
  oder V2-Mutation.
- Cleanup: Eigenes isoliertes Browserprofil und Fixtures verwerfen.

### HCR-047 - W1 lässt sich am Handy in der Karte erledigen

- Vertrag: [Einzelwerte](<../modules/Doctor View Module Overview.md#eine-karte-korrigieren>) ohne Pflichtzeitraum.
- Ebene: device
- Ausführung: owner-observation
- Wirkung: disposable, freigegebene isolierte Android-PWA mit Testdaten
- Voraussetzung: G-GERÄT, Stephan am ausgewiesenen Android-Stand, isoliertes
  Profil, lokale Testdaten und nachweislich kein Produktivtransport.
- Aktion: Älteren Tag finden, morgens ändern, abends vergleichen, Löschung
  abbrechen, einen Laborwert mit bestätigter Einheit korrigieren,
  Training öffnen und zurückkehren.
- Erwartung: Keine verdeckten Aktionen, klar erkennbares Ziel, unveränderter
  Abend, richtige Position. Geänderter Laborwert und Einheit lesbar.
  Bedienurteil von Stephan getrennt erfassen.
- Invalidiert durch: Mobile CSS, Touch, Fokus, Navigation, Editor, Auth oder
  Gerätefassung.
- Cleanup: Eigenes Testprofil entfernen, persönlichen Zustand bewahren.

## Medizinische Ereignisse

Die [Modulübersicht](../modules/Medical%20Events%20Module%20Overview.md)
beschreibt Eingaben, Zugriff, Abgleich und Lesevertrag. D31–33 und A2
stammen aus [EEB-EX-03](../archive/EEB-EX-03%20%28DONE%29.md).

### HCR-048 - Ereignisse sind zeitlich eindeutig und eigentümergebunden

- Vertrag: D33, ergänzend zu BS-006/007/008/010.
- Ebene: local-runtime
- Ausführung: automated
- Wirkung: disposable, isolierter Teststack mit Testowner
- Voraussetzung: Isolierte DB, zwei Eigentümer, nicht angemeldete und anonyme
  Requests, fester Wiener Tag.
- Aktion: Schema und Rückweg prüfen. Eigene und fremde CRUD-Versuche, zwei
  Einträge am selben Tag, Ende null/gleich/früher, Zukunft, Leertext, Grenzen
  0/1/5/6 und konkurrierende Edits ausführen.
- Erwartung: Nur eigene gültige Aktionen, neue ID pro Absicht, stabile ID bei
  Änderung, kein verlorenes Update. Rückweg bewahrt gespeicherte Zeilen und den
  Schutz.
- Invalidiert durch: DDL, Policy, API-Grants, heutiger Tag, Versions- oder
  Schreibvertrag.
- Cleanup: Nur eigene Testdaten zurückrollen und Ausgangsstand prüfen.

### HCR-049 - Der richtige geschützte Einstieg öffnet genau einmal

- Vertrag: D31/D32, beide Hub-Einstiege und Guard.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Echte Hub- und Guardlistener, kontrollierte Auth-Antworten,
  Assistant an/aus. Zugang zunächst gesperrt.
- Aktion: Karussell und Quickbar verwenden. PIN, simulierten Passkey, Abbruch,
  fehlenden Guard, schnellen Zielwechsel, Rückkehr und Logout während eines Reads
  auslösen. Direkten Panelaufruf prüfen. Auf schmalem Bildschirm mit Passkey
  ohne PIN die automatische Abfrage abbrechen, PIN einrichten und nacheinander
  Abbruch, falsche ID sowie passenden Passkey prüfen. PIN speichern und
  anschließend gesondert entsperren. Im Web zusätzlich die Ersteinrichtung
  mit Google mit alter Sitzung, fremdem Konto und neuer Sitzung desselben
  Kontos prüfen. In einem zweiten Lauf vor Speicherung eine PIN hinterlegen.
- Erwartung: Kein Datenabruf oder sichtbarer Inhalt vor Freigabe. Danach nur das
  letzte gültige Ziel einmal. Bei Sperre DOM und Zustand leer. Arztansicht und
  Charts behalten ihren Zugang. Ohne PIN erscheint kein Feld für eine
  bisherige PIN. Nur der gültige Nachweis führt zur neuen PIN. Speichern
  allein öffnet keine geschützten Inhalte. Nur die neue Sitzung desselben
  Kontos erlaubt die Google-Variante. Eine parallel gesetzte PIN bleibt erhalten.
- Invalidiert durch: Hubfolge, Guard, Token, Panelzustand, Auth-Reset oder
  Resume.
- Cleanup: Eigenes isoliertes Browserprofil und Fixtures verwerfen.

### HCR-050 - Vier Felder reichen für beide Alltagsfälle

- Vertrag: Eingabe, Historie, Authtransport und Wiederanlauf.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Produktformular mit echtem lokalen Transport und isolierter DB,
  mehrere Seiten, kontrollierte Fehler, Jahreswechsel.
- Aktion: Rückwirkend speichern, zweites Ereignis offen anlegen, Doppelklick und
  Timeout, nach Neuladen abschließen, verschieben, Relevanz ändern, Abbruch und
  gezielte Löschung prüfen.
- Erwartung: Echte Geste bis Transport und Rücklesen, genau ein Datensatz je
  Absicht, korrekte Reihenfolge, eindeutige Wirkung von 3/4 auf künftige
  Berichte. Vor Änderung und Löschung Hinweis zum gespeicherten Stand.
  Kein Reportzugriff, Push, zusätzlicher Dialog zur Statuspflege oder
  Ereignistext in Diagnoseprotokollen.
- Invalidiert durch: Feldmapping, Sessiontransport, Rücklesen, Retry, Historie
  oder Logs.
- Cleanup: Testprofil und eigene Datenbankzeilen entfernen, Ausgang prüfen.

### HCR-051 - Das Icon führt ohne Nebenschritte zum Formular

- Vertrag: D31 und A2 auf Desktop.
- Ebene: browser
- Ausführung: manual
- Wirkung: disposable, isolierte Desktop-PWA mit Testdaten
- Voraussetzung: Frische und aktualisierte PWA mit bestehendem Hub und neuem
  Asset.
- Aktion: Motiv im Karussell neben Terminen und Arztansicht vergleichen, per
  Tastatur und Quickbar öffnen, schließen und zum Ausgangsfokus zurückkehren.
- Erwartung: Eigenständig erkennbar, stimmige Größe und Kontrast, gleicher Name,
  keine verdeckte Aktion. Ein Panel mit Eingabe und Historie, keine zweite
  Navigation.
- Invalidiert durch: Motiv, CSS, Worker, Beschriftung, Reihenfolge oder
  Fokusführung.
- Cleanup: Eigene Testinstanz und heruntergeladene Testdateien entfernen.

### HCR-052 - Offenes Ereignis am Handy nachtragen und abschließen

- Vertrag: A2, Entsperrung und Vier-Felder-Bedienung.
- Ebene: device
- Ausführung: owner-observation
- Wirkung: disposable, freigegebene isolierte Android-PWA mit Testdaten
- Voraussetzung: G-GERÄT, Stephan am ausgewiesenen Android-Stand, isoliertes
  Profil, lokale Testdaten und nachweislich kein Produktivtransport.
- Aktion: Aus dem Karussell entsperren, mit Bildschirmtastatur rückwirkend
  erfassen, ein weiteres Ereignis offen speichern, schließen, erneut öffnen und
  das Ende nachtragen.
- Erwartung: Beide Wege mit vier Angaben möglich. Keine abgeschnittene Aktion,
  verständliche Relevanz, Zugriffsschutz wie beim Arztbereich. Tatsächlich
  genutzte Entsperrmethode und Urteil getrennt festhalten.
- Invalidiert durch: Gerät, Unlockmethode, Tastatur, Layout, Speicherpfad oder
  Update.
- Cleanup: Eigenes Testprofil entfernen, persönlichen Zustand bewahren.

## Arztbericht und Integration

[Reports](../modules/Reports%20Module%20Overview.md) und
[Doctor View](../modules/Doctor%20View%20Module%20Overview.md) beschreiben
den Produktvertrag. D41–43, G-INHALT und A3 gehören zu
[EEB-EX-04](../archive/EEB-EX-04%20%28DONE%29.md).
Der Exportzweig ist V3. Die optional beschriebene Variante V4 bleibt außerhalb des Auftrags.

### HCR-053 - Nur überlappende ausgewählte Eigenangaben erscheinen

- Vertrag: D41/D42 und Ereignisleser aus W2.
- Ebene: local-runtime
- Ausführung: automated
- Wirkung: disposable, lokale Fixtures
- Voraussetzung: Isolierter Originalhandler mit kontrollierten paginierten
  Quellen. Stufen 1–5, gleiche Starttage, Jahreswechsel, ein Tag, offene und
  beidseitig überlappende Intervalle.
- Aktion: Bereiche von 1 und 400 Tagen erzeugen, 401 und Zukunft ablehnen.
  Randtage sowie Einträge davor und danach prüfen. Leere und Titel mit
  Markupzeichen durchspielen.
- Erwartung: Exakte geordnete Auswahl 4/5 mit Originaldaten, Klartext und
  Herkunft, keine versteckten 1–3. Zutreffende Leere, intakter Aktivitätsblock
  und kein Write bei ungültigem Zeitraum.
- Invalidiert durch: Zeitsemantik, Quellfilter, Validator, Textformat oder
  Seitenvertrag.
- Cleanup: Eigene Fixturezustände verwerfen.

### HCR-054 - Ein Fehler vor dem Ersatz schützt den gültigen Bericht

- Vertrag: D41/D43, ergänzend zur produktiven HCR-015.
- Ebene: local-runtime
- Ausführung: automated
- Wirkung: disposable, isolierter Teststack mit Testowner
- Voraussetzung: Echter lokaler Handler, isolierte DB mit Testowner und
  vorhandener Singleton-Variante sowie leerem Fall.
- Aktion: Ereignisabruf auf Folgeseite, Rechte, Payload und Build gezielt
  scheitern lassen. Danach Erstanlage, Ersatz und konkurrierende Erzeugung mit
  Änderung durchspielen.
- Erwartung: Kein Ersatz bei Fehler vor dem Write. Höchstens ein Bericht. ID und
  ursprüngliche Anlage bleiben bei Ersatz stabil, Anker und Erstellungsstand
  stimmen. Keine fremden Daten oder Teilmischung.
- Invalidiert durch: Handler, Schema, RLS, RPC, Lifecycle, Vergleichsbasis oder
  Transaktionsgrenze.
- Cleanup: Nur eigene Testdaten zurückrollen und Ausgangsstand prüfen.

### HCR-055 - Geänderte Quellen und unbekannter Stand bleiben unterscheidbar

- Vertrag: S2 Aktualität, HCR-037 und W1/W2.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Gültiger Bericht mit unterschiedlichen Zeitstempeln,
  mehrere Altkandidaten mit gleichem Periodenende, Altbericht ohne
  `generated_at` trotz `ts` und `created_at`, zwei
  Testkontexte, Daten außerhalb des sichtbaren Ausschnitts.
- Aktion: Altkandidaten durch die echte Normalisierung schicken und Auswahl
  prüfen. Bei einem einzelnen unlesbaren Bericht Abbruch und bewussten
  Ersatz über die gelesene Identität, einen konkurrierenden Wechsel sowie
  fehlende und mehrdeutige Identität prüfen. Vom zweiten Kontext BP im 180-Tage-Fenster, Medikation, Ereignisende
  und Relevanz 3↔4 ändern, verschieben und löschen. Unbeteiligten Wert als
  Kontrolle ändern. Von gleicher Ausgangslage aus getrennt auch 1 auf 2
  ändern. Neu öffnen, Prüffehler und Refreshfehler simulieren.
- Erwartung: Betroffene Änderungen erkennbar, kein falsches Versprechen bei
  Altstand oder Fehler. Bisherige Altberichtsauswahl stabil. Nur belegte
  Erstellungszeit, sonst unbekannt.
  Keine Änderung der Anzeige durch unbeteiligte Daten
  oder eine reine Änderung von 1 auf 2. Keine stillen Writes. Erst die
  bestätigte Neuerstellung aktualisiert den Bericht. Ungültigen Text nie
  anzeigen. Nur mit eindeutigem Vergleichsschlüssel ersetzen. Ein neuerer
  Stand bleibt geschützt. Ein Refreshfehler erzeugt
  keine Wiederholung.
- Invalidiert durch: Vergleichsquellen, Zeitfenster, Auth, Statusanzeige, Refresh
  oder Persistenz.
- Cleanup: Eigenes isoliertes Browserprofil und Fixtures verwerfen.

### HCR-056 - Der Download hält den vereinbarten Versionsvertrag

- Vertrag: D42, G-INHALT und EX-01.
- Ebene: browser
- Ausführung: automated
- Wirkung: disposable, isolierte PWA mit synthetischen Daten
- Voraussetzung: Geprüfter V3-Verbraucher und der vereinbarte Exportzweig, valide
  und unvollständige Quellen.
- Aktion: Über sichtbaren Export mit eigenem Zeitraum Datei erzeugen und strikt
  einlesen. Falls V4 vereinbart beide Versionen und fehlerhafte Ereignisquelle
  prüfen.
- Erwartung: V3 unverändert, ohne Ereignisse und ohne Abhängigkeit von deren
  Read. V4 nur bei Wahl, vollständig und nur im freigegebenen Umfang. Keine Teil-
  oder falsch etikettierte Datei.
- Invalidiert durch: Schema, Zeitraum, Loader, Exportentscheidung oder
  Downloadhandler.
- Cleanup: Eigenes isoliertes Browserprofil und Fixtures verwerfen.

### HCR-057 - Die drei Produkteinstiege funktionieren zusammen

- Vertrag: EV-INT-04, W1–W3, gemeinsamer Bedienweg am Desktop.
- Ebene: browser
- Ausführung: manual
- Wirkung: disposable, isolierte Desktop-PWA mit Testdaten
- Voraussetzung: Integrierte Webfassung mit lokalem Handler und isolierter DB,
  überprüfte EV-POST-01–03, leere und belegte Berichtsvariante.
- Aktion: Im isolierten Testprofil eine Morgenmessung korrigieren,
  eine Laborkorrektur mit eindeutigem Testwert im Berichtszeitraum prüfen,
  Ereignis offen mit 4 erfassen, Panel schließen und Bericht
  erzeugen. Vom gleichen Teststand aus einmal auf 3 ändern und getrennt
  davon das Ereignis löschen. Jeweils die PWA neu laden, alten Bericht
  prüfen und bewusst ersetzen. Verlauf und Export prüfen.
- Erwartung: Unveränderter Abend, aktueller Laborwert in bestätigter
  Einheit, richtige Zeitfenster und Eigenangabe trotz geschlossener Panels.
  Vor Ersatz bleibt der alte Text erkennbar datiert, danach entfällt der
  Eintrag in beiden Fällen auch aus den Berichtsmetadaten.
  Keine neue App oder unbeabsichtigte Änderung. A3 getrennt belegen.
- Invalidiert durch: Gemeinsamer Stand, Datenweg, Ladefolge, Bereichswechsel oder
  Anzeige.
- Cleanup: Eigene DB-Fixtures zurücknehmen, nur eigene Testinstanz und
  heruntergeladene Testdateien entfernen.

### HCR-058 - Der Arztbericht ist auf Android im Alltag lesbar

- Vertrag: A3 und übergreifende Wirkung W1–W3.
- Ebene: device
- Ausführung: owner-observation
- Wirkung: disposable, freigegebene isolierte Android-PWA mit Testdaten
- Voraussetzung: G-GERÄT, Stephan am ausgewiesenen Android-Stand, isoliertes
  Profil, lokale Testdaten und nachweislich kein Produktivtransport.
- Aktion: Nach Entsperrung lange Eigenangabe und Zeitbezug prüfen. Vom geänderten
  Ereignis zum Bericht zurückkehren, Hinweis und bestätigte Neuerstellung prüfen.
  Einzelwerte danach öffnen.
- Erwartung: Text, Herkunft, Datum und Stand klar lesbar. Keine verdeckten
  Aktionen, kein Zwang zur Datumsauswahl bei Einzelwerten. Stephans Urteil zur
  Übersicht und Aussagekraft festhalten.
- Invalidiert durch: Layout, Webstand, Gerät, Guard, Inhalt oder
  Integrationspfad.
- Cleanup: Eigenes Testprofil entfernen, persönlichen Zustand bewahren.

**NEXUS · FROZEN.** HCR-059 und HCR-060 bleiben reserviert.
Die Fallbeschreibungen liegen im [lokalen Archiv](../reference/development/MIDAS%20MCP%20und%20DOT.md).

## Repositorybereinigung: aktuelle und historische Isolation

Aktuelle lokale Isolation wird mit R8/R13 `--current` geprüft. Die bisherigen
R12-/v24-/v31-Releaseorakel bleiben historische Nachweise. In
`local-test-pwa.contract.test.js` sind drei solche Snapshots unverändert;
die weiterhin gültigen Testlane-/Runbookfälle laufen gezielt, und
`tools/activity-current-isolation.contract.test.mjs` erhält ihre gültigen
Worker-/Recovery-/Cache-/Assetschutzfragen am akzeptierten Repostand.
Unveränderte Produktbytes, Baseline und Negativfälle sind getrennt nachgewiesen;
historisch invalidierte Snapshots werden nicht als aktuelles PASS ausgegeben.

[e02-history]: ../../../codex-tools/docs/archive/NOMOS%20Introduction%20Evidence%20%28DONE%29.md#e02-historische-originale
[programme]: ../archive/MIDAS%20Supabase%20API%20Key%20and%20Edge%20Authentication%20Modernization%20Evidence%20%28CLOSED%29.md
