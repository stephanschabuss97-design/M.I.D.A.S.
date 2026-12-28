# MIDAS Changelog

Dieses Dokument erfasst bemerkenswerte Änderungen an Nutzung, Betrieb und
Sicherheitsverträgen von MIDAS. Es ist keine Commitliste, Testsuite oder
Ausführungsevidence.

MIDAS besitzt derzeit keine autoritative Gesamtversionsnummer. Bis zum ersten
bewussten Release-Cut gilt `Unreleased` zusammen mit dem exakten Git-Commit.
Die frühere Versions- und Unreleased-Historie bleibt im
[Legacy-Changelog][ref-1]
erhalten.

## Unreleased

### Maintenance

- ZEIT-EX-03 verlegt Trendpilot Weekly zu Supabase Cron. Der Wochenlauf
  findet freitags um 02:00 Uhr Wiener Zeit statt und erfasst einen
  reduzierten Betriebsbefund. Der bisherige GitHub-Zeittrigger und
  Dispatch sind stillgelegt.

- ZEIT-EX-02 stellt Protein Targets Weekly auf Supabase Cron am Freitag
  um 02:00 Uhr Wiener Zeit um. Der neue Zeitjob erfasst reduzierte
  Ergebnisse. Der bisherige GitHub-Zeittrigger und Dispatch sind stillgelegt.

- ZEIT-EX-01 verlegt den Zeitgeber für Medikations- und Blutdruckerinnerungen
  von GitHub Actions nach Supabase. Der neue Job prüft die Wiener Termine,
  hält nur reduzierte Laufbefunde fest und sperrt Folgeticks bei unklarem
  Ausgang. Die bisherigen GitHub-Dispatchs sind stillgelegt.

- NOMOS-EX-02: Gemeinsame QA-Kriterien direkt und prospektiv an
  `NOMOS-QA / 2026-10-15 / E01` gebunden. Lokale Test-IDs, Suiteowner,
  ausdrückliche Pflichtfelder je Test sowie medizinische und Ownergrenzen
  bleiben erhalten. Historische D28-/D32-/D33-Köpfe mit vollständigen
  Originalen im Adoptionsnachweis erhalten; Boot-Smoke-Varianten und
  Remote-read-only-Wirkung von Zugriffsautorität getrennt. Keine Runtimeänderung.

- ATLAS-EX-04: AGENTS bindet ATLAS und BLUEPRINT direkt. Lokale Backend-,
  Android-, QA-, Operator- und Recoveryanforderungen sind in ihren bestehenden
  Fachquellen erreichbar; das frühere Environment-Overlay bleibt bytegleich
  als LEGACY archiviert. Betriebsleserouten und Recovery-Baselinebezug auf den
  dokumentierten D32/D33-Stand synchronisiert. Medizinische/Ownergates und
  offene native-/Legacy-Restarbeit bleiben erhalten; keine Runtimeänderung.

- Repositorybereinigung MC-EX-01: historische Tooling-/ARGUS-Unterlagen und
  Releasewerkzeuge archiviert, leere Altverzeichnisse entfernt und den
  Activity-Masterplan eindeutig benannt. Weiterhin benötigte Activity- und
  Supabase-Unterlagen sowie das Programmierhandbuch thematisch unter
  `docs/reference/` eingeordnet; der `docs/`-Root bleibt auf Einstiegspunkte
  und den nächsten aktiven Arbeitsblock beschränkt. Katalog-/Isolationstooling
  und
  direkte Contract-Tests auf den akzeptierten Repostand gebunden; Produkt,
  Backend, SQL, Secrets und Native-/Legacy-Restumfang unverändert.

### Security

- Intake-Diagnostik E1/E2/E3: Fünf erfolgreiche Wasser-/Kombiereignisse geben
  wertfreie Marker aus. Ausgewählte Read-/Medikations-/Reset-/Savefehler und
  vorgelagerte Select-/RPC-Logs verwenden feste technische Klassen und
  verständliches Fehlerfeedback; Backendfreitext und IDs an C07/C09 entfallen.
  Touchlog, Loggerhistory und Konsole erhalten diese begrenzten Ausgaben;
  Erfassung, Payloads, ursprüngliche Errors und Guards bleiben erhalten.
  13 Ack-/Reorder-/Follow-up-Ausgaben enthalten keine unnötigen Medikations-
  IDs, konkreten Bestände, Ereignistage oder freien source-Werte. Feste
  Aktions-/Status-/Guardmarker bleiben; Confirm/Cancel, Lock/Cooldown und
  fachlicher Mailto-/Bestandsvertrag erhalten. 29 Kandidaten plus vier
  E2-Ziele lokal geprüft; 13 bewusst erhaltene Dispositionen unverändert.
  Keine globale Privacyzusage oder produktive Veröffentlichung.

- D33: Backend/Web-Supabase-Modernisierung nach Owner-Retest auf Live Server,
  PC und Android abgeschlossen. Roadmaps/Evidence archiviert; der Gesamtplan
  ist als Teilabschluss beendet. Native Store-/Widgetmigration und Legacy-
  Abschaltung bleiben ausdrücklich zurückgestellt. Die obsolete MIDAS-Kopie
  des KASRKIN-Future-Thought-Dokuments auf Ownerauftrag entfernt.

- D32: Acht Supabase Functions mit verifiziertem festen Owner und strikten
  User-/Named-Keyguards veröffentlicht. Incident verwendet verify_jwt=false
  und einen ausschließlich benannten Schedulerkey; der GitHubcaller prüft
  sein festes Projektziel vor Keytransport. Public-/Secretmaps bleiben
  automatisch injiziert. Lokaler Operatorstore für 13 konkrete Felder samt
  secretsfreier Vorlage dokumentiert. Keine Signingrotation, Legacyabschaltung,
  AIaktivierung oder Android-/Geräteänderung; klinische Acceptance bleibt offen.

- F22 lokal behoben: Eine durch Authereignis oder Refresh veraltete Anfrage
  fordert bei gültiger aktueller Session keine Google-Anmeldung mehr. Alte
  Antworten bleiben gesperrt; unklare Sessionprüfungen autorisieren nichts,
  echte Sessionverluste zeigen Login. Notizwrites werden nicht wiederholt;
  unklare Antworten verlangen eine Prüfung des Speicherstands. Kohärentes
  PWA-Paket v34, echte lokale Medication-/SDK-/Logoutregression; Owner-Retest
  Login/Doctor/Report/BP bestätigt; Web-v34 auf GitHub Pages veröffentlicht und
  gehostet geprüft (D28),
  produktive Backend-/Incident-/Store-/Android-/Legacy-Acceptance offen.
  [Nachweise][ref-2].

- Supabase-Modernisierung lokal vorbereitet und verifiziert: ein gemeinsamer
  Public-Key-/aktueller Sessionvertrag für Web, REST, Hub und Voice; strikte
  feste Owner-/Named-scheduler-Guards im Backend. Konfigspeicherung bleibt bei
  Fehlern auth-sicher, SW-Offlineupdates erzeugen keine unbehandelten
  Hintergrundrejections. Erfolgreiche Netzantworten bleiben bei Cachefehlern
  nutzbar, Navigationscachewrites sind lifecyclegebunden. Web-v34 ist
  veröffentlicht;
  Backendguards bleiben undeployt. Store-/Caller-/Key-Acceptance bleibt hinter
  konkreten G3-/übrigen G4-Freigaben. APK, aktive Signingrotation und Legacy-
  Abschaltung bleiben offen.
  [Vertrag und lokale Nachweise][ref-3].

- Activity-V2-Tabellen sind RLS-geschützt und clientseitig read-only; Writes
  laufen ausschließlich über den gehärteten authentifizierten
  `SECURITY DEFINER`-Commit. `anon`, `service_role` und `PUBLIC` erhalten kein
  RPC-Execute, und direkte Tabellen-DML ist entzogen.
- Activity-V2-Korrektur und -Löschung laufen ausschließlich über eng
  ownergebundene, gehärtete RPCs mit Revision/Content-CAS. Der interne
  Canonicalization-Helper liegt im nicht exponierten Schema `midas_private`;
  direkte Tabellen-DML sowie `anon`-/`PUBLIC`-Zugriff bleiben entzogen.
- Der gemeinsame Activity-Consumer ist `SECURITY INVOKER`, besitzt keinen
  Ownerparameter und erlaubt Execute nur für nicht anonyme
  `authenticated`-Aufrufe. SQL 25 verändert keine Activity- oder Reportdaten.

- Report-Requests lehnen interne Service-Role-Aufrufe ab, geben bei internen
  Fehlern keine Datenbankdetails aus und begrenzen Zeitraum sowie Pagination.

### Added

- Im lokalen Webstand v37 öffnet das goldene Pflaster im Hub und in der
  Quickbar den geschützten Bereich „Ereignisse“. Erkrankungen und
  Verletzungen lassen sich rückwirkend eintragen, offen lassen, später
  abschließen, korrigieren oder einzeln löschen. Der Verlauf zeigt, welche
  Einträge du mit Relevanz 4 oder 5 für passende Arztberichte vorgemerkt hast.
  Änderungen werden erst im nächsten bewusst erstellten Bericht sichtbar.
  Voraussetzung für den Betrieb ist [SQL32](sql/HOW_TO.md#medizinische-ereignisse-im-lokalen-webstand-v37).

- R15 ergänzt den geprüften Vorlagenimport neben Export: Eine vollständig
  gültige JSON-Datei startet direkt die normale Trainingssession. Ein letzter
  Plan bleibt getrennt von Recovery lokal wiederverwendbar; Ist-Leistungsfelder
  bleiben leer, normaler Writer und C4-Protein-Default bleiben maßgeblich.
  Schema und Beispiel sind als Erzeugungsvertrag bereitgestellt, ausschließlich
  auf Basis des bestehenden Coachingexports. Web-/PWA-SW v32 ist auf main
  publiziert und von GitHub Pages gebaut. R15 ist nach erfolgreichem
  Live-Server-Test und Owner-Abnahme mit dokumentierten Nachweisgrenzen DONE.
  [Vertrag und Nachweise][ref-4].

- C4 erlaubt, ein vollständig gespeichertes Training bewusst nur vom Proteinziel
  auszunehmen. Bestehende und neue Sessions zählen standardmäßig; der Wert
  bleibt über Recovery, Commit, History-Korrektur und Coaching-Export erhalten.
  Nur Protein zählt isolierte Wiener Aktivtage; andere Consumer behalten alle
  Ist-Daten. Save/Correction/Delete aktualisieren Protein mit sichtbarem
  Fehler-/Retry-Pfad ohne zweiten Training-Write. SQL27, Protein-Edge v32 und
  Pages/SW v31 sind produktiv. Owner-Score und Pages-Zugang bestätigt;
  fehlende Test-Vorabnachweise dokumentiert, Android ausdrücklich erlassen.
  [Abschlussnachweise][ref-5].

- R14 aktiviert Activity V2 als einzigen produktiven Training-Capture mit
  IndexedDB-Recovery, retry-idempotentem Session-Commit, History, Detail,
  Correction/Delete und Coaching-Export. Der Activity-V1-Writer ist aus dem
  Productload entfernt; historische V1-Daten und die unveränderten R13-
  Consumer bleiben lesbar. Root-SW v24 und die geprüfte datenverlustfreie
  V1-Inverse v25 sichern den Web-/PWA-Cutover. Der produktive Smoke-Write,
  Reader und bestätigte R9-Delete sind PASS; Android bleibt owner-deferred und
  wird nicht als PASS ausgewiesen.

- C3 führt `Training` als eigene Hub-Produktflaeche unmittelbar nach Vitals
  ein, trennt Profile und Activity auf dedizierte Assets und ergänzt das
  Dashboard um ein zugängliches Protein-Ziel mit read-only Kontextdialog.
  Vitals enthält nur BP, Body und Lab; Activity V1 bleibt der einzige Writer,
  Activity V2 bis R14 verborgen und die PWA-Cacheversion ist v13.

- R13 aktiviert die gemeinsamen Activity-V1-/V2-Read-Consumer produktiv in
  Doctor View, Range-Arztbericht, Health Export V3, Protein Target und
  Trendpilot. Getrennte Scheduler-Secrets, SQL26 und serverseitige Legacy-
  Uservalidierung sichern die Reader; Activity V1 bleibt bis R14 der einzige
  Capturewriter und Activity V2 bleibt produktiv 0/0/0.

- Produktive, additive Activity-V2-Datenbasis mit versioniertem 78er-Katalog,
  atomarem retry-idempotentem Session-Commit und ownergebundenem
  Last-Performance-Lookup; Activity V1 und die sichtbare UI bleiben
  unverändert.
- Additive Activity-V2-History-/Lifecycle-Grundlage mit begrenzter
  Keyset-Historie, gespeicherten Snapshotdetails, revisions- und
  fingerprintgeschützter atomarer Korrektur sowie wiederholsicherem Hard
  Delete. Die neuen RPCs sind produktiv installiert, aber bis zu den
  zuständigen R13-/R14-Gates ohne sichtbaren Consumer.
- Versionierter Activity-V2-Coaching-Export für abgeschlossene Ist-Sessions:
  ein ownergebundener read-only Snapshot-RPC liefert vollständige,
  deterministisch sortierte Session-, Item- und Satzdaten mit historischer
  Katalogsemantik, exakten Einheiten, Counts und All-or-Error-Caps. Die
  Function ist produktiv installiert; Download-UI, Doctor View, Health Export
  und Activity-V2-Cutover bleiben bis zu ihren Folgeroadmaps unverändert.
- Gemeinsamer Activity-V1-/V2-Read-Unterbau für Doctor View, Range-
  Arztbericht und Health Export V3: ein ownergebundener Snapshot-RPC ist
  produktiv installiert, während Doctor-/Report-/Exportconsumer bis R13
  isoliert bleiben. Arztberichte enthalten weiterhin keine Übungs-, Satz-,
  Rep-, Gewichts-, Volumen- oder Empfehlungsebene; Health Export V2 und der
  getrennte R10-Coaching-Export bleiben unverändert.

- Kanonischer QA-Einstieg mit fachlichen Suites, operativen Runbooks und
  eigenem Release-Readiness-Vertrag.
- Minimaler manueller Recovery-Vertrag mit verschlüsseltem Supabase-Dump,
  Android-Keystore, redigiertem Konfigurationsinventar und halbjährlicher
  Pflege auf der zweiten internen SSD.
- Versionierter, atomarer Health Export V2 für ChatGPT, Codex und künftige
  read-only MCP-Consumer.

### Changed

- **Arztbericht im lokalen Webstand v38.** Der Bericht zeigt Zeitraum,
  tatsächliche Erstellung und Ergebnis des letzten Datenvergleichs getrennt.
  Du siehst Laborwerte mit Datum, Blutdruckfenster mit Messabdeckung,
  den datierten Medikationsplan und deine eigenen Erkrankungen und
  Verletzungen mit persönlicher Relevanz 4 oder 5. Der bisherige Bericht
  bleibt bis zum erfolgreichen bestätigten Ersatz lesbar. Health Export V3
  bleibt unverändert. [Betrieb und Rückweg](sql/HOW_TO.md#arztbericht-im-lokalen-webstand-v38).

- **Arztansicht · Einzelwerte (W1, lokal)** – Ältere Werte lassen sich
  ohne Datumswahl durchblättern und direkt an der Karte korrigieren oder
  einzeln löschen. Morgenwert, Abendwert und Tagesnotiz bleiben getrennt.
  Laborwerte behalten ihre Einheiten. Bei Training öffnet sich die
  gewählte V2-Sitzung, bei V1 ist nur die gezielte Löschung möglich.
  Nach der Rückkehr bleibt die Leseposition erhalten. Verlauf und
  JSON-Export haben eine eigene Zeitraumwahl. Ein gespeicherter
  Arztbericht berücksichtigt Korrekturen erst bei der Neuerstellung.

- Roadmap-/Evidence-/Review-/Handoff-Regeln sind im gemeinsamen BLUEPRINT-Kern
  harmonisiert und modellneutral; AGENTS bindet direkt diesen Kern und die
  bestehenden Produkt-/Modulverträge. Medizinische R3- und Ownergrenzen bleiben
  erhalten. Die lokalen Toolbefehle/Secretstores bleiben im Environment-Overlay.
  Keine Produkt- oder Runtimeänderung.

- Die [Roadmap-Prozessverträge](../codex-tools/apps/blueprint/README.md)
  verwenden den
  gemeinsamen BLUEPRINT-Kern mit fachlichen Rolling-Wave-Lieferpaketen,
  konkreter S1–S6-Execution und kompaktem Quick Change. Lokale medizinische,
  Daten-, Security-, Evidence- und Ownergates sowie eingefrorene alte Aufträge
  bleiben erhalten. AGENTS verweist direkt auf BLUEPRINT; die lokalen
  Prozessdateien sind als (LEGACY) archiviert. Keine Produkt- oder
  Runtimeänderung.
- Activity V2 zeigt auf dem Handy kompaktere Übungskarten mit direkt sichtbarer
  letzter Ausführung und bietet die bestehende Übungssuche nach dem Scrollen
  auch am unteren Bildschirmrand an.
- Der Coaching-Export lässt Zeitraumwahl und Rückkehr innerhalb der geöffneten
  Trainingsansicht zu.
- Der lokale Codex Usage Guard verwendet nach abgeschlossenem W0-W6-Rollout
  `guard-vnext/1` als aktives, rein entscheidendes Governance-Orakel. Der
  Legacy-kompatible Validatorpfad bleibt als getesteter Rollback erhalten;
  automatische Tool-, Produkt-, Commit- und Deployaktionen bleiben verboten.
- Der produktive Activity-V2-Commit-RPC akzeptiert nach dem kontrollierten
  SQL-22-Update jede vorhandene unveränderliche Katalogversion statt nur der
  höchsten. Idempotenz, RLS/ACL-Hardening, Activity V1 und die weiterhin
  verborgene Activity-V2-Produktgrenze bleiben unverändert.
- Aktuelle QA-Verträge, historische QA-Nachweise und Release-Historie sind
  getrennte, gezielt lesbare Dokumentationsflächen.
- Der Roadmap-Readiness-Review empfiehlt sichere S4-Ausführungsblöcke, ohne
  Substep-Abnahmen oder Owner-Gates zusammenzulegen.
- Die Doctor View öffnet report-first mit genau einem aktuellen Arztbericht;
  Einzelwerte und Verlauf bleiben sekundäre, explizit geladene Werkzeuge.
- Arztberichte verwenden einen expliziten Zeitraum bis maximal 400 inklusive
  Tage und ersetzen den bestehenden Bericht atomar in-place.

### Fixed

- Wer auf diesem Gerät noch keine MIDAS-PIN hat und den Passkey nicht
  mehr nutzen kann, kann im Browser über „PIN mit Google einrichten“
  dasselbe Konto erneut anmelden und die erste PIN festlegen.

- Die Sperre der Arztansicht zeigt beim Einrichten einer PIN einen eigenen
  Bestätigungsschritt. Ohne hinterlegte PIN entfällt das bisherige leere
  PIN-Feld. Die neue PIN lässt sich auch auf schmalen Bildschirmen eingeben.

- Beim Activity-V2-Sessionabschluss begrenzen wir einen hängenden Auth-Refresh
  und senden einen Retry nach erfolgreichem Refresh mit dem neuen Access Token.
  Auth-Ereignisse blockieren die Erneuerung nicht mehr. Lokale Harness-Prüfungen
  bestanden; Stephan konnte anschließend eine echte Gym-Session auf Android
  problemlos abschließen.

### Removed

- Monatsberichte, Report-Inbox, Report-Archiv und der zugehörige
  GitHub-Scheduler samt exklusiver Konfiguration.

## Pflegevertrag

Erlaubte Kategorien sind `Added`, `Changed`, `Fixed`, `Removed` und
`Security`. Nicht benötigte Kategorien werden weggelassen.

Bei einem bewussten MIDAS-Release werden die betroffenen
`Unreleased`-Einträge unter `## [X.Y.Z] - YYYY-MM-DD` verschoben. Version,
Datum, Scope, QA-Nachweise, Owner-Go und Git-Tag müssen zuvor die
[Release-Readiness](docs/qa/release-readiness.md) erfüllen. Historische
Versionsangaben werden nicht rückwirkend umgedeutet.

[ref-1]: docs/archive/history/MIDAS%20Legacy%20Changelog%20v0.1-v1.8%20and%20Unreleased.md
[ref-2]: docs/archive/MIDAS%20Supabase%20API%20Key%20and%20Edge%20Authentication%20Modernization%20Evidence%20%28CLOSED%29.md
[ref-3]: docs/archive/MIDAS%20Supabase%20API%20Key%20and%20Edge%20Authentication%20Modernization%20Evidence%20%28CLOSED%29.md
[ref-4]: docs/archive/MIDAS%20Activity%20V2%20R15%20Prepared%20Session%20Template%20Import%20V1%20Evidence%20%28DONE%29.md
[ref-5]: docs/archive/MIDAS%20Activity%20V2%20C4%20Activity%20Truth%20and%20Protein%20Relevance%20Evidence%20%28DONE%29.md
