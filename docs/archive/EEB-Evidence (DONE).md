# EEB · Gemeinsame Evidence

DONE · 28.12.2026 · lokale Arbeitskopie · [Gesamtvertrag](EEB-RW-01%20%28DONE%29.md)
und [Entscheidungen und Gates](EEB-EX-04%20%28DONE%29.md#startkarte). Pflege durch den Hauptagenten.
Maßgeblich für den Abschluss ist [EV-POST-04](#ev-post-04).
W1 bis W3 mit persönlicher Desktop-Abnahme. Kein Android- oder Produktionsnachweis.

Vorlieferung [EV-POST-01](#ev-post-01). W1 [EV-POST-02](#ev-post-02). W2 [EV-POST-03](#ev-post-03).

## EV-B-01

S1 · 27.12.2026 · main 1b5107b12a1f9ff92a138f99c5e9dd6e240440ba.
Git-Status und Diff vor Beginn nur fremdes AGENTS und fünf unversionierte
Pläne. Preimages der Pläne in %TEMP%/midas-eeb01-1227, Produkt aus HEAD.
C0-Hashes alle identisch inklusive PRISM-Vertrag. C1/C2 gezielt am Original
ergänzt, FOCUSED_COMPLETE / SUFFICIENT für lokale Consumer und SQL-Verträge.
Kein Schema- oder Runtimebeweis aus dem Read. HCR-038–041 frei.
K1/K2 wiederverwendet, Node 26.12.0, K3 Chromium 156.0.8078.4 über
prozesslokalen NODE_PATH gestartet. K4/K6 NOT_REQUIRED. K5 CLI/Auth UNKNOWN.

- Hub → Guard → Arztpanel → Bericht, Shortcut klickt doctorChartBtn.
  main setzt alte Startfelder und öffnet Chart, Guard setzt Chart/Export
  direkt fort, Charts liest zusätzlich DOM. ui-tabs steuert Unlock ohne
  eigenen Zeitraum. Doctor verwendet Felder für Details, Berichtsvorschlag,
  Export und Trendpilot nach Aktion. Reports besitzt Wiener Validation,
  system-comments Subtype-Read mit eigenem Offset. HCR-007/016 in Teilen
  überholt, HCR-031 historisch. R13 V3 und SQL26 sind aktiv im Source.
- Views SQL01/04/11 haben day und UUID. BP je Kontext, Notiz eigener
  health_events-Typ. Labor hat doctor_comment. Bisher ein ungesicherter
  REST-Ausschnitt je Domäne, zusammengeführte Notiz ohne Quellidentität.
  sbSelect überschreibt day (F01). Direkter weiterer Consumer Körper-Tagesread.
  Lokale entries ohne gesicherte Remote-Zuordnung bleiben Teilprojektion.
- SQL13/16/23/26 erlauben belegte Tagesgrenzen über v_events_activity
  und health_activity_sessions unter Userrechten. SQL26 prüft Wiener Tag,
  höchstens 400 Tage, 1000 V2-Sessions, 50 Items. Nur das Snapshot-RPC
  liefert Inhalte. SQL14 bietet window_from und UUID, bisher beidseitig
  enthaltenes Fenster ohne sicheren Folgelauf. Kein neues SQL nötig.
- F11 · P1 Prüfbasis. Beide --current vor Änderung CURRENT_PROTECTED_DIFF.
  Diff c2e147ef bis HEAD enthält bereits die Umstellung dreier Workflows
  auf Scheduler und Intake-Diagnostik. Alte v24-Tests nicht umdeuten.
  Aktuelle Sollbindung und Gegenproben in S4.2, keine Betriebsänderung.
- F12 · P0 Schutz. Hub-Close räumt Doctor bisher nicht synchron, Guard
  und Reset sind getrennt. Stale-Antworten und alte Aktionen in HCR-040
  gezielt angreifen. Sämtliche Befunde hier beim Hauptagenten EX-01.

## EV-L-01/Period

27.12.2026 · S4.1 · Wegwerfskript run.cjs period, node --check.
390×844, vorab v34 auf localhost mit Quickbar, PIN und geöffneten Einzelwerten.
Vier gestapelte Tabs, PP nur horizontal erreichbar. Alle Domänen geladen.
Nach Entkopplung ohne Bericht 91 Tage, Chart auf BP, 401 Tage abgewiesen,
Abbruch, 400 Tage tatsächlicher V3-Dateidownload mit mehreren REST-Seiten,
beide day-Parameter in der Anfrage. Berichtsvorschlag unabhängig.
S4.2 invalidiert Ladegraph und UI, finaler Retest in S5.

## EV-L-01

S4.2 und S5 · 27.12.2026 · lokaler Webstand v35 gemäß EV-CR-01.
Erwartung und Invalidation in der [HCR-Suite](../qa/health-capture-reports.md#hcr-038---verlauf-und-export-sind-von-den-einzelwerten-unabhängig).
PowerShell, Node und Chromium wie EV-B-01, Europe/Vienna am 27.12.2026.
Getrennte flüchtige Profile mit eigener IndexedDB und PIN. Lokaler Server
auf 127.0.0.1 mit Dateiliste aus versionierten Webassets. Externe Requests
abgefangen, externe Namensauflösung gesperrt. Synthetisches SDK, REST- und
RPC-Antworten, aktive App, UI-Listener, Auth-Guard und Root-Worker.
Keine reale Anmeldung, RLS-Ausführung, Backendpersistenz oder Gerätewirkung.
Die Befehle mit run.cjs beziehen sich auf die lokale Wegwerfprüfung aus
S4R, Arbeitsverzeichnis Repo, Skript im temporären Verzeichnis. PASS
bedeutet jeweils Exit 0 und die unten angegebenen Beobachtungen.

### HCR-038 · PASS

- `node run.cjs period cancel`, `node run.cjs report shortcut wide`,
  `node run.cjs bounds`. Abbruch am PIN vor Chart, erneuter Einstieg
  über Quickbar und PIN. Leerer Bericht → 28.09.–27.12.2026, 91 Tage.
  Zukunft, 401 Tage, Escape und Abbruch ohne Export. 400 Tage mit 32 BP,
  14 Körperwerten, einem Labor und zwei Trainings. Ein Tag mit 2/1/1/2.
  V3-Dateien lokal gelesen, ohne User-ID im geprüften Eintagesfall, gelöscht.
  Fehler in Labor oder vor Ende geschlossen → kein Download.
- F01 korrigiert. Wiederholte Filter bleiben im REST-Request. 17.–25.12.
  ergibt exakt 18 BP, neun Körperwerte, kein Labor/Training trotz Daten
  beiderseits. Je Seite GTE und LTE für BP, Körper, Labor und Notiz.
  Intake behält seinen einzelnen Tagesfilter. Berichtsgeste erzeugt genau
  einen isolierten Aufruf mit getrennten Headern. Rücklesen und Darstellung
  als Text, keine Markup-Ausführung. Verlauf und Export erhalten je neun
  Tage, neuer Bericht schlägt den 25.12. vor. Verlauf hält den Zeitraum
  über den Metrikwechsel. HCR-037 im betroffenen UI-Pfad.
- HCR-006 anteilig. Maus und Enter am Datenpunkt, Trendpilot-Band,
  erneutes Öffnen, Wechsel auf Körper und sichtbare BIA-Balken über
  den vorhandenen Schalter. Kein vollständiger manueller Charttest.

### HCR-039 · PASS

- `node run.cjs historytest` und `node run.cjs historytest wide`.
  390 bzw. 1220 × 844. Quickbar → PIN → Arztansicht → Einzelwerte.
  Keine Detailabfrage vor Öffnung. Danach nur BP/Notizen und Hinweise.
  Scrollen im echten .hub-panel-scroll und Enter für weitere Einträge.
  Künstliches REST-Maximum drei Zeilen, geschnittener Tag, erste zwölf
  Tageskarten vollständig. Exakter ID-Multimengenvergleich bis Listenende
  mit 34 BP in zwei Kontexten, zwei Tagesnotizen einschließlich reinem
  Notiztag nach 803 Tagen, 15 Körper-, zwei Labor- und vier Trainingswerten
  über 1.300 Tage. Notiz-Markup als Text. Keine alte Tageslöschung oder
  V1-Löschaktion. Tab-Rückkehr in beiden Läufen bei 1680 bzw. 1273 px.
- V1 und V2 getrennt trotz gleicher ID. Nur Datumsproben auf beiden Quellen,
  Inhalte aus dem gemeinsamen Snapshot. Lücke über 900 Tage überbrückt.
  Erzwungenes Mengenlimit verkleinert 60 Tage bis auf einen Tag.
  `bounds` erzwingt zusätzlich den unauflösbaren Fehler. Keine fiktive
  Leere oder Teilsumme, erneuter Versuch nach aufgehobenem Fehler erfolgreich.
  Kein Nachweis für das Auslesen eines tatsächlich über SQL26 liegenden
  Tages. Grenze 1000 V2-Sessions je Fenster bzw. 50 Items je Session.
  Bei realem Befund vor Abnahme lösen. Kein Umgehen des RPC.

### HCR-040 · PASS

- `node run.cjs edge`, `node run.cjs edge wide`, `node run.cjs timeout wide`.
  Doppelscroll löst nur eine Fortsetzung aus. Fehler am gleichen Cursor
  wiederholbar, 15 Körperwerte, Position 1576 bzw. 1162 px jeweils erhalten.
  Wiederholte Serverzeile → Fehler. Verzögerte erste und zweite Seite beim
  Wechsel verworfen. Echter 20-s-Timeout, Retry, alte Antwort und Abmeldung
  mit offener Anfrage ohne doppelte oder wiederkehrende Karten. Schließen,
  Sperren, erneuter PIN und Wechsel der Testidentität verifiziert.
  Offline lokale Notiz sichtbar und als Teilbestand markiert, fremde ID
  ausgeschlossen. Training und Trendpilot haben keinen lokalen Ersatz.
  Ältere ungebundene Einträge sind nur im ursprünglichen Nutzerkontext
  dieser Laufzeit zugelassen. Kein Nachweis dauerhafter Eigentümerzuordnung.
- `node run.cjs refresh` bündelt drei gleichzeitige Aufrufe in einen
  Doctor-Aufruf. Bei geschlossenem Voice-Gate blieb Resume erwartungsgemäß
  aus. Bei in der Fixture simulierter Bereitschaft genau ein Folgeaufruf
  nach visibilitychange. CORE-003/004, HCR-007/016 für den betroffenen Weg.
  Keine Passkey-, reale Hintergrund- oder persönliche Prüfung.

### HCR-041 · PASS

- Beide historytest-Läufe. Acht IDs mit gleichen Starttagen und eigenen
  Seiten, über Monatsgrenze 29.11.–03.12. vollständig angezeigt. Erzwungener
  Fehler beim Bestätigen, Rücklesen ohne Erfolgsmeldung, erneuter Klick
  erfolgreich. Löschen zuerst abgebrochen, danach bestätigt. Sieben
  erwartete IDs und Bestätigung nach neuem Öffnen und Weiterladen.
  Mutationen ausschließlich an der lokalen Hinweisfixture. PT-016 anteilig
  für Doctor-Block und Chart, keine Aussage zum Capture-Popup.

### CORE-014 und Schutzprüfungen · PASS

- `node run.cjs upgrade` lädt den Vorgänger aus before/, aktiviert über
  den echten Updateknopf und Navigation die v35-PWA. Nur neue Caches,
  geladene Supabase-URLs im Shellcache, Doctor-Asset offline lesbar, nach
  erneutem PIN BP sichtbar. Frischer v35-Start mit aktivem Worker in den
  übrigen Läufen. `node --unhandled-rejections=strict worker.cjs` im
  Node-VM-Kontext am echten Worker. Netzantwort bleibt bei open-, lookup-
  und put-Fehler erhalten. Offline-Treffer, abgelehnter Miss, verzögertes
  Navigations-put mit waitUntil und behandeltem Fehler geprüft.
- `node --check` je 21 JS/MJS-Dateien und `git diff --check`.
  `node --test` gemeinsam mit tools/activity-current-isolation.contract.test.mjs,
  app/modules/vitals-stack/activity/v2/{isolation,activity-consumer-final}.contract.test.js
  und app/modules/doctor-stack/doctor/{activity-consumer-view,health-export-v3}.contract.test.js.
  31/31 grün einschließlich beider --current-Läufe und negativer Mutationen.
  Historische v24-Produktprüfung nicht als aktueller Lauf gewertet.
- F11 gelöst durch feste Basis aus EV-B-01 und 17 explizite LF-SHA256-Werte.
  Die aktuellen Guards erkennen vorhandene Scheduler, prüfen den hinterlegten
  Origin gegen den Basiscommit und die ausgehende Authform. Geänderter
  Origin wird zurückgewiesen. Keine Änderung an Schedulern oder Konfiguration.
  T-ACT-R13-03 hat eine aktuelle Gegenprobe auf lazy Reads, V3 und fehlende
  Tageslöschung. Bei T-ACT-R11-07/08 zunächst 28/30, danach bestehende
  View vollständig wiederverwendet und bisher exakten Doctor-Sollhash
  fortgeschrieben. V3-Schema und historische Schutzfragen bleiben erhalten.

## EV-R-01

27.12.2026 · S5 · Browserbeobachtung an synthetischen Karten v35.
`node run.cjs visual` bei 320/390/768/1220 px, Messung der sichtbaren
Tab- und Kartenbreiten sowie Sichtprüfung ausgewählter Ansichten.
Gegenüber v34 bleibt der Bericht zuerst sichtbar. Die Liste braucht keine
Datumswahl. Bei 390 px vier Tabs nebeneinander und alle BP-Spalten bis PP
lesbar. Bei 320 px zwei Tabreihen, mehrzeilige Körperbeschriftungen.
Kommentare und Tagesnotiz getrennt. Training mit Quellzeilen und Listenende.
CORE-009 anteilig, CSS-Einstieg bleibt app/app.css. Kein Befund zu
unveränderten Appointments oder Bootfehlern. Kein persönliches Urteil.

- F12 behoben. Hub-Close, Lock und Auth-Reset invalidieren Leser und räumen
  die Anzeige. Später Export löst keinen Download aus. HCR-038/040.
- F13 behoben. Beschriftungen überlappten bei 320 px. Umbruch korrigiert
  und schmale Ansicht erneut geprüft. HCR-039 und visual.
- F14 behoben. Tabwechsel während einer Folgeseite konnte den Knopf
  gesperrt zurücklassen. Footer synchronisiert, Retry geprüft in HCR-040.
- F15 behoben. Alte Diagrammwerte einschließlich Tooltip und Live-Region
  beim Schließen leeren, dabei das BIA-Bedienelement erhalten. HCR-038.
- Testgrenzen. Frühe Fixture ohne Intake-Daten erzeugte einen Hinweis.
  Mit synthetischem Intake nochmals geprüft. Bei einzelnen parallelen
  Kaltstarts lag das Login-Overlay trotz synthetischer Session über der
  Quickbar, auch beim Vorgängerstart. Isolierte Wiederholungen erfolgreich,
  Ursache nicht sicher eingegrenzt. Keine Umgehung des Overlays. Bei
  Reproduktion im regulären Start Auth-Reihenfolge separat prüfen.
- Browserprofile, lokale Server und VM beendet, keine Produktivwirkung.
  Keine echte Supabase-, Geräte- oder Ownerabnahme. Änderungen an Quellen,
  Worker, Imports oder Fixtureannahmen invalidieren die jeweiligen Fälle
  gemäß EX-01. Kein EV-POST-01 vor S6.

## EV-CR-01

27.12.2026 · G-CR von Stephan für den unten bezeichneten Umfang.
K5 CLI 0.9.9, kanonischer Windows-Shim, Authstatus bestätigt, keine Installation.
I · 27.12.2026 · CLI · Exit 0, complete/review_completed, 24/24. Verbrauch 1/0/0/1, Rest 0/1/1/2.
Entscheidung in [EX-01](EEB-EX-01%20%28DONE%29.md#s5--review-und-entscheidung).

Sollmenge 24 Dateien auf dem Commit aus EV-B-01. Die 17 Webdateien sind
die Schlüssel von web in [activity-current-sources.mjs](../../tools/activity-current-sources.mjs).
Dazu dieser neue Helfer selbst und folgende sechs versionierte Prüfdateien.

- tools/activity-current-isolation.contract.test.mjs
- tools/activity-v2-r8-isolation.mjs
- tools/activity-v2-r13-read-consumer-isolation.mjs
- app/modules/vitals-stack/activity/v2/isolation.contract.test.js
- app/modules/vitals-stack/activity/v2/activity-consumer-final.contract.test.js
- app/modules/doctor-stack/doctor/health-export-v3.contract.test.js

SHA256 über lexikografisch sortierte relative Pfade mit /, je Pfad NUL,
UTF-8-Inhalt mit LF und NUL, ohne Trennzeile zwischen Dateien.
`7e1bc34da743270eb2f159fa5419a9f9d94ba2fedad2ce4244f168ce7812277f`.
Originalindex unverändert, vorgemerkter Diff leer. Fremdes AGENTS,
Pläne, Evidence, lokale Hilfsdaten, Logs und sonstige Diffs ausgeschlossen.
Unveränderter öffentlicher Projekt-Origin im vorhandenen Hub-Quelltext,
kein neuer Endpunkt im Diff. Vor Übertragung Identität, erlaubten Kontext
und Dateisichtbarkeit nach ATLAS erneut prüfen. Kein Versand bei
Scopeabweichung oder sensiblen Inhalten. Beide Zwecke abgeschlossen, siehe [Verifikation](#ev-cr-01--v).

## Parkstand

Historischer Zwischenstand, durch F16/F17 und EV-POST-01 abgelöst.
27.12.2026 · S5 auf Ownerwunsch wegen 5-h-Budget pausiert, kein neues Gate.
G-CR gilt im Umfang oben. CodeRabbit 0.9.9 via Windows-Shim und WSL,
`coderabbit review --agent --uncommitted` in isolierter lokaler Sparse-Kopie
ohne Remote. Exit 0, complete/review_completed. reviewedFiles exakt 24/24.
Keine finding-Events. Sieben unverified_finding-Events nativ bewertet.
Run-ID UNKNOWN. Eigener Intent-to-add nur in der Kopie für den Prüfhelfer
zurückgenommen, Flags, staged Diff und Dateibytes abgeglichen. Originalindex
unberührt. V und technisches R ungenutzt. Rest I/V/R/C 0/1/1/2.

- U1 BP benötigt Sys und Dia laut vitals/bp.js und SQL13. Kein unterstützter
  reiner Pulsdatensatz. U3 Sessionverlust wird in Chart und Export behandelt.
  U4/U5 maximal eine Notiz pro Tag laut uq_events_note_per_day in SQL01.
  Die ISO-Subtraktion sortiert keine ISO-Texte, hat bei dieser Kardinalität
  keine Wirkung. U6 Consumer prüfen current vor DOM-Übernahme.
  U7 Quickbar und vitalsChartBtn führen beide über Hub zur Zeitraumwahl.
- U2 → F16 bestätigt. Resume ließ bei offenem Tab 119 statt 128 stehen.
  Lokaler Fix in doctor/index.js plus Sollhash in tools/activity-current-sources.mjs.
  Vorherige Seiten werden vor Austausch zusammen gelesen. Aktuelle SHA256
  nach obigem Verfahren über 24 Dateien
  `662e76e511cd8541e264e6ec0378746e5c9b2ea7c12b16dcc35fd9100ccab7ff`.
- Nach Fix `node run.cjs changed` zeigt 128 und erhält Tiefe und Scrollposition.
  Retry-Assertion danach noch ROT, 128 statt 123. Prüfen, ob showFooter
  bei busy und altem done zu früh „Ende der Liste“ meldet. Auf abgeschlossenen
  Request und tatsächlichen Wert warten, echten Fehler bei Bedarf korrigieren.
  refresh, historytest und edge wide grün. Die aktuelle T-ACT-R13-03-Probe
  sucht noch api.loadDoctorDays(options), jetzt readPages mit ausgewähltem
  Reader. Test gezielt auf gleichwertige Bindung aktualisieren. Betroffene
  HCR-039–041 und Guard-Checks prüfen, keine komplette Wiederholung.
  Vor V Delta-Review, Digest, Sichtbarkeit und Scope erneut sichern.
- Arbeitsverzeichnis Repo. Temporärer Ordner %TEMP%/midas-eeb01-1227.
  NODE_PATH pro Prozess auf %APPDATA%/npm/node_modules. Aufruf etwa
  `node "$env:TEMP/midas-eeb01-1227/run.cjs" changed`. cr enthält die
  isolierte I-Kopie, vor V auf exakt dieselben 24 aktuellen Pfade bringen.
  Ohne I-Wiederholung. Lokale Sicherung unter
  %LOCALAPPDATA%/MIDAS-EEB/EX01-20261227 mit preimages, Prüfskripten,
  I-index.js, I-activity-current-sources.mjs und park/ für den Arbeitsstand.
  Keine Übertragung von Sicherung, Logs oder Plänen. Rückweg nur eigene
  Deltas nach Identitätsabgleich. S6 noch nicht begonnen.

## EV-L-01/F16

27.12.2026 · Wiederaufnahme laut Stephan. 27 Parkdateien bytegleich zur
Sicherung, HEAD, C0 und Digest bestätigt. Bei angehaltener Retry-Antwort
stand vor dem Fix „Ende der Liste“ neben 128, erst danach kam korrekt 123.
Während der Aktualisierung hat der Ladestatus jetzt Vorrang. Die Liste
bleibt bis zum vollständigen Austausch stehen. Nach einem Fehler ist der
bisherige Stand gekennzeichnet. Die T-ACT-R13-03-Probe bindet die aktuelle
Quellenauswahl, den Cursor und die Prüfung auf eine noch gültige Anfrage.

- PASS HCR-039/040, `node run.cjs changed` und `changed wide` mit künstlich
  blockierter Antwort. 119 → 128, Fehler, Retry mit Ladestatus bei 128,
  danach 123 und alle 18 Karten. Position 2621 bzw. 2076 px beibehalten.
- PASS HCR-039/040/041, `node run.cjs changedTabs`. Neue Hinweisfassung
  sichtbar, Training erst bei Tabwahl aktualisiert, alle vier Einträge
  erhalten. Nach Schließen keine Rückkehr der verspäteten Hinweise.
- PASS Node --check der drei geänderten Dateien und git diff --check.
  10/10 mit node --test und Filter
  `current|isolated source mutation|T-ACT-R14-04|T-ACT-R11-08 registers|R13 guard|R14 final guard`
  auf den vier Prüfdateien aus EV-L-01 ohne unveränderte View-Suite.
  Keine Änderung am Importgraph, Worker, Export, RPC, Report oder Zeitraum.
- Nativer Delta-Review nach Retest. Nur Doctor, Prüferwartung und Sollhash
  gegenüber I geändert. Session, Sichtbarkeit und Request-Identität vor
  Veröffentlichung geprüft. Keine neue Schreibaktion. F16 lokal geschlossen.

### EV-CR-01 · V

27.12.2026 · G-CR im Chat erneut bestätigt. Begründeter Fix F16 nach U2.
K5-Beleg aus I mit identischem Shim übernommen. Identischer Sollscope und
Aufruf in isolierter Kopie ohne Remote. 24/24 Pfade in Git und WSL sowie
Arbeitsbytes vor dem Lauf geprüft. Fingerabdruck nach EV-CR-01
`2fe3a4462fe05c8ac64fae13d0e9dcfbd6d159c593923e6d9ac7e6a1613f9639`.
CodeRabbit 0.9.9, Exit 0, complete/review_completed, Run-ID UNKNOWN.
Istmenge exakt 24/24, keine zusätzlichen Pfade. Nur den eigenen
Intent-to-add entfernt, Indexflags, leerer staged Diff und Bytes der
Kopie geprüft. Verbrauch I/V/R/C 1/1/0/2, Rest 0/0/1/1. Beide Zwecke
abgeschlossen. Kein offener technischer Fehler, kein weiterer Aufruf.

- Ein finding, minor, Doctor index.js, Zeile 843 im V-Stand. F17 bestätigt.
  Die Offline-Liste übersprang die Aktualisierung trotz lokal geänderter
  Daten. Der lokale Leser nimmt jetzt am selben Austausch teil. Nach Fehler
  bleibt der letzte Stand als offline gekennzeichnet. Die Wiederholung liest
  erneut lokal, auch wenn die Liste zuvor vollständig war.
- Drei unbestätigte Hinweise geprüft. Die fehlende V1-Löschaktion ist
  die verbindliche Sperre aus D1/D2 und EX-01. Der Adapter ruft
  validateSnapshot auf, der eine absteigende Folge in der Quelle verwirft
  und aufsteigend nach Tag, Zeit, Quelle und ID ordnet bzw. prüft.
  Der letzte Tag ist damit der neueste. Der BP-Hinweis wiederholt U1.
  Die unterstützten Schreibpfade in vitals/bp.js verlangen Sys und Dia
  auch vor addEntry. Keine Aussage über beschädigte Altbestände.

### EV-L-01/F17

27.12.2026 · HCR-040 · `node run.cjs offlineRefresh` vor Fix rot.
Nach Fix Exit 0. Lokalen IndexedDB-Eintrag bei geöffneter Offline-Liste
geändert, Anzeige erneuert. Simulierten Lesefehler mit sichtbarem altem
Stand und erneutem Abruf geprüft. Änderung genau einmal, keine Anfrage
an den simulierten Server bis zum Wiederverbinden. Online neu geladen,
lokale Zeile ersetzt. Nativer Delta-Review nach V auf Status, Offline-
Fortsetzung, Leser und Schreibschutz. Nur Doctor index.js und Prüfsumme
abweichend von V. Beide node --check und git diff --check grün.
Sieben betroffene Node-Tests grün mit Filter
`current|isolated source mutation|T-ACT-R14-04 keeps|T-ACT-R11-08 registers`
auf current-isolation, activity-consumer-final und health-export-v3
aus EV-L-01. Kein weiterer externer Lauf. S5 abgeschlossen.

## EV-POST-01

27.12.2026 · S6 · W1a · geprüfter lokaler Webstand v35 auf main
1b5107b12a1f9ff92a138f99c5e9dd6e240440ba. Fingerabdruck der 24 Pfade
nach EV-CR-01 einschließlich des nach V lokal geprüften Offline-Fixes
`6d31e32a2b659501f1e886f634481c9212e77c7856a52c87cd0daf6f6d587a88`.
Die Einzelprüfsummen für 17 Runtime-Dateien stehen in
[activity-current-sources.mjs](../../tools/activity-current-sources.mjs).
Kein Commit, Rollout oder Eingriff in Gesundheitsdaten. Externe Wirkung
auf I und V im freigegebenen CodeRabbit-Umfang begrenzt.

| Bereich | Vertrag für den Wiedereinstieg |
| --- | --- |
| Einstieg | Quickbar oder Vitals → Hub → Guard → Arztansicht. Aktueller Bericht zuerst. Einzelwerte sekundär in doctorDailyWrap, eigene Position je Tab im hub-panel-scroll. |
| Blutdruck und Notiz | health_events, absteigend day und UUID. Typ bp und ID je Kontext M/A (Morgen/Abend), Typ note mit eigener ID auch ohne Messung. Zusammengefügte Kommentare sind keine Schlüssel. |
| Körper und Labor | v_events_body und v_events_lab mit day und ID. Typ body bzw. lab_event, Laborkommentar bleibt lesbar. Keine neue Interpretation von eGFR oder Pflichtfeldern. F04 bleibt in EX-02. |
| Seitenende | Bis zwölf vollständige Tage. Nach Abfragegrenze innerhalb des Tages mit UUID fortsetzen. Bei nächstem Tag unter dem letzten vollständigen Tag weiter. Leerantwort bestätigt Erschöpfung. Fehlender Fortschritt ist ein Fehler. |
| Training | Absteigende Suche nach dem nächsten belegten Wiener Tag in v_events_activity und health_activity_sessions. SQL26 allein liefert Einheiten, Schlüssel source und id. Disjunkte Fenster bis 60 Tage, Verkleinerung bei Limit. Abschluss erst ohne älteren Tag in beiden Quellen. |
| Hinweise | trendpilot_events_range, drei vollständige Gruppen nach window_from und UUID. Bestehende Aktionen auf trendpilot_events nur nach Hinweis-ID mit Rücklesen. |
| Änderungen und Zugriff | Refresh liest die bisher besuchten Seiten je aktivem Tab neu, inaktive Tabs erst bei Wahl. Lokale Teilsicht gesondert markieren und neu lesen. Keine sichere Remote-ID aus einer lokalen Projektion ableiten. Bei Sperre, Schließen und Identitätswechsel Antworten verwerfen. |
| Perioden | Doctor öffnet die Auswahl für Verlauf oder Export. Gültige Berichtsperiode oder heute minus 90 bis heute in Wien. 1–400 Tage inklusive. Chart hält ein eigenes Intervall, JSON nur vollständig als V3. Neuer Bericht hat eigene Felder ab Berichtsende oder gleichem Rückfall. |
| Writer | Kein neuer Writer. Berichtsformular und Trendpilot behalten ihre expliziten Aktionen. Kein Löschen ganzer Messtage und keine V1-Löschung in W1a. EX-02 prüft gezielte Korrekturen und Löschungen einschließlich Labor und bestehender V2-Historie getrennt. |

Gültig sind EV-B-01, EV-L-01/HCR-038–041, CORE-014, EV-R-01 und
EV-CR-01 mit den gezielten Aktualisierungen [F16](#ev-l-01f16) und
[F17](#ev-l-01f17). Die ursprünglichen 31 Tests und die 10 bzw. 7
betroffenen Nachprüfungen überschneiden sich. Kein neuer Gesamtmatrixtest.
Bei geänderten Lesern, Schlüsseln, Zeitraumgebern, Session- oder
Workerpfaden den betroffenen Vertrag vor Übernahme neu belegen.
Reale RLS, Hardware und persönliche Wirkung bleiben ungeprüft. Ein
nicht auflösbares reales Tageslimit blockiert die Abnahme. Den sporadischen
Login-Overlay-Befund bei Reproduktion gemäß EV-R-01 untersuchen.
W1 bleibt bis EX-02 und A1 unveröffentlicht.

S6 · 27.12.2026 · EX-01 DONE. Archiv und Rücklinks geprüft, Änderungen
in EX-02 auf Vorlieferungsverweis und Startbedingung beschränkt.
EX-03/04 und fremdes AGENTS bytegleich, Originalindex unverändert.
Die automatische Freigabeprüfung blockierte das rekursive Entfernen der
temporären Reviewkopie. Sie bleibt lokal unter %TEMP%/midas-eeb01-1227/cr,
ohne Remote oder vorgemerkte Änderungen, mit den 24 geprüften Arbeitsdateien
des V-Stands. Maßgeblich ist der obige Arbeitsstand nach F17.

## EV-B-02

27.12.2026 · [EX-02](EEB-EX-02%20%28DONE%29.md) S1–S4R · lokale Arbeitskopie.
HEAD und 24/24 inklusive LF-Digest exakt EV-POST-01, verifyWeb für 17/17,
F16/F17 im aktiven loadPage und localPage. Relevante C0 inklusive AGENTS,
Kern, Formen, NOMOS und ATLAS bytegleich. 34 geänderte und sieben neue
Pfade vor Start geschützt, staged leer. C1–3 und Nachfolgerverträge
FOCUSED_COMPLETE / SUFFICIENT für den lokalen Schnitt. HCR-042–047 frei.
Keine Feststellung über Produktivschema oder tatsächliche persönliche Werte.

- F04/D22. git log -p -G labEgfr bzw. eGFR an index.html zeigt auch früher
  ml/min/1,73 m². Einziger aktiver Laborwriter lab.js → format.js →
  notes.js, keine Umrechnung, lab_comment → comment → SQL11 doctor_comment
  → V3. SQL13 prüft die Schlüssel eGFR 0–200 und Kreatinin 0,1–20 mg/dl,
  lässt faktisch JSON-null durch. Editor verlangt beide Werte. Optional
  HbA1c 3–99 %, LDL 0–600 mg/dl, Kalium 2–7 mmol/l wie im Bestand,
  CKD aus der bestehenden Auswahl und Kommentar bis 2000. Das sind
  Eingabegrenzen, keine klinische Bewertung. Keine Ableitung der Stufe.
  [NIDDK](https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/factors-affecting-egfr-accuracy/clinical-measurements)
  stützt die Unterscheidung der Einheiten, keine Aussage über Einzelbefunde.
  Doctor und midas-monthly-report/index.ts:1062 kürzen auf ml/min.
  Karte in W1 korrigieren, Berichtseinheit bei EX-04 D41 prüfen.
- F21. Keine allgemeine Version. SQL01 day aus ts in Wien, SELECT/UPDATE/
  DELETE unter auth.uid und SQL16 authenticated. Keine generische PATCH-
  oder UTC-Löschung. RPC über fetchWithAuth ohne Retry einschließlich 401.
  SQL13 ist enger als BP-Capture (70 statt 60, Puls 35–200 statt 25–240).
  Reihenfolge und Kommentar über 130 bzw. 90 bewahren. SQL04 leitet kg ab,
  SQL13 erlaubt Gewicht oder Umfang. Notiz eigener Typ mit text.
- F22. syncWebhook verknüpft nur eine ID, Offline- und Chartpfad lesen
  getAllEntries. Nur betroffenen Anteil nachweislich ersetzen oder sperren.
  incidents merkt positive Flags. Abend aus Bestand. Profil loadLatestLabSnapshot,
  Protein liest jüngste Body- und Laborzeile nach ts, Profilfallback, Lock
  und Cooldown im Handler belassen. Trendpilot gruppiert eGFR und Kreatinin
  nach Wochen. Keine rückwirkenden Aufrufe. Export und Verlauf lesen frisch.
- F23. main kapselt ProductController. Recovery-Slot mit Generation,
  session-history prüft Admission, session-correction Revision und Fingerprint
  wie SQL23. openDetail kann direkt nach ID lesen. Hub-Close leert Doctor.
  Auswahl nur über source/id, separater Rücksprunganker ohne medizinische Werte.
- K1/2 gemäß C0, K3 Chromium 156.0.8078.4 gestartet. K4 AVAILABLE_VERIFIED
  für engere BS-010-Variante. Docker Desktop zuvor aus, gestartet. Eigene
  interne Docker-Netzgruppe eeb02-1227, nur eeb02-pg (17.10, tmpfs)
  und eeb02-rest (PostgREST 14.14), lokale Images ohne Pull, keine
  veröffentlichten Ports. SQL01/04/11/13 und SQL16 Zeilen 33–62,
  synthetische auth.uid/jwt und Rollen. Hostzugriff bewusst unerreichbar,
  HTTP über docker exec und nc innerhalb des Netzes, authentifizierter
  Leerread 200. Kein Supabase-Gesamtstart, keine produktiven Secrets,
  keine Fremdvolumes. K5 EV-CR-01 nur Werkzeugbeleg. K6 offen.

## EV-CR-02

27.12.2026 · S5 · G-CR von Stephan im Chat für die unten genannten
37 Pfade einschließlich isoliertem Basiscommit. Stand vor erstem Lauf.
I/V/R/C 0/0/0/0, Rest 1/1/1/3. K5 aus EV-CR-01 nur historischer
Werkzeugbeleg. Lokaler Starter coderabbit.cmd aufgelöst.
Vorbereitung nach [lokaler Prüfung](#ev-l-02-fortsetzung) und nativem
Full Review. Gegenstand ausschließlich 37 Implementierungs- und Testpfade.
Pfade relativ zur Projektwurzel, geschweifte Klammern jeweils einzeln auflösen.

| Ordner | Dateien |
| --- | --- |
| Projektwurzel | index.html, service-worker.js |
| app | app.css, styles/doctor.css |
| app/modules/doctor-stack/doctor | index.js, activity-consumer-view.js, corrections.js (neu) |
| app/modules | {hub,incidents,profile,vitals-stack/protein}/index.js |
| app/modules/vitals-stack/vitals | {body,bp,lab}.js |
| app/modules/vitals-stack/activity/v2 | {activity-product-controller,data-access,session-history,session-history-shell}.js |
| ebendort | {activity-consumer-final,activity-product-controller,data-access,isolation,session-history-final}.contract.test.js |
| app/supabase | index.js, api/{notes,push,vitals}.js |
| assets/js | boot-auth.js, data-local.js, main.js |
| sql | 31_Single_Event.sql, 31_Single_Event_Rollback.sql, tests/31_Single_Event.sql (alle neu) |
| tools | activity-current-isolation.contract.test.mjs, activity-current-sources.mjs, activity-v2-r13-read-consumer-isolation.mjs, activity-v2-r8-isolation.mjs |

Wie EV-CR-01 mit LF und NUL je Pfad und Inhalt. **Vorher** sind genau
33 Quelldateien aus dem gesicherten v35-Arbeitsstand enthalten,
`5e8f123b30b86574e6d7d6c3ecac95e1447d611078c3419b93b40a5e854cbdc9`.
**Nachher** 37 Dateien v36,
`ba0e64d2b943cd1cd1357ca0da7a02b0582a94376f73dd4963b8e65f7a673195`.
Lokaler Prüfordner wie Parkstand, scope36/{before,after} ohne Git,
scope36.json mit einzelnen Bytehashes. `node "$w/scope.cjs" check`
prüft beide Mengen, Arbeitskopie, unveränderte übrige before-Dateien
außer den drei aktiven Dokumenten und JS-Syntax. Bei späterer Änderung
bewusst neu abgleichen, diese Originale behalten. park.json bezeichnet
weiterhin ausschließlich den früheren Parkstand.

Kein Review im Hauptcheckout. Ausschließlich nach konkreter Freigabe
eine neue isolierte Wegwerfkopie ohne Remote mit genau diesen 33
Vorher-Dateien in einem einzigen technischen Basiscommit anlegen. Nur dort die 37
Nachher-Dateien verwenden und vier neue mit einzelnem Intent-to-add
sichtbar machen. Vor Versand exakte Pfade, Bytes, Geheimnisfreiheit,
Index, Flags und tatsächlichen Diff prüfen. Kein AGENTS, keine reinen
EX-01-Änderungen, Dokumente, Testhilfen, Screenshots oder weiteren Dateien.
Unveränderter Kontext innerhalb der 37 Dateien kann sichtbar sein.
Bei Drift kein Versand. Nach Lauf vollständiges CLI-Ende, Istmenge,
Findings, Disposition und Rücknahme der temporären Indexeinträge nach
ATLAS prüfen. Arbeitskopie und Originalindex schützen.

**EV-PRE-02-01 und EV-W-02-01 · 27.12.2026.** G-CR laut EX-02.
Kanonischer Windows-Shim nach Ubuntu/root, CLI 1.20261221.1,
Auth bestätigt. Versionsabweichung zu EX-01, aktuelle Hilfe bestätigt
beide Flags. Keine Installation oder Konfigurationsänderung am Produkt.
Technischer Basiscommit d10d901746d41c087c8ce5401110671f56ad5141
in cr36 ohne Remote. Vorher und nachher wie oben einschließlich
Byteabgleich. Gemischte Zeilenenden wie in der jeweiligen Arbeitskopie.
Unveränderter öffentlicher Projekt-Origin im erlaubten Kontext.
Vier neue Pfade einzeln vorgemerkt. Git Windows und WSL je 37/37,
kein staged Diff. I über `coderabbit review --agent --uncommitted`
begonnen. I/V/R/C 1/0/0/1, Rest 0/1/1/2. Ohne gesichertes Ende keinen
zweiten Aufruf beginnen. Lokaler Nachweis im Prüfordner reviewI.ndjson
und zugehörige Statusdateien. Bei Unterbrechung zuerst Ende und Scope
prüfen, dann cr36.cjs undo nach Prüfung des Helfers aus der Projektwurzel.

**I abgeschlossen.** Exit 0, complete/review_completed, Run-ID UNKNOWN,
reviewedFiles exakt 37/37. Vier eigene Vormerkungen gezielt entfernt.
Vorherige Einträge, Flags, leerer staged Diff und alle Arbeitsbytes
bestätigt. Ein finding minor, zehn unverified_finding getrennt disponiert.

- F28 bestätigt, profile/index.js. Bei einer Korrektur überspringt der
  Sync zum Schutz offener Eingaben fillForm. Das Medikationsfeld blieb
  im Ladezustand. Es wird nun bei Erfolg, Fehler und verworfenem Abruf
  separat aktualisiert. Der zweite Check nach DB-Init verhindert zwei
  gleichzeitig gestartete Syncs.
- F29 aus U1/U3. Eine überholte Antwort konnte einen neueren Laborstand
  ersetzen oder einen zwischenzeitlich erfassten Abendwert übergehen.
  Nur der jüngste Abruf gilt, BP berücksichtigt währenddessen gespeicherte
  Kontexte. F30 aus U2. Bei bereits gesetzter Sperre darf ein offener
  Dialog den Login nicht verdecken. Beim sichtbaren Login die offene
  Arztansicht unabhängig vom bisherigen Authstatus räumen.
- F31 aus U7. Beim Reconnect konnte eine schon gewählte lokale Kopie
  nach späterer Sperre versendet werden. Vor jedem Versand nach Auth
  direkten IndexedDB-Eintrag gegen Sperre, Remote-ID und Eventinhalt
  prüfen. Bei Abweichung auslassen, unabhängig gebliebene Notiz senden.
  Bereits versandte Requests sind dadurch nicht rückholbar.
- U4 widerlegt. Der Rückweg liest unabhängig von changed, das Flag
  steuert den Hinweis. U5/U6 durch http.js und HCR-044/046 widerlegt.
  maxAttempts begrenzt Wiederholungen nach dem ersten Versuch.
  U8 greift nicht, der klassische Scriptpfad nutzt window.reconcileEntry.
  U9 durch SQL01 uq_events_bp_per_day_ctx und chk_ctx_for_bp eingegrenzt.
  Zwei gültige Morgenquellen am selben Tag und Owner sind ausgeschlossen.
  Eine mehrdeutige Alt- oder Mischkopie bleibt im betroffenen Anteil
  bewusst verborgen. U10 durch den unveränderten negativen R8-Test im
  bereits grünen Lauf widerlegt.

**EV-L-02/F28–31 · 27.12.2026.** Nativer Deltareview und ein lokaler
Chromium-Lauf checkfix.cjs fix mit abgefangenem HTTP, echter IndexedDB
und ohne DB-Container. PASS für Profil bei Erfolg und Fehler einschließlich
aria-busy und erhaltenem Namensentwurf, verspätetes Labor nach Löschung,
Sperre zwischen Auswahl und Versand bei einer unabhängigen zweiten Notiz,
BP-Abendspeicherung während Abruf mit Gegenprobe nach 20 Uhr, Sperre vor
Login bei offenem Korrekturdialog. Direkte Teile HCR-043–045. Syntax der
sechs geänderten Dateien und R8/R13 --current grün. Unveränderte
SQL-, Trainings-, Worker- und Exportnachweise weiter gültig.

**EV-PRE-02-02 · V.** F28–31 und betroffene Retests begründen V.
Gleiche Freigabe, Basis, CLI, Authbeleg und 37 Pfade. Nur Doctor,
incidents, profile, push.js, data-local.js und die fünf betroffenen
Bindungen in activity-current-sources.mjs geändert. Git und WSL 37/37,
vier eigene Vormerkungen wie I. v36fix.json enthält die aktuellen Bytes
als SHA-256. LF-Fingerabdruck
`88886c71b7fc73910996b25600bc0a1e42be2e4771c7cc7eec44771bfbc8266e`.

**EV-W-02-02 · 27.12.2026.** V begonnen, gleicher Command wie I.
I/V/R/C 1/1/0/2, Rest 0/0/1/1. Keine weitere fachliche Runde.
Unterbrechungsschutz wie I mit reviewV.ndjson und cr36.cjs undo V.

**V abgeschlossen.** Exit 0, complete/review_completed, Run-ID UNKNOWN.
Angeboten 37/37, reviewedFiles genau die sechs seit I veränderten
Pfade aus EV-PRE-02-02, 6/6 des Fixes. Kein zweiter 37-Dateien-Beleg.
Die anderen 31 sind bytegleich zu I und durch I abgedeckt. Kein
fehlender geänderter Pfad in V. Null finding, drei unverified_finding.
Vier eigene Vormerkungen wieder entfernt. Einträge, Flags, staged Diff
und Arbeitsbytes geprüft. I und V verbraucht. Kein offener technischer
Versuch, R nicht als zusätzliche fachliche Runde verfügbar.

- V/U1 entkräftet. http.js gibt das Objekt mit Status 409 identisch
  zurück. F31-Gegenprobe ein Versand und null Fehler. V/U2 entkräftet.
  fetchWithAuth startet den Zehnsekundentimer erst nach Aufruf des
  Callbacks in Promise.race. Die lokale Frist beginnt vor dem IDB-Read.
- V/U3 bestätigt als F32. Ein neuerer, fehlgeschlagener Abruf konnte
  einen älteren verwerfen und den bisherigen Abendstatus für einen
  Hinweis freilassen. Bei unbestätigtem Bestand keine lokale
  Abendmeldung, auch nach asynchroner Prüfung des Pushwegs und vor
  der Ausgabe. Im laufenden Tageszustand kann dadurch bis zur nächsten
  erfolgreichen Bestätigung oder dem Tageswechsel eine Erinnerung
  ausbleiben. Keine automatische neue Mutation oder Änderung am Zeitjob.

**EV-L-02/F32 · 27.12.2026.** Lokaler Fix nach V nur incidents/index.js
und zugehöriger Hash. Nativer Deltareview, Syntax und verifyWeb grün.
checkfix.cjs f32, HCR-045 Teilfall im isolierten Chromium nach 20 Uhr.
Keine Meldung bei überholtem Read ohne neuere Bestätigung, auch bei
offener Aktualisierung während der Workerabfrage. Bestätigter Abend
still, bestätigtes Fehlen genau eine abgefangene Meldung. Kein weiterer
externer Review. Endstand der 37 Pfade für A1 in a1-v36.json,
Prüfsumme nach demselben Verfahren
`97b41ba9681d2bc40f48379bf90438dea80debc05d898dd6e31455aa6bff22da`.
preF32 enthält die zwei Vorher-Dateien. Original-HEAD und Index wie
EV-B-02 und Parkstand. Die automatische Freigabeprüfung blockierte das
Entfernen der Wegwerfkopie (blocked by policy). cr36 bleibt nur lokal
ohne Remote, ohne Vormerkungen, mit der technischen Basis und dem
V-Stand im Prüfordner. Kein Entwicklungs- oder Abnahmestand.

## EV-L-02/HCR-042

27.12.2026 · S4.1 · PASS lokal. SQL31 → sql/tests/31_Single_Event.sql
→ Rollback → SQL31 → Test, psql -XAtq ON_ERROR_STOP. Leerer Bestand nach
beiden Tests. Messzeit mit Mikrosekunden, Wiener Umstellung im März,
18 Nachkommastellen, JSON-null und fehlende Felder erhalten. Unbekannter
Schlüssel, ungültige Stufe, LDL außerhalb Grenze, Pflichtfeldentfernung
abgewiesen. BS-006–008 anteilig am RPC und health_events, Testrollen
inklusive anonymem Login, kein SECURITY DEFINER. Weiterbestehende direkte
Tabellenrechte laut SQL16, keine generelle Sperre anderer Clients.
Neuanlage der Funktion statt Überschreiben eines vorhandenen Objekts.

Node seed.cjs und run.cjs cas im lokalen Prüfordner aus S4R, Exit 0.
Synthetische SDK-Session, echter Headerpfad in Chromium, ausschließlich
lokal weitergeleitete HTTP-Anfragen an PostgREST. Zwei Identitäten, falsche
Quelle, Tag, Kontext, Wiener Oktobergrenze. Zwei konkurrierende Updates
an derselben Version ergeben ein Update und einen Konflikt, alte Löschung
abgewiesen, aktuelle Löschung mit anschließendem missing. Übrige Zeilen
identisch. Consumerreview gegen SQL13, fetchWithAuth und Capture. Keine
UI-Mutationsbindung in diesem Lauf. Invalidation gemäß HCR-042.
## EV-L-02 Parkstand

27.12.2026 · Budgetpause auf Wunsch von Stephan in S4.3. Kein neues
Owner-Gate. R3 bleibt offen. Nur synthetische Daten, kein Livezugriff.
Die Ergebnisse gelten je geprüftem Zwischenstand. Keine Freigabe von v36.

### Lokale Teilnachweise

- HCR-043 · Früher Durchstich vor Ausbau der übrigen Quellen. run.cjs bp,
  Chromium schmal, echte PWA mit PIN, synthetische SDK-Session, echter
  Adapter, PostgREST und PostgreSQL wie HCR-042. 20 Tage mit Morgen und
  Abend. Am 14.12. morgens 118 → 129, diastolisch 76, Puls 65, MAP 93,7
  und PP 53. Genau eine Mutation. Alle anderen DB-Zeilen identisch, Abend
  auch sichtbar unverändert. Fokus zurück, Kartenoberkante vorher und
  nachher 277,765625 px. Hinweis nach der Liste verankert, damit er die
  Position nicht verschiebt. Sichtbarkeit am Endstand nochmals prüfen.
- HCR-043/045 · run.cjs fields grün, 15 Mutationen. Einzelne Laborfelder
  samt Stufe und Kommentar, fehlende Felder und Rohpräzision im DB-Vergleich,
  Teilkörper, Altgewicht, aktuelles Gewicht und Fettanteil, Löschen, separate
  Notiz als Text, Tastatur und Fokus auf Nachbarkarte bei letzter Zeile
  (R01), Abend gelöscht. Profilzustand G3a A1 und nach Löschung ohne Stufe.
  Vier manuelle Proteinanforderungen nach relevanten aktuellen Änderungen
  oder Löschungen, keine mit historischem Gewicht, force oder altem Tag.
  Edge-Antworten im Browser simuliert. Deno separat im Repository mit
  den drei passenden Fällen grün, keine vollständige Consumerabnahme.
  `deno test --cached-only --no-lock --filter '/manual|doctor lock|cooldown/' backend/supabase/functions/midas-protein-targets/handler-integration_test.ts`
- HCR-044 · run.cjs fault nach F24 grün. Unverändert kein Write, Konflikt,
  Antwortverlust nach Commit mit Doppelklick, Timeout, Offline und Reload,
  lokaler Folgefehler, Logout vor verspäteter Antwort. Fünf abgesandte
  Mutationen, bei Unklarheit keine Erfolgsmeldung. Verknüpfte lokale Kopie
  aktualisiert, mehrdeutiger Anteil ausgeblendet, Notiz, Gewicht und Abend
  erhalten. F24 im ausstehenden Reconnect-Versand berücksichtigt. Abend
  im Test mit Sentinel, unabhängigen echten Pending-Eintrag separat prüfen.
- HCR-046 · OFFEN, letzter Lauf run.cjs train debug nach v1.cjs. SQL20–27
  und 22 V2-Sitzungen, älteste Sitzung außerhalb erster Seite erreichbar.
  Beim ersten Speichern nach Texteingabe keine replace-Anfrage beobachtet,
  Timeout auf Bestätigung. V1-Löschung mit gleicher UUID, Rücksprung und
  Recovery im Skript noch nicht erreicht. Bilder training, v2 und failed.
  Kein Nachweis eines erfolgreichen V2-Writes aus diesem Pfad.

### Nächste Schritte und Risiken

1. F25 · Hypothese zum Klickverlust in session-history-shell.js. onChange
   rendert bei Fokusverlust neu, obwohl onInput das Modell schon setzt.
   Ereignisfolge prüfen. F26 · data-access.js, callR9Rpc mit maxAttempts 2,
   tatsächlich wirksame Retry- und 401-Regeln für Mutationen verifizieren.
   Beide Dateien noch unverändert. Vor Eingriff S2/S3 und S4R nachziehen.
   Bestehenden V2-Writer beibehalten, keine automatische Wiederholung.
   Bestätigt vs. dirty bei closeHistory/closeDetail prüfen, kein Verlust
   eines offenen Entwurfs, kein gefangener Dialog. Tag und Ziel sichtbar,
   Rücksprung, Recovery, Sperre und V1 separat belegen.
2. S4.2 abschließen. Unklare Mutation mit noch altem Read oder Lesefehler,
   spät eintreffende lokale Zuordnung, Tabwechsel während Folgeabruf und
   Profilzustand prüfen. HCR-045 inkl. Trendpilot am korrigierten Stand,
   Verlauf, V3, Bericht unverändert plus sichtbarer Hinweis (R03), Abend,
   letzter gültiger Wert oder keiner und Doctor-Lock. BP schmal und breit
   am fertigen Stand. HCR-042 mit hinzugefügten SQL06-Policies abgleichen.
3. Versionsbindung v36 unvollständig. Worker-Upgrade von tatsächlichem
   before v35 prüfen. tools/activity-current-sources.mjs, R8/R13 und
   activity-current-isolation.contract.test.mjs samt direkten Consumer-
   und Controller-Verträgen auf exakte aktive Quellen abstimmen.
   Historische Bindungen erhalten. Keine pauschale Lockerung der Guards.
4. S5 gemäß EX-02 samt Pflichtfällen, nativem Full Review und Abgrenzung
   des EX-02-Deltas. I/V/R/C Rest 1/1/1/3. Kein G-CR, G-GERÄT, A1 oder
   G-LIVE. S6, W1-Changelog, Archiv und EV-POST-02 bleiben ausständig.

### Lokaler Wiederaufbau

Prüfordner %LOCALAPPDATA%/MIDAS-EEB/EX02-20261227. before enthält die
Vorlieferung vor EX-02, park den gesicherten EX-02-Unterschied inklusive
Dokumentation. park.json enthält SHA-256 der Dateien. Vor Fortsetzung mit
der Arbeitskopie vergleichen, Abweichungen prüfen, nie blind zurückkopieren.
HEAD wie EV-B-02, Index leer an gestagten Änderungen, SHA-256
2DB3B2CCDF94564724FEE15156436EF78B14665660D3AA74433FDEAC998F2BED.
Container, internes Netz und jwt.local entfernt, Docker Desktop wie vor
Beginn gestoppt. Keine persistente Testdatenbank. Nur lokale Hilfen und
synthetische Screenshots behalten. Aus dem Repo in PowerShell, nach Prüfung
der Helfer, lokalen Images und freien Namen, jeden Fehler anhalten.

~~~powershell
$w = "$env:LOCALAPPDATA/MIDAS-EEB/EX02-20261227"
$env:NODE_PATH = "$env:APPDATA/npm/node_modules"
$env:EEB = $w
$env:GIT_OPTIONAL_LOCKS = '0'
docker.exe desktop start
docker.exe network create --internal --label midas.eeb02=local eeb02-1227
docker.exe run --pull=never -d --rm --name eeb02-pg --network eeb02-1227 --label midas.eeb02=local --tmpfs /var/lib/postgresql/data -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=eeb02 postgres:17-alpine -c wal_level=logical
docker.exe exec eeb02-pg pg_isready -U postgres -d eeb02
# Erst bei Bereitschaft weitermachen
node "$w/db.cjs" init
node -e "const db=require(process.env.EEB+'/db.cjs'); db.sql(db.file('31_Single_Event.sql'))"
node "$w/act.cjs"
node "$w/db.cjs" rest
node "$w/db.cjs" check
node "$w/seed.cjs"
node "$w/v1.cjs"
node "$w/run.cjs" train debug
~~~

check muss HTTP 200 liefern. SQL-Teilbereiche in act.cjs vorab gegen
Zeilennummern prüfen. Für cas, bp, fields und fault je vorher seed.cjs
nur in dieser frischen Wegwerfdatenbank. Es leert health_events inklusive
V1. Tests seriell. Browseruhr fix 27.12.2026. Optional wide für Desktop.
Keine Schlüssel oder Rohlogs ins Repo. Nach Arbeit ausschließlich die
eigenen geprüften Container und das Netz entfernen, jwt.local löschen,
Docker-Ausgangszustand wiederherstellen.

## EV-L-02 Fortsetzung

27.12.2026 · S4.2/S4.3 und S5 lokal · Stand und Geltung gemäß
[EV-CR-02](#ev-cr-02). Einstieg HEAD wie EV-B-02, 29/29 Parkdateien
gegen Sicherung und Arbeitskopie, 310/310 before und 10/10 Hilfen mit
SHA-256 geprüft. Keine unerklärte Drift. C0 für AGENTS, BLUEPRINT,
ATLAS und NOMOS gleich. Gezielter Abgleich mit EV-POST-01, F04/D22,
PRISM R01/R03 und der rollenspezifischen Grenze zu R02 in W2/W3.
G-START durch Stephan bestätigt. Ein Hauptagent, kein Livezugriff.

**Umgebung und Wiederholung.** Lokaler Wiederaufbau wie oben, diesmal
Docker Desktop bereits aktiv. Images lokal, keine Publikation von Ports.
PostgreSQL 17.10 und PostgREST 14.14 in eigenem internem Netz,
synthetische Rollen, SDK, PIN und Uhr, HTTP 200 vor Benutzung.
Node mit NODE_PATH wie oben, Playwright Chromium auf Loopback. Hilfen
aus dem Prüfordner mit Repo als Arbeitsverzeichnis. Für unabhängige
Fälle seed.cjs, für gemischtes Training zusätzlich v1.cjs. Der V2-Delete
in loss.cjs verbraucht eine Sitzung, danach frischen V2-Bestand verwenden.
Ein Folgelauf mit 21 statt 22 Sitzungen wurde deshalb verworfen.
Alle folgenden Ergebnisse sind lokal und automatisiert.

- **HCR-042 · PASS.** SQL31 unverändert. sql/tests/31_Single_Event.sql
  nach den vier SQL06-Policies erneut grün. run.cjs cas mit zwei
  synthetischen Identitäten, sieben Mutationsversuchen inklusive Konkurrenz
  und Löschung grün. ACL, Trigger, Rollback und Präzision im Übrigen
  wie [S4.1](#ev-l-02hcr-042). BS-006–008/010 nur in dieser Variante.
- **HCR-046 · PASS.** F25 mit retries.js reproduziert. Nach input,
  pointerdown und mousedown löste change ein Ersetzen der Elemente aus.
  Mouseup traf einen anderen Button, kein click. Validität und Button
  jetzt am bestehenden Element aktualisiert. Der Editor zeigt den Tag.
  F26 mit check.cjs am wirklichen fetchWithAuth vor Fix drei POST bei
  503 und zwei bei 401. Jetzt negative2.js 503 bzw. 401 jeweils genau
  ein POST. R9 Replace/Delete ohne automatische Wiederholung, eigener
  Schutz unmittelbar vor Versand, normale Reads und R8 unverändert.
  HTTP 401 aktivierte die Anmeldung hinter dem modalen Dialog. Bei sichtbarer
  Anmeldung jetzt Sperre und Räumung einschließlich History. Dirty-Abbruch,
  Weiterbearbeitung und Sperre geprüft. Bestätigtes Speichern beendet dirty.
- **Training und Rückweg.** run.cjs train bzw. flow.cjs train mit 22
  Sitzungen, älteste außerhalb der ersten 20. Echter erster Klick,
  SQL23, Detail, Rückkehr mit korrigierter Notiz, Fokus und Position.
  V1-Abbruch und einzelne Löschung bei gleicher UUID wie V2, V2 intakt.
  loss.cjs loss verwirft jeweils die Antwort nach Replace und Delete.
  Je ein POST, Bestätigung durch Lesen, V1 erhalten. flow.cjs draft
  mit echtem Start, Texteingabe, Reload und gesperrtem Doctor-Übergang.
  Fortsetzen zeigt den exakten Entwurf. Keine Installation oder Geräteprobe.
- **F27 · S5 korrigiert.** Nach bestätigter V2-Korrektur konnte ein
  allgemeiner Refresh die Rückkehr unterbrechen. run.cjs overlap mit
  angehaltenem SQL26-Read und parallelem renderDoctor zeigte erst den
  alten Text, danach fehlten Hinweis und Fokus. Der laufende Abruf
  nach Korrektur hat jetzt Vorrang auf dieser Seite. run.cjs overlap2
  prüft den neuen Text schon beim Hinweis, nach weiteren 1,6 Sekunden
  weiterhin genau einen Hinweis, Fokus und Position sowie die gezielte
  V1-Löschung. PASS. HCR-027 nur bezogen auf diese R9-Pfade.
- **HCR-043 · PASS.** flow.cjs fields, empty und anchor [wide].
  15 Mutationen im Feldlauf, je Laborfeld und Leerung des Kommentars
  Vergleich des ganzen übrigen Payloads. Pflichtpaar, leere Zusatzfelder,
  Teilkörper, BP-Reihenfolge und Kommentar, Notiz als Text, ungültige
  Eingaben, Abbruch, Escape mit geschütztem Entwurf, Tastaturlöschung,
  Nachbar und schließlich leerer Tab geprüft. Originale im Dialog als
  Dezimalstrings, 18 Nachkommastellen lesbar. Auf der Karte bis zu
  drei Nachkommastellen und bei weiterer Rundung ≈. Keine neue Ableitung.
- **HCR-044 · PASS.** flow.cjs fault und pending. Kein zweiter Write bei
  Doppelklick, Timeout, Verlust nach Commit oder Logout. Konflikt lässt
  den konkurrierenden Inhalt stehen. Bei fehlgeschlagenem Read und
  unverändertem Read nach unklarem Write bleibt die frühere lokale Kopie
  gesperrt, auch über die Remote-ID-Suche. Bei anderer Version nur
  nachgewiesenen Anteil aktualisieren. Späte Zuordnung, lokaler Fehler,
  Offline/Reload und Reconnect geprüft. Eine unabhängige ausstehende
  Notiz erreichte einmal den abgefangenen Insert. Mehrdeutige gemischte
  Kopien bleiben lokal erhalten und vom automatischen Neuversand ausgenommen.
- **HCR-045 · PASS.** flow.cjs follow, fields und empty. Wechsel Labor
  → Körper während angehaltenem Profilabruf, Profilstufe aktualisiert,
  nach letzter Löschung leer. Altgewicht kein aktueller Input. Ohne
  verbleibendes Gewicht kein Rechenaufruf und expliziter Folgehinweis.
  Vier Anforderungen im Feldlauf wie im Parkstand. Aktueller Wert am
  echten SVG-Punkt und im heruntergeladenen V3-Feld weight_kg,
  korrigierte eGFR, Kreatinin und doctor_comment im V3. Gespeicherter
  synthetischer Berichtstext identisch, kein Bericht- oder Trendjob.
  Frühe Testannahmen kg und Gruppe statt SVG-Punkt im Orakel korrigiert.
  Nach Löschen des Abends vor 20 Uhr keine Meldung, danach bei regulärer
  Bewertung genau ein abgefangener Abendhinweis. Kein echter Push.
- **Direkte Consumer.** flow.cjs capture über sichtbaren Bodybutton,
  lokale Speicherung, Testheader und genau ein abgefangener Body-Insert.
  HCR-036 in dieser Variante, HCR-012 nur Labor-/Proteinanteil.
  edge.cjs erzeugt aus den korrigierten synthetischen Daten und den
  vorhandenen Testadaptern zwei lokale Deno-Fälle mit Originalhandlern.
  `deno test --cached-only --no-lock --filter EEB` mit trendpilot_test.ts
  und protein-targets_test.ts im Prüfordner 2/2. Doppelter Dry-Run,
  Wochenwerte und Mindestfall, Stufe aus Labor, Profilfallback, fehlendes
  Gewicht ohne Write. Lock und Cooldown wie Parkstand aus identischem
  Handler. PT-003/012/013 anteilig, keine Scheduler- oder Liveaussage.
- **CORE-013/014 und Bindungen · PASS.** flow.cjs upgrade aus vorliegendem
  before v35 per echtem Updatebutton bis Reload v36. Nur v36-Caches,
  geladene Supabase- und v36-URLs im Shellcache, Doctor offline lesbar,
  danach PIN und BP. Cold/warm plus worker.cjs aus EV-L-01 am aktuellen
  Worker mit strikten unbehandelten Rejections. 38 LF-Bindungen in
  activity-current-sources.mjs einschließlich SQL31 und direkt betroffener
  Tests. R8 bindet die einzelne Protein-Datei im current-Modus über
  exakten Hash. Negativproben für diese Datei, SQL31 und alte Asset-URLs.
  Historische Erwartungen bleiben separat.
- **Lokale Matrix.** `node --experimental-vm-modules --test` mit dem
  Fünferblock aus EV-L-01/CORE-014 sowie v2/{data-access,activity-product-controller,
  session-history,session-history-final,session-history-shell,session-history-integration}.contract.test.js,
  app/supabase/core/auth-modernization.contract.test.js und
  app/modules/vitals-stack/protein/activity-refresh.contract.test.js.
  118/118. Nach Doctor-Fixes betroffenen Fünferblock mit beiden
  --current-Guards erneut 31/31. Keine Addition der überlappenden Läufe.
  31 JS/MJS-Syntaxprüfungen, Diff und Scope geprüft. Bei Drift gezielt
  HCR-042–046 nach jeweiliger Invalidation und Guardbindung nachziehen.

## EV-R-02

27.12.2026 · S5 · lokale sichtbare Wirkung. Chromium 390 und 1220 × 844,
ältere Karte am 14.12. nach zweiter Seite, Morgen 118 → 129,
Abend und alle übrigen Zeilen identisch. Oberkante vorher/nachher
277,77 bzw. 331,31 px, Fokus zurück auf Bearbeiten. Auch nach Labor
und zurück gleicher Ort. Hinweis zur Neuerstellung an der Karte.
Korrekturen am schmalen Formular nach Bildprüfung. Ein sehr langer
Laborwert bekommt volle Breite. Beim Tabwechsel verhindert Platz für die
erste Karte das Zurückspringen zur Berichtskopfzeile. Synthetische
Bilder lokal, kein Geräte- oder Ownerurteil.

**Vorbereitung vor der [Desktop-Abnahme](#ev-w-02-03).** G-GERÄT am 27.12.2026 durch Stephan
im Chat erteilt. Maßgeblich sind
die Arbeitskopie und a1-v36.json nach F32 in [EV-CR-02](#ev-cr-02).
Vor Nutzung gegen diese 37 Hashes prüfen. Die folgende Transportprobe
stammt aus der lokalen Matrix vor G-CR. a1.cjs im Prüfordner mit erneut
isolierter DB wie oben. Vorher leerer Testkontext, seed.cjs und v1.cjs.
`node "$w/a1.cjs"` prüft den Loopback-Einstieg in einem Wegwerfprofil
mit PIN, Korrektur, Tabwechsel und Trainingsrückkehr. Grün ohne
Fremdtransport. Test-HTML injiziert SDK-Fixture statt CDN, zusätzliche
Same-Origin-CSP, nur lokaler Transport zu freigegebenen DB-Pfaden.
Kein Nachweis produktiver Anmeldung. Für die spätere persönliche Probe
nach G-GERÄT `node "$w/a1.cjs" owner` je frischem Testprofil, angezeigter
Loopback-Link mit /start, nur synthetische Eingaben. Separater Origin
und frischer Bestand pro Gerät. Android erst nach eigener Freigabe,
Geräte- und Portprüfung über begrenzte USB-Rückleitung desselben
Loopback-Ports. Keine DB-Ports öffnen. Bei fehlender Isolation stoppen.
Keine Installation. Nur eigene Rückleitung, Testprofil und Server
anschließend entfernen. Die spätere Eingrenzung gilt gemäß EV-W-02-03.

**Postcondition vor G-CR.** Beide eigenen --rm-Container, internes Netz und
jwt.local nach Identitätsprüfung entfernt. Keine laufenden Testserver.
Docker Desktop wie beim Wiedereinstieg aktiv. Index unverändert wie
Parkstand, kein Staging, keine Commits, externen Übertragungen oder
produktiven Änderungen. Vor Fremdreview [EV-CR-02](#ev-cr-02) beachten.

## EV-PAUSE-02-A1

27.12.2026 · Bewusste Budgetpause nach F32. [Resume Card](EEB-EX-02%20%28DONE%29.md#resume-card).
Keine laufende Probe, kein offener Reviewauftrag. G-START bleibt gültig.
Nächster Schritt nach Abgleich ist die gesonderte Entscheidung G-GERÄT.
Keine Gerätefreigabe durch den Wiedereinstieg. [A1](#ev-r-02) offen.

Im lokalen Prüfordner unter `%LOCALAPPDATA%/MIDAS-EEB/EX02-20261227/Pause-A1-20261227`
liegen Wiedereinstieg.md und manifest.json mit SHA-256. Arbeitskopie
umfasst alle 62 geänderten und unversionierten Pfade einschließlich
Vorlieferung und fremder Arbeit. EX-02 umfasst die 37 Pfade aus
a1-v36.json sowie nur EEB-RW-01, EEB-EX-02 und EEB-Evidence unter docs.
Originalindex und HEAD wie [erster Parkstand](#ev-l-02-parkstand).
Vorherige Sicherungen, lokale Reviewbelege und Hilfen bleiben erhalten.
Nur vergleichen, Abweichungen klären. Keine Rückkopie auf Verdacht.
Der frühere Parkstand und die Reviewkopie sind keine Entwicklungsbasis.
Bei gleichem Stand [lokale Nachweise](#ev-l-02-fortsetzung) und
[Review samt gezielten Retests](#ev-cr-02) übernehmen. Keine Routineläufe.

## EV-PRE-02-03

27.12.2026 · G-GERÄT gemäß EX-02, Desktop und Android. Vor Anpassung
der drei Auftragsdokumente HEAD und Index unverändert, staged leer,
62/62 Pfade, 46/46 Hilfen und 37/37 A1 einschließlich LF-Digest identisch.
Nur synthetischer Wegwerfbestand je Gerät, lokaler Testserver mit
abgegrenzten Routen. Docker Desktop bereits aktiv, Images lokal, Namen
frei. Geräteurteil und HCR-047 offen. Rückweg und Stopgrenzen wie EV-R-02.

## EV-W-02-03

27.12.2026 · Desktop-A1 v36 nach F32 · **durch Stephan abgenommen**.
Windows, Chrome for Testing im eigenen flüchtigen Profil, a1.cjs owner
auf Loopback, eigener interner Docker-Stack ohne publizierte DB-Ports.
Nach geschlossenem erstem Fenster frischer Einstieg, App-Sperre mit
Test-PIN durch Stephan entsperrt. Kein Test produktiver Anmeldung.

- HCR-043 · Stephan bestätigte für 14.12. Morgen 129/76 nach Änderung
  von 118 auf 129, Abend weiter 125/76, Position erhalten. Abbruch der
  Abendlöschung und Lesbarkeit des korrigierten Kreatinins einschließlich
  Einheit bestätigt. Datenvergleich vor und nach der Bedienung zeigte
  bei 48 synthetischen Ereignissen nur diese beiden geänderten Zeilen
  (Morgen und Labor am 04.04.). Keine Löschung.
- HCR-046 · Stephan bestätigte die Rückkehr zur selben älteren
  Trainingssitzung ohne Bearbeitung und die Desktop-Abnahme. Bestand
  der 22 Sitzungen unverändert. Desktop-Testprofil und Server beendet.
  Keine Bedienung in Stephans Namen.

**Abnahmeentscheidung und Rückweg.** ADB erkannte kein Gerät. Stephan
begrenzte A1 am 27.12.2026 im Chat ausdrücklich auf Desktop und beauftragte
den Abschluss von W1. HCR-047 Android NOT_RUN. Touch, Bildschirmtastatur
und echte Android-PWA bleiben unbelegt. Die schmale Chromium-Ansicht
ist nur ein Browsernachweis. Keine USB-Rückleitung oder Installation.
Eigener ADB-Server beendet. Nach ID- und Labelabgleich beide temporären
Container, internes Netz und lokales Testgeheimnis entfernt. Docker
Desktop wie vor Beginn aktiv. Keine produktiven Daten verwendet.

## EV-POST-02

27.12.2026 · W1 DONE · [EX-02](EEB-EX-02%20%28DONE%29.md#resume-card) · lokaler Stand v36
einschließlich F32 auf main, HEAD `1b5107b12a1f9ff92a138f99c5e9dd6e240440ba`.
Uncommittete Vorlieferung [v35](#ev-post-01) und eigenes Delta erhalten.
Identität der 37 Pfade und Reviewgrenzen in [EV-CR-02](#ev-cr-02),
LF-SHA-256 `97b41ba9681d2bc40f48379bf90438dea80debc05d898dd6e31455aa6bff22da`.
S6 verändert nur Dokumentation. [A1](#ev-w-02-03) persönlich auf Desktop
abgenommen. Kein Live-Rollout und keine Gerätefreigabe für Folgeaufträge.

| Übergabe | Maßgeblicher Stand |
| --- | --- |
| Lesen und Einstieg | Bericht zuerst. Einzelwerte nutzen eigene Seiten und stabile Quell-IDs. Separate Datumswahl für Verlauf und V3. Für neue Einstiege die bestehende Hub-, Unlock- und Lifecycle-Grenze beachten. |
| Schreiben | Capture legt weiterhin an. Aus den Einzelwerten geht genau eine bewusste Änderung über `correctHealthEvent` an SQL31. BP-Kontext, Körper, Labor, Tagesnotiz, V1 nur Delete. Version und erlaubte Felder unter Zeilensperre. Rücklesen getrennt. V2 nutzt die bestehende History und SQL23 mit Revision und Inhaltsvergleich. |
| Lokale Kopien | `assets/js/data-local.js` sperrt betroffene Anteile vor dem Versand. Eine Remote-ID belegt bei Mischzeilen nicht alle Anteile. `getAllEntries` und `getEntryByRemoteId` liefern die geschützte Sicht. Reconnect prüft die Zeile unmittelbar vor Versand. Keine Wiederholung einer unklaren Korrektur. |
| Direkte Folgen | Heutiger BP-Bestand, jüngste Laborstufe, Gewicht und relevante Aktivität gemäß HCR-045. Bei unbestätigtem Abendbestand kann der lokale Hinweis ausbleiben. Trendpilot nutzt beim regulären Lesen die korrigierten Quellen. Keine rückwirkenden Jobs. |
| Bericht und Export | Der gespeicherte Wortlaut bleibt bis zur Neuerstellung unverändert. V3 liest frisch, Labor über `doctor_comment`. Die Einheit der eGFR in der Berichtsprojektion ist bei D41 gegen [F04/D22](#ev-b-02) zu prüfen. |
| Grenze des Änderungsnachweises | Der Vergleichswert von SQL31 enthält sensible Originaldaten. Er dient nur dem Schreiben derselben Zeile. Weder er noch Messzeit, Erstanlage, Kartenbestand oder lokaler Hinweis belegen Berichtsaktualität. Löschungen hinterlassen hier keine allgemeine Revisionshistorie. Für D42 bleibt der Abgleich der tatsächlich verwendeten Quellen offen. |

**Geltung.** HCR-042–046 gemäß [lokalen Nachweisen](#ev-l-02-fortsetzung)
und F28–32. Bei Änderungen an SQL, Identität, Originalfeldern, lokalen
Kopien, Folgepfaden, Training oder UI nur die jeweiligen Nachweise und
direkten Consumer erneuern. Bei geänderter Ladekette zusätzlich aktuelle
Bindungen, Worker und Upgrade prüfen. HCR-047 bleibt ein eigener Gerätetest.
Rückweg im Fehlerfall über das vorherige zusammengehörige Webpaket
einschließlich Worker und erst danach den [SQL-Rückbau](../../sql/31_Single_Event_Rollback.sql).
Keine automatische Datenwiederherstellung. v35 bleibt eine interne
Vorlieferung. Keine Veröffentlichung, kein Start von EX-03 oder EX-04.

**S6.** 21 Dokumente im Abschlussumfang einschließlich des archivierten
Auftrags. HCR-042–047 je einmal mit allen Pflichtfeldern und Cleanup,
Archivverweise und gemeinsamer Changelog geprüft. R8 --current nach
Änderung der Activity-Dokumentation grün. Unveränderte Produktnachweise
übernommen. Kein Staging im Hauptcheckout. Die frühere Reviewkopie
cr36 bleibt wie bei EV-CR-02 dokumentiert unberührt.

## EV-B-03

27.12.2026 · S1–S4R · [EX-03](EEB-EX-03%20%28DONE%29.md#resume-card) · W2 lokal.
Arbeitsbasis [EV-POST-02](#ev-post-02), HEAD und Index wie EV-PAUSE-02-A1,
staged leer. Vorher 57 M und 11 untracked. 37/37 SHA-256 und LF-Digest
97b41ba9681d2bc40f48379bf90438dea80debc05d898dd6e31455aa6bff22da
identisch. Seit Pause nur S6-Dokumente einschließlich Umbenennung EX-02.
Eigener Ordner %LOCALAPPDATA%/MIDAS-EEB/EX03-20261227, before.json und
before mit 355 bytegeprüften Dateien einschließlich aller 68 Pfade.
Vor Rücknahme neue Änderungen prüfen, nur eigene Deltas ablösen.
C0 identisch außer PRISM-Einstieg jetzt 5AC29312136A6F1D, weiterhin V2,
nur einmalige Planprüfung maßgeblich. F03 und R02 übernommen. HCR-048–052 frei.

- K1/2 AVAILABLE_VERIFIED für Git, PowerShell, rg und Node 26.12.0. Kein Edge.
  K3 lokaler Playwright-Chromium 156.0.8078.4 gestartet, Rendervergleich der
  vier Nachbarmotive. K4 Docker Desktop Linux 29.10.2 aktiv, Namen frei,
  lokale Images postgres:17-alpine und PostgREST v14.14. Variante wie
  EV-L-02, internes Netz ohne DB-Ports, keine bestehende Instanz und kein
  CLI-Vollstack. Server- und Transportbeleg vor jeweiliger Nutzung ergänzen.
  K5 nur Starter coderabbit.cmd aufgelöst, Auth und Lauf UNKNOWN bis G-CR.
  K6 ausständig. Keine echten Secrets oder externen Wirkungen.
- Quickbar delegiert an Karussell. Guard nimmt bisher ohne Ziel Doctor an,
  Hub pollt parallel. Escape, UI-Tabs, Auth-Core, Konfigreset, Hintergrund
  und spätes Entsperren berücksichtigen. HTTP kann standardmäßig wiederholen.
  Nur POST-RPC mit konstanter URL, kein Retry, Scope je aktueller Sitzung.
  SQL16 ist Nachversorgung, Rechte direkt in freier SQL32. Read unter RLS,
  Mutation nur atomar über eng gebundene Funktion. Rückweg erst v36 mit
  Worker, dann Rechte schließen und Tabelle bewahren. Keine Recoveryzusage.

## EV-L-03

27.12.2026 · lokale S4-Belege. S5 nicht geschlossen. Alle Angaben mit
synthetischen Identitäten, Testdaten, eigener flüchtiger DB und Browserprofilen.
Prüfordner wie EV-B-03, Aufrufe vom Repo mit NODE_PATH wie EV-L-02.
Die folgenden Läufe sind automatisiert, Sichtprüfung an eigenen Screenshots
gesondert. Keine produktive Anmeldung, keine Geräte- oder Ownerabnahme.

- S4.1 HCR-048 · SQL32, Rückweg und sql/tests/32_Medical_Events.sql.
  PostgreSQL 17.10 und PostgREST 14.14 intern ohne Hostports. cas.cjs
  grün. BS-006/007/008/010 in SQL32-Variante wie EX-02, kein Vollstack
  oder kompletter SQL16-Rerun. Leerer Ausgang, authentifiziert, anonym,
  ungültig, zwei Testowner, Service und anon, ACL, Policy, direkte DML
  gesperrt. Leertext, 120/121 Zeichen, Von/Bis einschließlich heute,
  Zukunft, offenes Ende, Relevanz 0/1/5/6 und Bruchwert. Aktiver Rerun
  wie erwartet abgewiesen. Parallele REST-Updates gleicher Version 200/409.
  Rückweg schließt Zugriff und beide RPCs, Zeile beim Wiederöffnen
  identisch. Testbestand wieder null. BS-001 über test.cjs bs mit
  doppeltem ESM-Import mit/ohne Config, einem Ready, Wrapperfehler grün.
- S4.2 HCR-049 · test.cjs guard grün, zehn Reads, kein Write.
  Karussell per Tastatur, Quickbar, Assistant an/aus, PIN, simulierter
  Passkey, Abbruch, fehlende Funktion, direkter Modul-/API-Versuch
  gesperrt. openPanel ist privat, dort zusätzliche Vorprüfung.
  Schneller Doctor→Ereignisse-Wechsel ohne Doctor-Öffnung oder setTab.
  Verspäteter Passkey nach Reset ohne Wirkung. Arztansicht und Chart-
  Zeitraum erreicht. Schließen, pagehide, Sperre, Ownerwechsel,
  Clientreset und Logout räumen DOM auch bei verzögertem Read.
  F33/34 lokal korrigiert, Hub ist alleiniger Zielowner seiner Anfragen.
  Erster Logoutadapter meldete weiterhin eine Sitzung. Nach konsistentem
  SDK-Stub sichtbar Login und erneuter Boot. CORE-001/003 als Fixture.
- S4.3 HCR-050 · test.cjs flow und pages mini zuletzt auf dem Parkstand
  grün. Reale Formularlistener → fetchWithAuth → auf dem Loopbackserver
  geprüfte Testheader → intern signierter Testrequest an PostgREST →
  SQL32 → Rücklesen. Kein Providerbeleg. Eingabe rückwirkend über den
  Jahreswechsel, Doppelklick, offen anlegen, Reload, Abschluss, Änderung
  beider Daten, Relevanz 3/4, Text statt HTML, Abbruch, gezieltes Löschen,
  Konflikt, 400, verspätete Antwort nach Commit, ungeklärte 503 mit rein
  lesender Prüfung. Keine Wiederholung, kein Bericht/Push aus dem Flow.
  F35 · gelöschter Titel blieb im geschlossenen Dialog. onclose räumt
  Titel und Listener, Gegenprobe auf DOM und Browserstorage nun grün.
  Korrektur von Eingabefehlern beseitigt die alte Meldung. Test-Fixture
  liefert Intake-Gesamtwert gegen fachfremde Resetmeldung. 43 Einträge
  gleichen Starts über drei Seiten mit Lesefehler, Neuabruf, stabiler
  Reihenfolge und Fokus nach Löschung. W3-Kandidaten per RPC in derselben
  Reihenfolge vollständig. Wiener 01.01. bei 31.12. im Browser geprüft.
- CORE-008/009 · test.cjs nav und nav wide mit vertikalen Gesten,
  Quickbar, Dashboard, echtem Intake-Refresh und synthetischem Änderungs-
  Event, Termine-Panel im leeren Fehlerzustand und Bootfehler samt
  bedienbarem Touch-Log grün. Sichtprüfung gegen Vitals und Nachbarmotive.
  Eigene Goldgrafik Medical_events.svg. 320/390 und Desktop sind
  Browserbreiten. HCR-051 technische und sichtbare Teilbelege, persönliche
  Beurteilung offen. HCR-052 NOT_RUN.
- CORE-013/014 · 28/28 in cores.log mit node --experimental-vm-modules
  --test app/supabase/core/auth-modernization.contract.test.js
  app/core/service-worker.contract.test.js auf Zwischenstand. test.cjs
  upgrade wide über aktiven v36-Worker, echten Updatebutton, Reload,
  v37-Cache, Offlineassets und erneuten Tastatureinstieg grün.
  guards.log 16/16 mit node --test tools/activity-current-isolation.contract.test.mjs
  und den zwei geänderten Activity-Tests, inklusive R8/R13 --current und
  Negativmutationen. Zähler im R13-Tool samt Erwartung auf 37 berichtigt.
  Geltung und nötige Nachläufe siehe Pause.

## EV-CR-03

**28.12.2026 · S5 · G-CR erteilt.** Nach [lokalem Full Review](#ev-l-03-fortsetzung)
36 EX-03-Pfade einschließlich des direkten Intake-Consumers aus F37.
Einziger Stand für I ist die Arbeitskopie v37 mit F36/37. Vor Freigabe kein Versuch,
kein Authcheck, I/V/R/C 0/0/0/0, Rest 1/1/1/3. Starter coderabbit.cmd
lokal aufgelöst. Auth, tatsächliche CLI-Version und Istmenge noch UNKNOWN.

| Ordner ab Projektwurzel | Sollmenge für I |
| --- | --- |
| Projektwurzel | index.html, service-worker.js |
| app | app.css, core/android-webview-auth-bridge.js, styles/medical-events.css (neu) |
| app/modules | hub/index.js, intake-stack/intake/index.js, medical-events/index.js (neu) |
| app/modules/vitals-stack/activity/v2 | activity-consumer-final.contract.test.js, isolation.contract.test.js |
| app/supabase | index.js, realtime/index.js |
| app/supabase/api | intake.js, medical-events.js (neu), notes.js, push.js, reports.js, select.js, system-comments.js, trendpilot.js, vitals.js |
| app/supabase/auth | core.js, guard.js, index.js, ui.js |
| app/supabase/core | client.js, http.js, state.js |
| assets | img/Medical_events.svg (neu), js/boot-auth.js |
| sql | 32_Medical_Events.sql (neu), 32_Medical_Events_Rollback.sql (neu), tests/32_Medical_Events.sql (neu) |
| tools | activity-current-isolation.contract.test.mjs, activity-current-sources.mjs, activity-v2-r13-read-consumer-isolation.mjs |

Prüfordner w wie [EV-PAUSE-03](#ev-pause-03). scope37/{before,after}
ohne Git, scope37.json mit Bytehashes und LF-Digests nach EV-CR-02.
Vorher 29 Dateien aus dem tatsächlichen v36 einschließlich F32,
`89b2ef1e85f1dcd705c147cc243ee5f4dc932ed850f4f31f00f0389e21753d36`.
Nachher 36 Dateien v37,
`c2c6bd682abf3d3fa432cd7a44021ef7797f718ff5c1ec61a611afd70faae889`.
scope28.cjs audit, stage und check grün. stage kopiert nur Dateien.
Verglichen sind exakte Pfade, beide Seiten, unveränderte übrige Vorlieferung,
HEAD, Index, Status und Syntax. Whitespace nur im Delta und in neuen Dateien,
ganze Dateien auf Encoding, Konfliktmarker und Secretmuster geprüft.
Drei Leerraumreste in Hub, Intake und HTML unverändert. github_pat_ in
R13 gehört zum Prüfregex. Öffentlicher Supabase-Origin im Hub bytegleich.

**Gateumfang.** Mit GIT_OPTIONAL_LOCKS=0 zuerst `node "$w/scope28.cjs" check`.
Nur nach ausdrücklichem G-CR eine frische isolierte Kopie ohne Remote,
Hooks oder Projektindex, ein technischer Basiscommit mit diesen 29
Vorher-Dateien, dann die 36 Nachher-Dateien. Die sieben neuen Pfade
einzeln per Intent-to-add nur dort. Vor Freigabe und Übertragung kein
Reviewaufruf. Git Windows und WSL auf exakte Sichtbarkeit prüfen, bei
Abweichung stoppen. Nur `coderabbit review --agent --uncommitted` nach
ATLAS. Unveränderter Kontext innerhalb dieser Dateien einschließlich
öffentlichem Origin kann sichtbar sein. Keine reinen W1-Diffs, AGENTS,
Dokumente, Testhilfen, Screenshots oder weiteren Dateien. Kein Zugriff
auf cr36 für den Lauf. Abschluss, reviewedFiles, Findings, begründete
Disposition und Restbudget je Versuch belegen. Temporäre Vormerkungen
gezielt entfernen, ursprüngliche Einträge und Arbeitsbytes prüfen.
Eine Übertragung lässt sich lokal nicht zurückholen.

**EV-PRE-03-01 · 28.12.2026.** G-CR laut EX-03 einschließlich technischer
Basis, Review, möglicher Verifikation und Retry im BLUEPRINT-Budget.
scope28.cjs check grün. Neue isolierte Kopie cr37 ohne Remote und Hooks,
einziger Basiscommit `39d0b51f01072e76a7d9642fb1cdee514436831d`.
29 Vorher-Dateien auch aus dem Commit bytegeprüft, 36 Arbeitsdateien
wie oben, gemischte Originalzeilenenden, sieben eigene Vormerkungen.
Windows und WSL 36/36, staged leer. Kanonischer Shim bytegleich zur
Projektquelle, CLI 1.20261221.1 und Auth bestätigt. Hauptindex unverändert.

**EV-W-03-01 · 28.12.2026 · I.** Initialaufruf in cr37 mit
`coderabbit review --agent --uncommitted`. I/V/R/C 1/0/0/1,
Rest 0/1/1/2. Bei Unterbrechung zuerst reviewI.ndjson samt Start,
Fehlerausgabe und Exit prüfen. Kein Doppelstart. Nach Ende cr37.cjs
undo I aus der Projektwurzel für die sieben eigenen Vormerkungen.

**I abgeschlossen.** Exit 0, complete/review_completed, Run-ID UNKNOWN,
reviewedFiles exakt 36/36. Sieben Vormerkungen gezielt entfernt, Basiseinträge,
Flags und staged leer geprüft. Zwei finding minor und acht unverified_finding.
Disposition durch den Hauptagenten am tatsächlichen Code, Reihenfolge im
NDJSON, lokale Gegenproben über recheck.cjs wie resume.cjs mit zusätzlichem
Halt vor Weitergabe eines angenommenen Requests an PostgREST.

- F38 · minor, lokal P1 · guard.js. Automatischer Passkey ließ den
  Hub-Aufrufer nach Abbruch auf den Provider warten. race28 pass zuerst
  blockiert. Hub wartet jetzt auch auf die eigene Auflösung, abgebrochene
  WebAuthn-Anfrage und verspätete Antwort geprüft. Kein Zugang.
- F39 · minor, lokal P0 · guard.js. race28 pin konnte mit einer zweiten
  alten Bestätigung nach PIN-Wechsel öffnen. Pro Anfrage nur eine
  Verifikation einschließlich Einrichtung. Gegenprobe nach Korrektur des
  Adapters grün. Dieser hielt beim ersten Nachlauf auch die nächste,
  reguläre Bestätigung an. Altes Ergebnis sperrt, neue PIN öffnet.
- U1 entkräftet. completeUnlock setzt das Flag vor erfolgreicher Auflösung.
  Bereits entsperrte Pfade prüfen es vorab. Hub-Ziele über guard28.
- U2 bestätigt als F40 · P1 · medical-events/index.js. Vor dem Commit
  schließen und sofort öffnen gab eine zweite freie Anlage frei. Nur die
  zufällige UUID bleibt im laufenden Unlock im RAM. Beim Öffnen zuerst
  nach dieser ID lesen. Bei unklarem Ausgang zunächst nur „Speicherstand
  prüfen“. Bleibt die ID bei der bewussten Prüfung abwesend, benutzt eine
  manuelle Eingabe dieselbe UUID. Eine verspätete erste Anlage führt dann
  zum Konflikt, nie zum Überschreiben. race28 close und reuse28 grün.
  Kein Titel oder Formularrest. Sperre, Identitätsverlust und Reload
  beenden diese Zuordnung. Kein dauerhafter Schutz über Sitzungen hinweg.
- U3 bestätigt als F41 · P1 · Intake. race28 intake verlor die neueren
  Summen bei überholtem Fehler. Versionsvergleich nach jedem asynchronen
  Leseschritt schützt das letzte Ergebnis und dessen Ladezustand. Neuerer
  Stand erhalten, E2-READ 2/2 und stale28 grün.
- U4 im offenen Panel bereits abgedeckt. Bei Timeout kann der Server
  noch schreiben. race28 timeout hält die Anlage vor dem Commit länger
  als zehn Sekunden zurück. Nur lesende Prüfung, genau ein Write und
  eine Zeile. Schließen im ungeklärten Zustand siehe F40.
- U5 als F42 · P2 · API. Ohne String.isWellFormed warf die Validierung.
  Unicode-Regel lehnt einzelne Surrogate ohne diese Abhängigkeit ab.
  race28 title mit deaktivierter Methode und gültigem Zeichenpaar grün.
  Keine Behauptung über eine bestimmte WebView.
- U6 bestätigt als F43 · P1 · Guard. Bei Rücknahme des Legacy-Ziels
  blieb das Overlay ohne zugehörigen Auftrag stehen. Änderung verwirft
  den Auftrag samt Overlay. race28 legacy vor Fix rot, danach grün.
- U7 entkräftet. Hub entfernt inert vor Zugriff, setzt es beim Schließen
  wieder und erzwingt sofortiges Schließen für Ereignisse. Echte Listener
  und Fokus bedienbar. U8 entkräftet. ESM-Importe auf v37, unverändertes
  public-key.js konsistent auf v34, Worker und dynamische Bridge passend.

**EV-PRE-03-02 · 28.12.2026 · V.** F38–43 und lokale Gegenproben
begründen V. Nativer Deltareview grün. recheck.cjs mit race28 wie oben,
guard28, setup28, stale28, reuse28, flow (17 Reads, sieben gezählte
Writes nach der Ablehnungsprobe) und upgrade wide grün. Current 16/16
und Syntax 29/29. Unveränderte DB-, Worker-VM-, HTTP- und Layoutbelege
gelten weiter. scopeV.cjs check, scopeV.json und v37fix.json sichern
die 36 Pfade. Nur app/modules/intake-stack/intake/index.js,
app/modules/medical-events/index.js, app/supabase/api/medical-events.js,
app/supabase/auth/guard.js und tools/activity-current-sources.mjs nach I
verändert. LF-Digest
`bec98cf82b6d844cad2094490fd3afa4eb70367ac30b09a1ae55ccfe808ec5b1`.
Gleiche Freigabe und CLI, Basis und Eingangssnapshots wie I. Nur in
cr37 sieben Vormerkungen, 36/36 Windows und WSL, staged leer.

**EV-W-03-02 · V.** Gleicher Aufruf wie I. I/V/R/C 1/1/0/2, Rest
0/0/1/1. Unterbrechungsschutz wie I mit reviewV.ndjson und cr37.cjs undo V.

**V abgeschlossen am 28.12.2026.** Exit 0, complete/review_completed,
Run-ID UNKNOWN, angeboten 36/36. reviewedFiles exakt die fünf geänderten
Pfade aus EV-PRE-03-02. Die übrigen 31 sind bytegleich zu I und dort
belegt. Ein finding minor, zwei unverified_finding. Beide Dateimengen
über vcompare.cjs nachgeprüft. Sieben Vormerkungen gezielt entfernt.
cr37 bleibt nur lokal ohne Remote mit technischer Basis, 29 ursprünglichen
Indexeinträgen, geprüften Flags, leerem staged Diff und den 36 Dateien
des V-Stands. Kein weiterer offener Reviewzweck. R ist keine dritte Runde.

- F44 · minor, lokal P1 · intake/index.js. snapshot28 bestätigte, dass
  der Hub nach einem überholten erzwungenen Read vor dem laufenden
  Ersatzabruf alte Summen erhalten konnte. Snapshot wartet nun auf die
  jeweils aktive Aktualisierung. Bei Tageswechsel bisherige Summen vor
  der neuen Tageszuordnung leeren. snapshot28, snapshotFinal mit altem
  Tag, race28 intake, stale28, nav und E2-READ 2/2 grün. Keine Änderung
  des Assistant-, Medication- oder Intake-Schreibvertrags.
- V/U1 entkräftet. SQL32 verwendet beim Anlegen ON CONFLICT DO NOTHING
  und meldet PT409. conflict28 mit verspätetem Insert und abweichendem
  zweiten Titel behält exakt die erste Zeile. Nach geklärtem Ausgang
  separate Anlage mit neuer ID erfolgreich.
- V/U2 als F45 · P1 · Guard teilweise bestätigt. invalidate räumte
  bereits bei Logout, Client- und Ownerwechsel. Der direkte lockUi-Aufruf
  konnte die reine Abgleich-ID behalten. forget28 zuerst rot, jetzt auch
  bei direkter Sperre, Ownerwechsel und Reset ohne fremden Abgleich.

**Lokaler Stand nach V.** Nativer Consumerreview und betroffene Retests
grün. Geändert seit V nur app/modules/intake-stack/intake/index.js,
app/supabase/auth/guard.js und tools/activity-current-sources.mjs.
Current 7/7 einschließlich Negativtests, upgrade wide, Syntax 29/29,
Whitespace und Identitäten geprüft. Keine erneute externe Prüfung von
F44/45. Kein offener P0/P1. Endstand für A2 siehe [EV-R-03](#ev-r-03).

Historischer Stand am 27.12.2026 · G-CR damals offen. Kein CLI- oder Authaufruf. I/V/R/C Verbrauch
0/0/0/0, Rest 1/1/1/3. Kein Basiscommit, keine Reviewkopie, kein Staging.
Erst nach lokaler Matrix und nativem Full Review exakte Menge und
LF-Digests mit Stephan freigeben lassen. Wie EV-CR-02 einschließlich
technischem Basiscommit und Intent-to-add nur in neuer isolierter Kopie.
Niemals vorhandenes cr36 oder den Originalindex dafür verwenden.

## EV-PAUSE-03

27.12.2026 · Owner-Budgetpause vor S4.3-Abschluss. G-START bleibt gültig.
Lokaler v37 uncommitted. Kein laufender Testserver. Beide --rm-Container,
internes Netz und jwt.local nach Identitätsprüfung entfernt. Docker Desktop
war aktiv und bleibt aktiv. Kein externes Review, Gerät, Commit oder Livezugriff.

1. Ab Repo mit GIT_OPTIONAL_LOCKS=0, NODE_PATH wie EV-L-02 und
   w = %LOCALAPPDATA%/MIDAS-EEB/EX03-20261227 den Helfer park.cjs prüfen,
   dann node "$w/park.cjs" check. Pause-S4-20261227/manifest.json mit
   HEAD, Index, 83 Arbeitspfaden, 38 EX-03-Deltas (35 Code/Test/Asset
   und drei Auftragsdokumente), Sicherungen in working und helpers.
   before.json und before sind das originale EX-03-Preimage. Nur vergleichen.
   Keine Wiederherstellung auf Verdacht. Die ältere edit.cjs ist ein
   einmaliger Patch, nie erneut ausführen. Prompt im Prüfordner.
2. S4.3 Delta- und Consumerreview abschließen. Nach den 28 Tests
   wurde der HTTP-Headerkontext um Owner und Ablauf ergänzt. Nach
   guards.log und Upgrade wurden Copy, enge Breite, Fehlerbehandlung
   und Current-Bindungen nachgeschärft. flow und pages mini bereits auf
   diesem Stand grün. Nur betroffene Nachweise erneuern, insbesondere
   Syntax und Whitespace, CORE-013/014 inkl. Upgrade, Current-Negativtests,
   Sichtprüfung, Logintext, Unlock-Timeout, Abbruch und verspätete Writes.
   Scope-Helfer vor stage auf unveränderte Altbytes und Herkunft prüfen.
   Ein check vor Erzeugung von scope37 meldet erwartbar fehlende Kopie.
   Noch keine endgültige Reviewmenge. Keine offenen bestätigten P0/P1,
   nativer Abschlussreview ausständig.
3. Wiederaufbau nach Prüfung der Helfer analog EV-L-02 in neuem
   internen Netz eeb03-1227, Label midas.eeb03=local, freie Namen
   eeb03-pg und eeb03-rest, DB eeb03, postgres:17-alpine mit tmpfs,
   --pull=never und ohne Portfreigaben. Neue IDs separat vorhalten.
   Nach pg_isready db.cjs init, SQL32 per psql, db.cjs rest und check.
   test.cjs führt den benannten Fall im Wegwerfprofil aus. Nur eigene
   synthetische DB, flow und pages setzen ihren gesamten Bestand zurück.
   Keine externen Zugriffe oder echten Gesundheitsdaten. Cleanup wie oben.
4. S5 nach EX-03. G-CR separat. G-GERÄT getrennt vor persönlicher A2.
   test.cjs owner ist ein noch zu prüfender Loopback-Entwurf. Android
   nur mit sicherer Isolation nach Freigabe, USB-Erkennung zuletzt ohne
   Gerät. Keine A1-Ausnahme übernehmen. S6 inklusive EV-POST-03 erst
   nach erfüllten Gates. RB-006 sieht allgemeine Schema- und Datendumps
   vor, der besondere Reportextrakt deckt Ereignisse nicht ab.
   Einschluss und Restore nicht praktisch geprüft. EX-04 unangetastet.

## EV-L-03 Fortsetzung

**28.12.2026 · S4.3 und lokaler Anteil S5.** Vor Eingriff park.cjs gelesen
und check erfolgreich. HEAD wie EV-POST-02, Index SHA-256
`2db3b2ccdf94564724fee15156436ef78b14665660d3aa74433fdeac998f2bed`,
staged leer. 355 Preimages, 83 Arbeitspfade, 38 Deltas, 48 Hilfsdateien,
LF-Digest `f6b7072430c4bbd1cf265d59ac909ce338366a495c786e8d521382d0990f2d38`.
Danach F36/37 einschließlich eines weiteren direkten Consumers. Jetzt
84 Arbeitspfade, 36 Produkt-/Testpfade und drei Auftragsdokumente als
EX-03-Delta. Das unveränderte Pausenmanifest bezeichnet den 27.12.

**Umgebung.** Ab Projektwurzel wie EV-PAUSE-03, neue interne Instanzen
mit denselben lokalen Images, Docker Desktop Linux 29.10.2, PostgreSQL
17.10 und PostgREST 14.14. BS-010 auf die isolierte Variante begrenzt.
Keine Portbindung, kein Produktivzugang. db.cjs check 200. Geprüfte
test.cjs-Variante resume.cjs mit zusätzlicher verzögerbarer Writeantwort
und Screenshots unter resume28. Je Fall frisches Chromium-Profil, nur
Loopbackserver, CSP, Netzsperre und SDK-Testidentität wie EV-L-03.
Aufruf `node "$w/resume.cjs" <Fall> [mini|wide]`.

- **F36 · P0 · D32 · Hauptagent · lokal behoben.** Bei bereits gesetzter
  PIN öffnete der Einrichtungsbutton ohne bisherige Bestätigung den
  Dialog für eine Ersatz-PIN. Beide Einrichtungspfade jetzt im selben
  Guard an die laufende Anfrage gebunden. Bei bestehendem Schutz vorher
  mit vorhandenem Verfahren bestätigen. Passkey nur mit hinterlegter
  Credential-ID. Einrichtung selbst öffnet kein Panel. setup28 zuerst
  rot, danach grün für Erst-PIN, falsche und richtige Bestätigung,
  Wechsel, alte PIN abgewiesen, Abbruch, falsche und passende simulierte
  Passkey-ID. Keine reale Registrierung oder Geräteaussage.
- **F37 · P1 · CORE-001/013 · Hauptagent · lokal behoben.** guard28
  zeigte nach Reload trotz gültiger Sitzung den Login. stale28 reproduzierte
  den Entwurfsverlust bei INITIAL_SESSION sowohl während eines laufenden
  Intake-Reads als auch bei der Headerermittlung. Der HTTP-Pfad prüft
  bei überholter Generation vor Versand nur die Anmeldepflicht erneut.
  Keine Übernahme oder Wiederholung. Der Guard verwirft überholte Anfragen,
  der Intake-Lesefehler erzwingt bei diesem Code keinen zweiten Login.
  stale28 nun grün für Erhalt, frischen Read und tatsächlichen Logout.
  Zwei E2-READ aus intake/diagnostics.contract.test.js grün, keine
  Änderung am Intake-Schreibweg. Gezielte CORE-015-Gegenfälle mit Stub,
  kein vollständiger SDK-Lauf.
- **HCR-048 und BS-006/007/008.** SQL32, Rechte, Rückweg und Tests
  bytegleich zu [EV-L-03](#ev-l-03). Nachweise vom 27.12. übernommen.
  BS-001 über bs nach Guardänderung erneut grün.
- **HCR-049, CORE-001/003.** guard28 mit angepasstem Passkey-Doppel
  und Logintext grün, zehn Reads, kein Write. Beide Hubwege, Wechsel,
  fehlender Guard, PIN, Abbruch, verspätete Antwort, Arzt und Verlauf,
  Wechsel des Owners, Konfigreset, Logout und erneuter Boot wie EV-L-03.
  late28 prüft zusätzlich Escape, verkürzten 60-s-Guardtimer und
  ablaufende Session. Kein Abruf vor Unlock, kein offener DOM-Rest.
- **HCR-050.** Unveränderte Feld-, Fehler-, Zeit-, Konflikt- und
  Pagingbelege aus flow und pages mini vom 27.12. übernommen. late28
  nach DB-Commit verzögert, Schließen und Logout vor der Antwort.
  Genau zwei bewusst ausgelöste Writes in zwei Fällen, kein Nachlesen
  im abgebrochenen Panel, nach Neustart je eine Zeile. fresh28 wide
  mit TOKEN_REFRESHED nach Versand, einmal geschrieben und über dieselbe
  ID abgeglichen. Ein bereits versandter Write kann trotz Schließen
  wirksam sein. Nach Abbruch im Verlauf prüfen, keine automatische Wiederholung.
- **HCR-051, CORE-008/009.** fresh28 wide, upgrade wide, first mini und
  nav grün. Tastatur, Rückfokus und Schnellzugriff technisch, zusätzlich
  Sichtvergleich der tatsächlichen Aufnahmen mit Vitals und Nachbarmotiven.
  Goldpflaster im Orbit und in der Schnellleiste, Formular bei 320/390
  und 1200 px, sichtbare Auswahl und Berichtshinweis. Keine verdeckte
  Aktion im geprüften Weg. Desktop-Gesten und historische Ansichten
  des unveränderten Panels aus EV-L-03 übernommen. A2 und persönlicher
  Desktop-Durchgang offen. **HCR-052 NOT_RUN**, kein Android-Zugriff.
- **CORE-013/014.** Beide Node-Suites wie EV-L-03 erneut 28/28.
  Current und die zwei Activity-Tests 16/16 inklusive R8/R13 und
  Negativmutationen. E2-READ 2/2 mit --test-name-pattern=^E2-READ.
  Logs in resume28. Browserupdate v36 → v37 über echten Updatebutton,
  neue Imports einschließlich Intake, Entfernung des Altcache,
  Offlineassets und kein REST-Eintrag im Cache. Syntax 29/29,
  git diff --check und EX-03-Deltaprüfung grün.

**Nativer Full Review nach lokaler Matrix.** S4-Delta gegen die
Vorlieferung und S5 gegen D31–33, F03, R02 und den W3-Lesevertrag
geprüft. Ein Zielowner im Hub, Legacy-Resume separat, Sitzungs- und
Panelgrenzen vor Transport und Rückgabe. Keine Titel in URL, Diagnose,
Push oder persistentem Clientzustand im geprüften Weg. Explizite ACLs,
RLS und zusätzliche Ownerbindung des Definers, UUID und Version,
Wiener Tage, inklusive Überschneidung, Schwelle 4, Keyset und Seitenende
abgeglichen. Kein Berichtsschreiben. Recoverygrenze wie EV-PAUSE-03.
Rückweg v36 mit Worker vor Rechteentzug über SQL32-Rollback, keine
Zeilenlöschung. Keine offene lokale P0/P1-Korrektur. Bei Änderung an
Guard, HTTP, UI, SQL oder Assetgraph betreffende Belege neu bewerten.
S6-Modulverträge, QA und Übergabe bleiben offen.

**Postcondition.** Null Testzeilen, beide eigenen Container und das
interne Netz nach ID- und Labelabgleich entfernt, temporäres Testsecret
entfernt, Testserver und Profile beendet. Docker Desktop wie vorgefunden.
Kein externer Aufruf, Basiscommit, Staging, Gerät oder Produktivzugriff.
Danach [G-CR](#ev-cr-03). A2 anschließend gesondert vorbereiten.

## EV-R-03

**28.12.2026 · Desktop-A2 · G-GERÄT erteilt.** Stephan hat
die Abnahme am 28.12.2026 im Chat ausdrücklich auf Desktop begrenzt.
HCR-052 Android NOT_RUN, für W2 ausgenommen. Keine Geräte-, Touch- oder
biometrische Aussage. Persönlicher Abschluss siehe [EV-W-03-03](#ev-w-03-03).

Maßgeblich ist v37 der Arbeitskopie nach F44/45. 36 Pfade wie EV-CR-03,
LF-Digest `295648f5a981d2f79ac741307b3db078e7b8ce614df3ed11ce04451624e23b0b`.
scopeFinal.json und a2-v37.json im lokalen Prüfordner. scope37 und
scopeV bezeichnen nur I und V. Keine Entwicklung auf diesen Kopien.

**Isolierte Probe.** Im eigenen internen Stack verify28 ohne Hostports
wie EV-L-03. a2.cjs verwendet einen flüchtigen Browserkontext, lokale
Dateiliste im RAM, SDK-Fixture statt CDN, CSP, Netzsperre, zufälligen
Loopbackport und zusätzlichen Profilnachweis für Setup und Datenzugriff.
Erster Probeaufbau blockierte auch die statischen Workeranfragen.
Profilprüfung auf Einstieg, Setup und API begrenzt. Danach probe verify28
in Chromium 156.0.8078.4 grün. Frischer Start, sicherer Kontext, v37-Worker,
zunächst gesperrt, synthetische PIN, Quickbar bis leere Liste. Ein Read,
null Writes und null Fremdrequests. Keine persönliche Bedienung.
Testserver und Profil beendet, DB leer. Beide Container, Netz und
Testsecret nach Identitätsprüfung entfernt.

**Nach G-GERÄT.** Nur mit Stephan am Desktop. Ab Projektwurzel
GIT_OPTIONAL_LOCKS=0 und NODE_PATH wie EV-L-03. w wie EV-PAUSE-03.
Helfer und Identität mit `node "$w/scopeFinal.cjs" check` und
`node "$w/vcompare.cjs"` prüfen. Bei Drift anhalten. Freie Namen
und bestehendes lokales Docker Desktop prüfen. Mit
`& "$w/stack28.ps1" desktopA2 start` neue leere Wegwerf-DB, dann
`node "$w/a2.cjs" owner desktopA2`. Eigenes sichtbares Testfenster
bis zum gesperrten Hub. Kein privates Browserprofil, kein OAuth, kein
automatischer Unlock. Stephan Schritt für Schritt durch Auffinden, PIN,
rückwirkenden Eintrag, offenes Ende, erneuten Einstieg, Abschluss,
Berichtskennzeichnung und gezielte Löschbestätigung führen.
Nur synthetische Eingaben. Zustand und Urteil getrennt festhalten.
Bei Fremdziel, fremdem Bestand oder Schutzfehler sofort abbrechen.
Testfenster schließen, Serverende prüfen. Nur eigene Testzeilen nach
ID-Abgleich räumen, Nullbestand bestätigen und mit
`& "$w/stack28.ps1" desktopA2 stop` eigene Ressourcen entfernen.

## EV-PRE-03-03

28.12.2026 · G-GERÄT ausdrücklich durch Stephan im Chat für Desktop-A2
einschließlich der beschriebenen Vor- und Nachbereitung. Vor Beginn
Prüfmittel gegen verify28/gate verglichen. scopeFinal.cjs check und
vcompare.cjs grün, 36/36 nach F44/45, HEAD und Index unverändert,
staged leer. Docker Desktop bereits aktiv, eigene Namen frei. Nur der
isolierte Weg laut EV-R-03. Keine persönliche Abnahme aus der Freigabe.

## EV-W-03-03

28.12.2026 · Desktop-A2 gestartet. desktopA2 mit leerer SQL32-Tabelle,
internem Netz, zwei eigenen Containern ohne Portfreigaben, REST-Probe
200. a2.cjs owner meldet Chromium 156.0.8078.4 im separaten Fenster
auf dem geprüften v37-Digest. Worker aktiv, App-Schutz zu Beginn gesperrt,
kein Ereignisabruf vor Freigabe.

**Persönliche Desktop-A2 am 28.12.2026 abgenommen.** Stephan bediente
das separate Testfenster selbst. Geführter Weg über Karussell, Test-PIN,
rückwirkende offene Anlage, überlappenden zweiten Eintrag, erneuten
Einstieg über die Quickbar, Enddatum und gezielte Löschung mit Abbruch
vor der Bestätigung. Er meldete einen positiven ersten Eindruck, beide
Einträge sichtbar, beide abgeschlossen und zuletzt nur den gewünschten
ersten Eintrag. Abschließend ausdrücklich zufrieden und A2 freigegeben.
Keine gesonderte Aussage zu jeder Taste oder jedem Hinweistext. Fokus,
Sichtschutz und Berichtskennzeichnung zusätzlich gemäß EV-L-03 und
EV-CR-03 geprüft. HCR-051 im vereinbarten Desktopumfang abgeschlossen.
HCR-052 Android ausdrücklich ausgenommen und NOT_RUN. Keine Aussage zu
echtem Passkey, Touch, Systemtastatur oder produktiver Anmeldung.

**Abgleich.** Lokale Prüfdateien in desktopA2. first.probe, pair.probe
und closed.probe belegen zunächst offenes Ende bei Stufe 4, dann zwei
getrennte IDs bei 4 und 3. Beim Abschluss änderten sich Enddatum und
Version der ersten Zeile. ID und übrige Felder blieben erhalten, zweite
Zeile unverändert. Nach dem Löschen meldete der Testserver vier Writes,
zehn Reads, null blockierte Anfragen. Browserfenster anhand Prozessbaum
und Fensterkennung geschlossen. Browser, Testprozess und Loopbacklistener
beendet. Genau eine Zeile mit der erwarteten ersten ID, Version, Testowner
und vollständigen Sollfeldern erhalten. Nur diese Zeile entfernt, Nullbestand
geprüft. Eigene Container und internes Netz nach Identitätsprüfung mit
stack28.ps1 entfernt, temporäres Testgeheimnis entfernt. Docker Desktop
wie vorgefunden. Keine offenen Testwirkungen.

## EV-POST-03

28.12.2026 · W2 DONE · [EX-03](EEB-EX-03%20%28DONE%29.md#resume-card) · v37 nach F44/45.
Lokale uncommittete Arbeitskopie auf main, HEAD
`1b5107b12a1f9ff92a138f99c5e9dd6e240440ba`. [Vorlieferung v36](#ev-post-02)
mit F32 und vorbestehende Änderungen geschützt. Maßgeblich sind
scopeFinal.json und a2-v37.json unter dem [lokalen Prüfpfad](#ev-pause-03).
36 Dateien wie [EV-CR-03](#ev-cr-03), LF-SHA-256
`295648f5a981d2f79ac741307b3db078e7b8ce614df3ed11ce04451624e23b0b`.
I 36/36, V 5/5, F44/45 anschließend nativ nachgeprüft. I/V/R/C 1/1/0/2,
Rest 0/0/1/1. Kein offener Reviewzweck oder P0/P1. cr37 ist nur
Reviewhistorie. [A2](#ev-w-03-03) Desktop abgenommen, HCR-052 Android NOT_RUN.

| Übergabe | Maßgeblicher Stand |
| --- | --- |
| Schutz und Bedienung | [Ereignisse](../modules/Medical%20Events%20Module%20Overview.md) im Hub und in der Quickbar. Genau ein aktuelles Ziel, gemeinsamer Guard, kein Zugriff vor Entsperrung. Ändern und Löschen betreffen nur die ausgewählte eigene Zeile. |
| Quelle und Writer | [SQL32](../../sql/32_Medical_Events.sql) mit Owner-RLS, SELECT und RPCs nur für nicht anonym angemeldete Nutzer über die vorgesehenen Rollen. Kein direktes DML für API-Rollen. `write_medical_event` bindet `auth.uid()`, UUID und zum Ändern oder Löschen die gelesene Version. Konflikt 409, bei ungewissem Ausgang nur nachlesen. Nach Sperre oder Neustart keine dauerhafte Abgleich-ID. |
| Lesevertrag | `read_medical_events` unter Nutzerrechten mit beiden Wiener Datumsgrenzen `p_from` und `p_to`. 4/5, `date_from <= p_to` und `(date_to IS NULL OR date_to >= p_from)`. Beginn und optionales inklusives Ende im Original erhalten. Titel als Klartext und persönliche Eigenangabe behandeln. |
| Vollständigkeit | `items` bis 20 nach Beginn und ID absteigend. Bei `more` letzte `date_from` und `id` als `p_before` und `p_cursor` mit identischem Zeitraum fortsetzen. Fehler oder unvollständiges Lesen niemals als leere Quelle werten. Keine seitenübergreifende Snapshotgarantie. |
| Aktualität | Änderungen an Text, Datum oder Relevanz, Überschreiten der Schwelle und Löschungen können die Auswahl verändern. Weder Version noch Zeitstempel einer einzelnen Zeile reichen für D42. Kein Löschjournal. Bestehende Berichte bleiben unverändert. Keine Berichtsintegration oder Exportänderung in W2. |

**Geltung.** [SQL- und Browserbelege](#ev-l-03), [Fortsetzung](#ev-l-03-fortsetzung)
und [Retests](#ev-cr-03) nur für die dort benannten HCR-, BS- und CORE-Anteile.
Bei Änderungen an Schema, Rechten, Schutz, Owner, Transport, Feldern,
Seiten oder Layout jeweils betroffene Nachweise und direkte Consumer
erneuern. Bei geänderten Assets zusätzlich aktuellen Importgraph, Worker
und Upgrade prüfen. Für den Rückweg erst v36 mit Worker, dann
[SQL32-Zugriff sperren](../../sql/32_Medical_Events_Rollback.sql).
Daten bleiben erhalten. Allgemeine Schema- und Datendumps gemäß
[RB-006](../qa/runbooks/midas-minimal-recovery.md), kein Nachweis eines
tatsächlichen Dumps oder Restores. Kein Liveauftrag.

**S6.** Nur Dokumentation. Modulübersicht und direkte Verträge, README,
SQL-Anleitung, Recoveryabgrenzung, [HCR-048–052](../qa/health-capture-reports.md#medizinische-ereignisse)
und Unreleased synchronisiert. Gemeinsame Standards, AGENTS, Backend,
Android und Betrieb benötigen keine neue Regel oder Toolchain.
Am alten EX-03-Pfad bleiben nur Verweise auf Archiv und Übergabe, damit der
Link aus dem unveränderten EX-04-Plan weiterhin funktioniert. Dessen Startbedingung
beschreibt den Planstand vom 26.12. Für den Iststand gilt diese Übergabe.
EX-04 bleibt ohne Auftrag. S6 DONE. Bei der Abschlussprüfung 23 Dokumentationspfade
mit Archiv und Verweis abgeglichen. Pflichtfelder und Cleanup je Test,
Verweise, Anker, UTF-8 und Whitespace im Delta geprüft. S6-Vorherstand
und Abschlussmanifest unter s6 im lokalen Prüfpfad. scopeFinal.cjs war
an den Gitstatus vor S6 gebunden. s6/check.cjs prüft die Produktidentität
mit denselben Bytewerten und LF-Regeln einschließlich BOM. Originalindex
und HEAD unverändert, staged leer. Keine Produktänderung nach A2.

## EV-B-04

28.12.2026 · EX-04 S1 · lokaler Stand v37 nach F44/45 · nativer Full
Contract Review. [Auftrag und Autorität](EEB-EX-04%20%28DONE%29.md#startkarte). C0 wie
EV-B-03 einschließlich PRISM-Einstieg. C1/C5 FOCUSED_COMPLETE und SUFFICIENT
für die Ist- und Inhaltsfragen. AGENTS, W1/W2, fremde Deltas und Archive
PROTECTED. [R01–03](EEB-RW-01%20%28DONE%29.md#planreview) übernommen. HCR-047/052
Android NOT_RUN, A1/A2 nur Desktop. Keine neue Abnahme.

**Identität.** main wie [EV-POST-03](#ev-post-03), Index SHA-256
`2db3b2ccdf94564724fee15156436ef78b14665660d3aa74433fdeac998f2bed`,
staged leer, 73 M und 20 untracked mit -uall. s6/base.cjs und check.cjs
vor Gebrauch gelesen, check.cjs final mit vorhandenem post.json und
GIT_OPTIONAL_LOCKS=0 bestätigt 36/36 Produktdateien, 23 Dokumentationspfade
und Abschlussstatus. scopeFinal.after = a2-v37, LF-Digest wie EV-POST-03.
Von a1-v36.post 23/37 bytegleich, 14/37 über EX-03 before/after erklärt.
[EV-POST-01](#ev-post-01) und [EV-POST-02](#ev-post-02) nur für unveränderte
Teilfragen VALID. Kein Rückgriff auf cr36 oder cr37. Eigene lokale Basis
`%LOCALAPPDATA%/MIDAS-EEB/EX04-20261228`, base.cjs, before/ und before.json
mit 378 bytegeprüften Dateien einschließlich aller 93 Pfade vor eigener
Dokuänderung. Manifest SHA-256
`06b82cee634ce1dd8bf1f05cd31c30d5f041a6f7dbe19bf2230083e8901694be`.
Bei Drift nur passendes Delta verwenden. Vor S4 je Block ergänzen, neue
Pfade auf Abwesenheit prüfen. Keine Wiederherstellung aus HEAD.

**D41–43 · Quellen und Empfänger.** Reports, Doctor, Medical Events,
Activity, Capture, Medication, Trendpilot, Profile, Supabase Core, CSS,
Backend und QA gegen die aktiven Leser geprüft. Maßgeblich sind
[midas-monthly-report](../../backend/supabase/functions/midas-monthly-report/index.ts),
request-contract, activity-consumer, activity-report, report-lifecycle
und deren Tests, die gemeinsamen Auth-/Activity-Adapter sowie SQL01/04/11–14,
19/26/31/32. Keine Aussage über Livekonfiguration oder Originalbefunde.

| Quelle und Zeit | Verwendung in v37 und Grenze des Nachweises |
| --- | --- |
| Doctor → reports.js → Edge | Guard, explizites Formular, POST range_report, 1–400 Wiener Tage inklusiv bis heute, kein month. verify_jwt laut Config, public Key und Bearer, verifizierter fester nicht anonymer Owner. Interne Reads und Speicherung unter bestehendem monthly_report_backend mit Userfilter. Keine Ausweitung. |
| user_profile | Aktueller Name, Geburtsdatum, Größe und Raucherstatus. Alter am Periodenende. Größe wirkt auf BMI und WHtR. Fehlendes Profil hat eigenen Text. |
| health_medications und health_medication_schedule_slots | Aktive Stammdaten, Name, Stärke, Mahlzeit, aktive am Wiener Erstellungstag gültige Slots nach Reihenfolge mit Menge. Kein Einnahmenachweis. Fehlender Plan ist von leerer Liste zu trennen. Beide Lesefehler stoppen. Gültigkeitswechsel auch ohne Bearbeitung möglich. |
| v_events_bp | Bereich nach day für Anzahl, Morgen/Abend, Kennzahlen in meta.bp und Flag. Mittel nur aus gültigen Paaren. Sichtbar sind eigene 30 und 180 Tage bis einschließlich Endtag mit Mittel, Einzelgrenzen, MAP und Pulsdruck. SQL31 kann einen Kontext ändern oder entfernen. |
| v_events_body und v_events_lab | Nur gewähltes Intervall. Körper nach erstem/letztem belegtem Tag je Feld. Labor letzte Zeile, Vorwert im Payload, CKD aus Eingabe. Optionale Werte und doctor_comment in Serie. Keine Tagesnotizen, Intake-, Profilersatz- oder PDF-Quelle für Labor. |
| SQL26 activity_consumer_snapshot | Ein authentifizierter User-RPC unter RLS im Intervall. V1 und V2. Exakter Validator ersetzt den Zwischentext und meta.activity sowie Serie vor Persistenz. Einheiten, unterschiedliche Aktivtage, letzte Aktivität und Dauer getrennt. Datengrundlage mit genau einer Aktivitätszeile und eigener Aktivitätsblock sind Parsergrenzen. Fehler sperrt den Write. |
| trendpilot_events_range | Ownerweit ohne Datums- oder Ack-Filter. Nur warning/critical, dedupliziert über Typ bzw. Ersatzlabel, Schwere und beide Fenstertage. Kein neuer Lauf nach Korrektur. |
| SQL32 | Noch kein Berichtsleser. Userclient, beide Grenzen und Cursor wie EV-POST-03. 21. Treffer belegt more, höchstens 20 geliefert. Verlauf im Panel ist keine Berichtsquelle. |
| SQL19 → system-comments.js → reports/index.js → doctor/index.js | Build vor Write, system_comment/range_report, UTC-Mittag am Endtag, ID und created_at bei Ersatz stabil, generated_at aus Edge vor Build. Validierung nach Typ, Text, Zeitraum und Ankertag. Sortierung Ende, bisherige Zeitprojektion, ID. Bis 50 Seiten mit Fortschrittsprüfung. Hub öffnet nach Unlock neu, Doctor hält Ergebnis im Lifecycle und räumt beim Schließen. |
| Export | Eigene Periode. Vitals-Views, Tagesnotizen und Labor via V2-Basis plus SQL26, exakte V3-Schlüssel, Qualitätsangaben, Zähler und kompletter Download nach Identitätsprüfung. Weder Bericht noch Ereignisse, Profil, Medikation oder Trendpilot. F01 in select.js mit append behoben. HCR-016 nennt bereits V3. |

**Befunde für den Auftrag.** Stand S1, keine vorgezogenen Produktfixes.

- F46 · Zeit und Bezugsmenge. BP-Fenster und Anzahl gehören zu verschiedenen
  Mengen. Unabhängige Extrema sehen aus wie Messpaare. Eine einzige
  Umfangmessung ergibt scheinbar eine Änderung von null. Profil und
  Medikation haben keinen ausdrücklichen Stand. In S2 lesbar trennen.
- F47 · F04/D22. Eingabe und W1 für eGFR in ml/min/1,73 m², im Bericht
  verkürzt. SQL hat kein individuelles Einheitenfeld. Für neue Berichte
  Eingabevertrag ohne Umrechnung verwenden, Alttext nicht neu etikettieren.
  Das Laborflag kann den pauschalen Hinweis zur Datenqualität auslösen,
  obwohl beide Pflichtwerte vorliegen. Fachflag und Erfassungslücke trennen.
- F48 · Trendpilot kann periodenfremde Fenster zeigen. Einschluss und
  Darstellung in S2 entscheiden. R02 betrifft auch alte Ereignistexte.
- F49 · R03. Normalisierung und Renderer vermischen Erzeugung, Anlage
  und Anker, Browser nutzt Gerätezone. Keine Vergleichsbasis. SQL31/32
  liefern keine Vollständigkeitsrevision. Serien, Medikation und Trendpilot
  ohne allgemeine Seitenkontrolle, lokale REST-Grenze 1000. Getrennte
  Reads, SQL32-Seiten und Singleton schützen nicht vor einem gemischten
  Stand. 23505 führt heute zum Nachlesen und Update, kein Schutz vor
  konkurrierendem Überschreiben. S3 muss Konflikt und Vollständigkeit lösen.
- F50 · maxAttempts 1 erlaubt in core/http.js eine Wiederholung bei
  Transportfehler oder 5xx, zusätzlich Auth-Retry. Erfolgsantwort kann
  ohne verwertbares JSON durchgehen. Erneutes Rendern belegt keine
  identische Erzeugung. Fehler nach Write, ungewisser Ausgang und Fehler
  davor getrennt behandeln. Rohfehlerausgabe, freie Texte im Listen- und
  Fettdruckparser, Responseumfang und Lifecycle in S3 prüfen. Root-Worker
  v37, Doctor und doctor.css v36, Reports und V3 unversioniert in HTML
  bzw. CSS und Worker. Aktive Bindungen und Upgrade bei Änderung nachweisen.

**Synthetischer Istbericht.** K1/K2 lokal AVAILABLE_VERIFIED, Node
26.12.0 und Deno 2.9.7. example.mjs nach dem lokalen Handler-Integrationstest
mit --cached-only --no-lock --no-config --deny-net und einzigem Schreibziel
fixture.json. Echter createHandler, eingefrorene Uhr, simulierte Auth,
REST-Antworten, SQL26-Daten aus Originalaggregator und genau ein simulierter
Insert. HTTP 200, drei unterschiedliche BP-Grenzen, Ankertag und Erstellungszeit
geprüft. Keine DB-, RLS-, Live-, Geräte- oder S5-Aussage. K4–K6 für diese
Durchsicht nicht erforderlich. EV-CR-04 ungenutzt, I/V/R/C Rest 1/1/1/3.

## EV-L-04 Leseprobe

28.12.2026 · S1/S2, synthetische Vorführung zu F46–48. Keine Umsetzung
oder persönliche Abnahme. [Entscheidung offen](EEB-EX-04%20%28DONE%29.md#durchsicht-am-28122026).
Die erste Fassung liegt im Unterordner s2/ aus EV-B-04, Arztbericht.html, SHA-256
`d21628115d4d27514cc970419672ce280a9bddd2e4e98967f1134412b7ecfe0a`.
Bisher.png, Vorschlag.png, Mobil.png und Aenderung.png sind Leseansichten.
Kein laufender Server, keine Produktkonfiguration oder echten Daten.

- render.cjs verwendet den synthetischen Handlerstand aus EV-B-04,
  den Ausschnitt normalizeSystemCommentRow, Originalvalidator und
  renderPrimaryRangeReport, Titel mit fmtDateDE, Shell aus index.html und
  Basis-, UI- und Doctor-CSS aus v37. Statuszeile gemäß Doctor-Flagzweig.
  Freistehender Leserahmen, keine vollständige Hub-Sitzung. Altbericht ohne
  Zeit ist ein eigenes Anzeigebeispiel. Entwurf von Hand mit gleicher
  Quelle und drei synthetischen Ereignissen. Prüfstände simuliert.
- K3 AVAILABLE_VERIFIED für lokale Datei. Node check.cjs, Playwright
  Chromium 156.0.8078.4 offline, eigene Kontexte, Worker blockiert.
  Breiten 320, 360, 390, 560, 760, 820 und 1220. Beide Ansichten,
  drei Vergleichszustände, Altbericht und schmale Ansicht geprüft.
  Kein horizontaler Überlauf, keine Fremdanfrage oder Browserfehler.
  Visueller Vergleich mit Doctor-Messrastern, Hub und goldener
  Ereigniskennzeichnung. Nach Durchsicht Zeitbeschriftung, mobile
  Abstände und Leseführung präzisiert, Prüfung wiederholt.
- Beide Laborspalten und alle drei BP-Zeilen gegen die Fixture geprüft.
  Für die 42 Tage 36 Messungen an 27 Tagen. Für 30 Tage 27 an 20,
  für 180 Tage 172 an 122. Keine der vermeintlichen Grenzpaarungen
  des 30-Tage-Fensters gemessen. Alle drei Texte und Randtage im
  Vorschlag, periodenfremder Trendpilot-Eintrag nur in v37.
  Der Erfolg gilt ausschließlich für die Leseprobe. Keine HCR-, CORE-,
  BS-, Integrations-, Geräte- oder A3-Aussage. Bei geänderten Quellen,
  Entwurf oder Fixture betroffene Aussage neu prüfen.

**28.12.2026 · S2 · Zweite Fassung.** Im Ordner aus EV-B-04 jetzt
Arztbericht.html, SHA-256
cde3884fbc1e80b01ffa0e687a2def235a6ad9c89c1df6b7f5e41168af79fbbb.
Auf Stephans Wunsch die automatische Aussage zur Nierenfunktion aus
dem Vorschlag entfernt. Vergleich mit v37 bleibt original. check2.cjs
offline in Chromium mit 1220, 390 und 320 Pixeln. Hinweis nur im bisherigen
Bericht, beide Laborspalten und eingetragene CKD-Stufe im Vorschlag
erhalten. Keine Überläufe. Bilder aktualisiert. G-INHALT bleibt offen.

## EV-B-04 Freeze

28.12.2026 · G-INHALT gemäß EX-04. S3 und S4R, R3. S2b-Stand über
park2.cjs bestätigt. Lokales freeze.json und pre/ im Prüfpfad sichern die
folgenden Blöcke einschließlich Abwesenheit neuer Dateien. Nur lokale
Entwicklung und isolierte Tests. K1–3 wie S2, K4 Docker Desktop Linux
29.10.2, postgres:17-alpine und PostgREST v14.14 lokal, Namen frei.
Wie W2 internes Netz ohne DB-Ports und ohne CLI-Vollstack, RB-004/BS-010
in dieser Variante. K5 nur Starter, keine Authprüfung. K6 offen.
HCR-053–058 in der Suite frei. Keine neuen Stores oder produktiven Secrets.

- S4.1 · SQL33 Report_Snapshot, Rollback und sql/tests, Edge
  midas-monthly-report index, request-contract, report-sources mit Test,
  activity-handler-integration_test und _shared/backend-auth-contract_test.
  Eine STABLE-Lesesicht unter User-RLS einschließlich SQL26 und kompletter
  SQL32-Cursorfolge. Minimale relevante Eingaben statt Änderungsuhren.
  Bei Ersatz bisherige Identität und Quellen erneut prüfen, konkurrierende
  Erzeugung abweisen. SQL19 bleibt. Fehler vor Commit ohne Ersatz, danach
  nur Abgleich. HCR-010/053/054 und BS-003–008/010/015. Kein alter
  Generator parallel im Cutover, Rückbau nur nach kompatiblem Web/Edge,
  keine Änderung von Bestandsdaten durch Migration oder Rückbau.
- S4.2 · Doctor und Reports index.js, Supabase api/reports und
  system-comments, Medical Events index, doctor.css, app.css, Supabase
  index, boot-auth, index.html und Root-Worker. Geschütztes Öffnen und
  Korrektur neu vergleichen, nur Klartext, Zeit und Auswahl trennen.
  Auth/Scope vor Transport und Darstellung, kein Retry, bestätigter und
  unsicherer Write mit getrenntem Nachlesen. HCR-037/055 und CORE-003/013–015.
  Sicherer Zwischenstand nur lokal. Bei Fehler gesamtes Webpaket zurück.
- S4.3 · Exporthinweis im vorhandenen Formular, keine V3-Schemaänderung.
  tools/activity-current-sources, activity-current-isolation.contract.test
  und activity-v2-r13-read-consumer-isolation mit v38-Soll. HCR-056–058,
  Upgrade, Negativtests und EV-INT-04. A3 und G-GERÄT separat.
  Änderungen an Datenform, Auswahl, Berechnung, ACL, Lifecycle, Assetkette
  oder Bedienweg invalidieren jeweils den betroffenen Anteil. Delta- und
  Consumerreview je Block, Full Review in S5. Keine externe Wirkung.

**28.12. · S4R Nachtrag vor Teständerung.** F51, obsoleter statischer
Importnachweis in activity-report_test.ts nach 56 grünen und einem roten
Test. Direkter Consumer in S4.1 ergänzt, scope.json und pre/ geprüft.
SQL26 läuft jetzt innerhalb SQL33. Tatsächlichen Aufruf, Userrechte und
Snapshotvalidierung statt früherer Adapterposition prüfen. Unveränderte
Legacy-, Negativ- und Projektionsprüfungen erhalten. Kein weiterer Scope.

## EV-L-04 Pause

28.12.2026 · Owner-Pause nach Tablet-Anpassung. S4 ACTIVE, kein Abschluss.
G-START und G-INHALT für die zweite Leseprobe gelten. V3 allein. Die alten
offenen Entscheidungen in der Leseprobenchronik sind durch G-INHALT erledigt.
Vorläufig v38. Prüfpfad `%LOCALAPPDATA%\MIDAS-EEB\EX04-20261228\`.
Vor S4 before.json und before/ aus S1 sowie scope.json und pre/ beachten.
park-v38.json und park-v38/ sichern den Pausenstand samt uncommittierten
Vorlieferungen. Nur gegenprüfen, keine automatische Wiederherstellung.
Die drei aktiven EEB-Dokumente sind getrennt vom 24-Dateien-Umfang geführt.

### Bisher beobachtet

- S4.1 · SQL33 mit Rollback und Test, authentifizierter SQL32-Seitenlauf,
  SQL26, Standvergleich, expliziter Ersatz und Edge-Generator lokal eingebaut.
  11 gecachte Deno-Sourcechecks erfolgreich. deno.log 69/69 vor der letzten
  Testpräzisierung. BS-003–008/010/015 damit noch nicht gesamthaft bewertet.
  integration.cjs mit echter lokaler Deno-Handlerlogik, simuliertem Auth und
  Transport zum isolierten PostgREST/Postgres. HCR-010/053/054 Teilbelege
  für leere und gefüllte Daten, ein und 400 Tage, 401 und Zukunft, beide
  Grenzen, ACL und Fremdnutzer, 47 Einträge, Folgeseitenfehler, Slotrechte,
  ungültige Zeilen und Aktivität, konkurrierende Erst- und Ersatzanlage je
  einmal 200/409, Quellenkonflikt, ID und Anlage stabil, Rückbau und erneutes
  Einspielen bei identischer gespeicherter Zeile. Keine produktive Aussage.
- S4.2/3 · Doctor, Report, Ereignishinweis, API, Worker und V3-Hinweis lokal
  eingebaut. Keine V4. runflow wide war grün auf Zwischenstand vor dem
  verschärften Berichtlesen. PIN abgebrochen und entsperrt, Morgen auf 139,
  Abend unverändert, eGFR auf 47, offene Eigenangabe 4 mit Markupzeichen,
  bestätigte Erzeugung, nach 4→3 und separat nach Löschung jeweils Reload,
  alter Text und Warnung, dann bestätigter Ersatz ohne den Text. Verlauf,
  V3 mit eigenem Datum und Originalvalidator, bei Aktivitätsfehler kein
  zweiter Download. Synthetische Fixture mit zusätzlicher Morgenmessung
  und auf getrennte Tage verteilten Einheiten. Kein manuelles A3.
- HCR-055 Zwischenlauf mit Änderungen im zweiten DB-Kontext. Puls und 1→2
  ohne Alarm. Historischer BP, Medikation, Ereignisende, beide Richtungen
  3↔4, Verschiebung und Löschung erkannt. Prüffehler, verlorene Antwort,
  bestätigter Write mit Lesefehler, reiner Reload, späte Antwort und reale
  Altprojektion einschließlich unbekannter Zeit und Wiener Datum grün.
  **Offen F52** letzter Konfliktfall las eine noch sichtbare frühere
  Statuszeile. Test auf Formularende und abgeschlossenen neuen Read
  synchronisieren, tatsächlichen Konflikt und unveränderten Fremdstand
  nachweisen. Kein PASS für den gesamten Lauf.
- **F53 lokal korrigiert.** Nach Review begrenzter Berichtread mit
  no-store, ohne Redirect, Session-/Ownerbindung bis nach JSON, ungültige
  Antwort als Fehler. Beim Erzeugen alten Prüfstatus zurücknehmen.
  Statischen Lifecycle-Test vom entfallenen Repository-Schnitt gelöst.
  Betroffene Prüfungen erneut fällig.
- **F54 Tablet lokal korrigiert.** Stephan nimmt das Tablet zum Arzt.
  Labor und Eigenangaben bei mehr als 630 px Inhaltsbreite nebeneinander.
  Auf Touchgeräten ab 600 px höhere Fläche, größere Schrift, leere
  globale Kopfzeile über dem Schließen-Ziel bei offener Ansicht verborgen.
  Sprung zum Blutdruck bei mehr als sechs Angaben. Am Pausenstand echter
  lokaler Hub in Chromium mit Touchsimulation, tablet.log und touch.log.
  600×960, 768×1024, 800×1280, 820×1180, 960×600, 1024×768, 1280×800.
  Kein horizontaler Überlauf. Einzelwerte und Labor, Änderungsanzeige,
  Touch-Erzeugung, 46 Einträge, Sprung und Drehen mit Schließen und
  leerem Berichts-DOM bestanden. Bilder t800-390.png, t1024-390.png,
  touchLong390.png. Desktop visual wide grün. R8/R13 --current grün.
  Keine physische Gerätewirkung. HCR-058 NOT_RUN. Tablet für A3 priorisieren,
  Form mit Stephan vereinbaren. Keine Übernahme der A1/A2-Ausnahmen.

### Fortsetzung

1. PARK.md und park-v38.json am Prüfpfad. Direkt auf der Arbeitskopie
   weiterarbeiten. Getrennte Freigaben unverändert. Isolierter Stack
   entfernt, sechs Fixturetabellen leer, Netz und lokaler Testschlüssel
   entfernt. Keine laufende Vorschau erforderlich.
2. S4 blockweise Delta- und Consumerreviews fertigstellen. F52 klären,
   F53 gezielt nachprüfen. SQL33, Materialität der Projektion, Altstand,
   Fehler und Rückweg prüfen. Dann S5-Matrix einschließlich HCR-010/037,
   HCR-053–057, CORE-003/013–015, BS und EV-INT-04 vervollständigen.
   HCR-057 manuell getrennt bewerten. HCR-058 erst nach Gerätefreigabe.
3. Nativer Full Review noch ausständig. Danach exakter EX-04-Umfang und
   gesondertes G-CR einschließlich allfälligem technischem Basiscommit
   ausschließlich in isolierter Kopie. Kein Versuch, I/V/R/C Rest 1/1/1/3.
   G-GERÄT, A3, S6 und Gesamtabschluss offen. Kein G-LIVE.

## EV-L-04 Fortsetzung

28.12.2026 · Pause durch Stephan aufgehoben. G-START und G-INHALT
gelten. Vor jeder Änderung verify-park.cjs ohne create am Eingang grün.
384 Arbeitsdateien, 72 lokale Dateien, 160 Links, 103 Anker, HEAD und
Index unverändert. SHA-256 des Manifests
`6d72dba84a6b4a0bcbccbe24ed6aab6db3cde221c392ca78e193337146cc8710`.
Alle neuen Hilfen und Protokolle im Unterordner s5 des bisherigen Prüfpfads.

**S4R-Nachtrag vor Korrektur.** F55 in webtests.log. 54/57 grün,
drei überholte v37-Erwartungen betreffen die aktuelle Workerbindung.
Nur activity-consumer-final.contract.test.js und isolation.contract.test.js
unter app/modules/vitals-stack/activity/v2 als direkte Consumer ergänzen.
s5/scope.json erweitert auf 26 Dateien. Beide Vorstände bytegleich mit
before/ und park-v38/. Keine Änderung historischer Snapshots.
F56 in scale.cjs, zusätzliche Endnullen desselben Laborwerts veränderten
den Digest. Innerhalb SQL33 die numerischen Felder verlustfrei
normalisieren und Gleichheit sowie echte Änderung prüfen. Betroffene
Standvergleiche und Tests wiederholen. Keine neue Berechtigung.

**28.12.2026 · S4 DONE, S5 lokal · v38.** Prüfpfad
`%LOCALAPPDATA%\MIDAS-EEB\EX04-20261228\s5`. Geprüft auf der
Arbeitskopie, Belegstand [EV-CR-04](#ev-cr-04). Beschlüsse S2, W1/W2,
R02/03 und unveränderte Produktgrenzen gelten. Der Pausenstand oberhalb
bleibt als historischer Beleg erhalten.

**Umgebung und Grenze.** Docker Desktop Linux mit vorhandenen Images,
PostgreSQL 17.10 und PostgREST v14.14 im internen Netz ohne Hostports.
stack.ps1, schema.cjs und db.cjs bauen die nötigen lokalen Abhängigkeiten
auf, SQL06 nur bis vor die alte Termin-Policy mit Abschluss der Transaktion,
SQL16 vor 22/25, SQL26 und SQL31–33. BS-010/RB-004 nur diese isolierte
Variante. Node 26.12.0, Deno 2.9.7 im Cache. call.cjs und handler.mjs
verbinden den Originalhandler ohne Deno-Netzzugriff über lokalen Transport
mit PostgREST. Identitätsprüfung und SDK simuliert, Rollen und RLS in der DB
echt. test.cjs bedient die isolierte Loopback-PWA in frischen Chromium-
Kontexten mit Worker, synthetischer PIN und ausschließlich Testdaten.
Keine Aussage über produktive Stores, Gateway, OAuth oder Geräte.
Nach Prüfung der eigenen IDs und Daten cleanup.cjs und stack.ps1 run stop,
Fixturetabellen leer, beide Container, Netz und temporärer JWT-Schlüssel weg.

**Delta- und Consumerreview S4.1.** SQL33 liest als Aufrufer unter
Owner-RLS in einer stabilen Statement-Sicht. SQL32 in Seiten bis 20
mit strengem Cursor und Gegenprüfung der Anzahl, anschließend aufsteigend.
Nur überlappende 4/5 einschließlich beider Grenzen. Ursprüngliche Daten,
offenes Ende und Eigenangabe bleiben erhalten. SQL26 und Activity-
Validierung mitgeprüft. F51 durch direkten Vertragsnachweis erledigt.
Der Vergleich berücksichtigt Profil, BP im Bereich und den eigenen
30-/180-Tage-Fenstern, Körper und Labor im Bereich, aktive Medikation
mit Slots zum Wiener Tag, überlappende Trendpilot-Warnungen der Stufen
warning/critical, Trainingstag, Quelle und Dauer sowie die ausgewählten
Eigenangaben. F56 mit trim_scale für Labor und Körper behoben.
48 und 48,00 nun gleich, 48,01 unterscheidbar. SQL33-Test und scale.log
grün. material.log mit 14 getrennten rückgerollten Vergleichen grün,
darunter Slotwechsel, Profil, Aktivität, Trendpilot, BP-Löschung und
irrelevante Kommentare, Quittierung und ausgeschlossene Ereignisse.

- HCR-010/053/054 lokal PASS, integration.cjs und integration.log.
  1/400 Tage zulässig, 401 und Zukunft abgewiesen. Leerfall, Jahresgrenze,
  gleiche Starttage, 47 Angaben auf drei Seiten und Sonderzeichen geprüft.
  Folgefehler auf Seite zwei, entzogene Slotrechte, ungültige Daten und
  Activity-Fehler ohne Teilersatz. Geänderte Quelle vor Write abgewiesen.
  Bei konkurrierender Erstanlage und Ersatz je ein Gewinner und Konflikt
  PT409. Owner-Sperre, Prüfung des Vorstands und erneuter Abgleich von
  Digest und Wiener Stichtag, stabile ID und Erstanlage, Anker UTC-Mittag
  am Endtag. Rückbau und erneutes Einspielen SQL33 erhalten den Bericht.
  Eine Änderung nach der Quellprüfung kann den konsistent erzeugten Stand
  bereits überholen. Die Anzeige gilt jeweils zum letzten erfolgreichen
  Vergleich, ohne dauernde Überwachung.
- BS-003–005/015 lokal PASS. edgecheck.log für alle elf Edge-Einstiege,
  deno.log 69/69 im Monatsbericht und den gemeinsamen Auth-Verträgen.
  bs.log mit OPTIONS 200, GET 405, ungültigem JSON und DTO 400 sowie
  erzwungenem 500, CORS, no-store und begrenzten Fehlerantworten.
  BS-006–008 lokal PASS, rights.cjs, SQL33-Test und ACL-Prüfung.
  Zwei Owner, eigene und fremde health_events, kein direktes Löschen
  in medical_events, kontrollierter Service-Zugriff auf Testzeilen.
  Alle drei SQL33-RPCs für anon und service_role gesperrt. Keine neue
  privilegierte Leseberechtigung. HCR-009/015 produktiv NOT_RUN.

**Delta- und Consumerreview S4.2.** HCR-037/055 lokal PASS.
stand.log, f52.log, stale28.log und late.log. F52 war eine zu früh
ausgewertete Statuszeile im Test. Nach Formularende und neuem Read
echter 409, GET, unveränderter Gewinner und kein zweiter POST. F53
nachgeprüft mit begrenztem no-store-Read, Sessionbindung bis nach JSON,
verspäteter Antwort, Abmeldung und erneuter Prüfung nach Korrektur.
Geprüft sind auch bestätigter Write mit Lesefehler und reinem Nachladen,
verlorene Antwort mit Auftragsabgleich sowie fehlgeschlagene Standprüfung.
Zweiter Kontext ändert BP außerhalb des Bereichs innerhalb von 180 Tagen,
Medikation, Ende, Beginn, Relevanz 3↔4 und löscht. Puls und 1→2 bleiben
ohne Einfluss. Zwei Altberichte mit gleichem Ende behalten ihre Auswahl
über die echte Projektion. Erstellungszeit ohne generated_at unbekannt,
Wiener Tageswechsel auch bei Browserzeitzone America/Los_Angeles korrekt.
Damit R03 lokal belegt. F54 und F58 siehe [EV-R-04](#ev-r-04).

**Delta- und Consumerreview S4.3.** HCR-056 lokal PASS. Download über
das Formular 17.–20.12. bei Bericht 09.11.–20.12.2026. Strikter V3-Leser,
korrigierter Laborwert, kein Ereignisabruf oder Ereignistext. Fehler der
Aktivitätsquelle verhindert einen weiteren Download. Kein V4. F55 behoben,
drei veraltete Worker-Erwartungen auf v38 und zugehörige aktuelle
Dateibindungen nachgezogen. R8 und R13 jeweils --current grün.
web-final2.log mit 57/57 für Auth, Worker, Isolation, Activity-Consumer,
Coaching-Export und V3 einschließlich Negativfällen. HTML, ESM, CSS und
Workerbindung geprüft. CORE-003 lokal mit PIN und Abbruch, CORE-013–015
im betroffenen VM- und Browserumfang samt Sessionwechsel. upgrade2.log
mit echtem Wechsel v37→v38 über die Updateaktion, Offline-Assets und
ohne REST-Cache. legacy.log mit altem Leser und altem Request am neuen
Handler, stand.log mit neuem Leser und Altbestand.

**Nativer Full Review · 28.12.2026.** Gesamtes EX-04-Delta und direkte
Consumer von SQL bis geschützter Darstellung und Download nachgeprüft.
F51–58 lokal erledigt, kein offener P0/P1 im geprüften Stand. Keine
unabhängige Fremdprüfung. Änderungen invalidieren den betroffenen Anteil
und die zugehörigen Identitätsbelege. Pflichtreview und A3 offen.

Für einen später separat beauftragten Cutover Altgeneratoren stilllegen,
SQL19/26 und Rollen prüfen, SQL31→32→33, dann Edge, Web und Worker
samt Aktivierung prüfen. Kein alter Generator neben v38. Rückweg mit
gesperrten Writes über kompatibles Web/Worker-Paar und passenden Handler,
SQL33 erst ohne abhängige Leser und Schreiber zurückbauen. SQL31/32 für
W1/W2 erhalten. Keinen Bericht und keine Gesundheitsdaten zurücksetzen.

## EV-INT-04

**28.12.2026 · HCR-057 lokal PASS · A3 Desktop abgenommen.**
Abschlusszuordnung zu [EV-POST-04](#ev-post-04) nach F59. Der gemeinsame
Lauf deckt gültige Berichte und V3 ab, die gezielte F59-Probe den zusätzlichen
Ersatzweg. [A3](#ev-w-04-02) gilt dem Berichtsinhalt. HCR-058 NOT_RUN.
 [EV-POST-01](#ev-post-01),
[EV-POST-02](#ev-post-02) und [EV-POST-03](#ev-post-03) bis v37 F44/45
als Vorlieferungen. A1 und A2 persönlich auf Desktop abgenommen.
HCR-047/052 Android bleiben NOT_RUN. Keine Übertragung auf A3.
Aktueller gemeinsamer Stand v38 laut [EV-CR-04](#ev-cr-04).

Am Desktop schrittweise manuell geführte Browserprüfung mit visueller
Sichtung und skriptgestützten Aktionen (manual.log). Nach F57/58
nochmals automatisiert (retest.log). Gesperrter Einstieg und Abbruch,
leerer Bericht, W1 morgens systolisch 121→139 bei unverändertem Abend
122, eGFR korrigiert auf 47 ml/min/1,73 m². W2 offen mit Relevanz 4
und wörtlichen Markupzeichen erfasst. Panel geschlossen und PWA neu
geladen. W3 zeigt nach Bestätigung Korrekturen und Eigenangabe. Verlauf
und separater V3-Download geprüft. Erst auf 3 zurückgestuft, dann nach
Wiederherstellung des Ausgangsfalls separat gelöscht. Jeweils nach Reload
alter datierter Text und Änderungshinweis, erst nach bewusstem Ersatz
auch in den Metadaten entfernt. R02 erfüllt. Vier Berichts-POSTs trotz
Doppelauslösung, keine automatische Neuerstellung. Ein zunächst störender
Trendpilot-Hinweis wurde nur in der Testfixture quittiert. Kein Eingriff
in das Produktverhalten. Die endgültige Zuordnung steht am Abschnittsanfang.

## EV-R-04

**28.12.2026 · Sichtprüfung lokal · G-GERÄT und A3 offen.** F57 im
Ereignisformular bei der Durchsicht gefunden. Der dynamische Hinweis
meldete noch eine ausstehende Übernahme. Standardtext und Auswahl
auf die tatsächliche Wirkung neuer Berichte abgestimmt. F58 im leeren
bzw. alten Bericht konnte die innere Kopfzeile beim Scrollen Schließen
verdecken. Nur diese Kopfzeile bleibt im normalen Fluss. fixedPurpose1200.png
und fixedHeader1200.png visuell geprüft, Schließen auch per Treffertest.

F54 erneut in Chromium mit simuliertem Touch geprüft. tablet.log ohne
horizontalen Überlauf bei 600×960, 768×1024, 800×1280, 820×1180,
960×600, 1024×768 und 1280×800. touch.log mit 46 Einträgen, Änderung,
Bestätigung, Sprung zum Blutdruck, Drehung und Schließen. mini2.log
zusätzlich bei 320 px. Synthetische Ansichten t800-390.png und
t1024-390.png. **HCR-058 Android NOT_RUN.** Das Tablet ist Stephans
primäres Gerät beim Arzt. A3-Form, sicherer isolierter Geräteweg und
G-GERÄT nach dem Review gesondert klären. Keine Gerätebeobachtung und
keine persönliche Abnahme durch die Simulation.

## EV-CR-04

**28.12.2026 · S5 wartet auf G-CR.** Nach [nativem Full Review](#ev-l-04-fortsetzung)
genau 26 EX-04-Pfade für I. Kein Aufruf oder Authcheck. Starter
coderabbit.cmd lokal aufgelöst, CLI-Version, Auth und Istmenge UNKNOWN.
Versuche I/V/R/C 0/0/0/0, Rest 1/1/1/3. Keine Übertragung.

| Ordner ab Projektwurzel | Sollmenge für I |
| --- | --- |
| Projektwurzel | index.html, service-worker.js |
| app | app.css, styles/doctor.css |
| app/modules/doctor-stack | doctor/index.js, reports/index.js |
| app/modules/medical-events | index.js |
| app/modules/vitals-stack/activity/v2 | activity-consumer-final.contract.test.js, isolation.contract.test.js |
| app/supabase | index.js, api/reports.js, api/system-comments.js |
| assets/js | boot-auth.js |
| backend/supabase/functions/_shared | backend-auth-contract_test.ts |
| backend/supabase/functions/midas-monthly-report | index.ts, request-contract.ts, activity-handler-integration_test.ts, activity-report_test.ts, report-sources.ts (neu), report-sources_test.ts (neu) |
| sql | 33_Report_Snapshot.sql (neu), 33_Report_Snapshot_Rollback.sql (neu), tests/33_Report_Snapshot.sql (neu) |
| tools | activity-current-isolation.contract.test.mjs, activity-current-sources.mjs, activity-v2-r13-read-consumer-isolation.mjs |

**Identität.** s5/scope38/{before,after} reine Dateien ohne Git,
s5/scope38.json mit Bytehashes, SHA-256 des Manifests
`46a334ce0b3f3dcea35a641e086d8d8b3e73f8d7f1104077208ef332aacb98f8`.
LF-Digests wie EV-CR-02 über sortierte Pfade und Inhalte, jeweils mit NUL.
21 Vorstände aus der tatsächlichen v37-Arbeitskopie
`2d93aec9515cab5659998e632918e4aa533ea57d2ce3c054df385b601da97d30`,
26 Nachstände v38
`912a011893b40bae58edfd8ac03a09fb46e76feff8c858a9ae45148e89dd7357`.
scope38.cjs audit, stage (nur Kopieren) und check grün. Unveränderte
übrige Vorlieferungen, Arbeitsstatus 79 geändert und 25 unversioniert,
HEAD `1b5107b12a1f9ff92a138f99c5e9dd6e240440ba`, Index SHA-256
`2db3b2ccdf94564724fee15156436ef78b14665660d3aa74433fdeac998f2bed`,
nichts vorgemerkt. Syntax 13 JS/MJS, Whitespace im Delta und neuen Dateien,
UTF-8, Konfliktmarker und Secretmuster geprüft. Test-Origin und künstliche
Schlüssel in Deno-Fixtures geprüft. Keine echten Zugangsdaten oder
persönlichen Gesundheitsdaten im Prüfumfang gefunden.

**Beantragte Grenze.** Ein initialer externer CodeRabbit-Review dieses
Stands. Vorher Freigabe mit Datum und Herkunft nachtragen, mit
GIT_OPTIONAL_LOCKS=0 aus der Projektwurzel `node "$q/scope38.cjs" check`
(q ist der oben genannte s5-Ordner). K5/K6 und EV-PRE-04 vor Übertragung.
Frische isolierte Kopie ohne Remote oder Hooks, eigener Index, ein rein
technischer Basiscommit der 21 Vorstände nur dort. 26 Nachstände auflegen,
die fünf neuen Pfade einzeln nur dort per Intent-to-add sichtbar machen.
Bytevergleich und exakte Git-Sichtbarkeit unter Windows und WSL.
Bei Abweichung vor dem Versand stoppen. Nach ATLAS ausschließlich
`coderabbit review --agent --uncommitted`. Auch unveränderter Kontext
innerhalb der 26 Dateien kann sichtbar werden. Übertragung nicht rückholbar.
Keine weiteren Diffs aus W1/W2, AGENTS, Dokumente, lokalen Prüfhelfer,
Protokolle, Bilder oder DB-Daten. Abschluss, reviewedFiles, Findings,
Disposition, betroffene Retests, Verbrauch und Rest belegen. Temporäre
Vormerkungen der Kopie gezielt entfernen, ursprünglichen Index und
Arbeitsbytes nachprüfen. Keine Freigabe für weitere Außenwirkung abgeleitet.

**28.12.2026 · G-CR erteilt.** Stephan im Chat für EX-04 laut obiger
Grenze einschließlich technischem Basiscommit nur in der isolierten Kopie.
S4-Belege übernommen, erneute fachliche Prüfungen nur bei Bedarf.

**EV-PRE-04-01 · 28.12.2026.** s5/scope38.cjs check und Gate-Sicherung
unverändert beim Einstieg. cr38 ohne Remote oder Hooks. Basiscommit
714211cb3455ebea2b7c6cf9ca733459630581e3 nur dort, 21 Dateien im
Commit bytegeprüft, 26 Nachstände, fünf eigene Intent-to-add. Windows
und WSL exakt 26/26, staged leer. Kanonischer Shim bytegleich zu tools,
CLI 1.20261221.1 und Auth bestätigt. Originalindex unverändert.

**EV-W-04-01 · 28.12.2026 · I.** CodeRabbit CLI in cr38 wie oben.
I/V/R/C 1/0/0/1 begonnen, Rest 0/1/1/2. Kein Doppelstart. Bei Unterbrechung
zuerst s5/reviewI.ndjson samt .start, .err und .exit prüfen. Nach Ende
cr38.cjs undo I aus Projektwurzel für die fünf Vormerkungen.

**I abgeschlossen.** Exit 0, complete/review_completed, Run-ID UNKNOWN,
reviewedFiles exakt 26/26, I/V/R/C Rest 0/1/1/2. Fünf eigene Vormerkungen
entfernt, Einträge, Flags, staged leer und Arbeitsbytes geprüft.
Ein finding major und acht unverified_finding. Kein weiterer Lauf gestartet.

**S4R-Nachtrag vor Korrektur F59.** Reproduziert in s5/f59-before.log.
Ein einzelner gespeicherter Bericht mit leerem Text blockiert jede
Neuerstellung. Nur in doctor und reports index.js den eindeutigen
Ersatzschlüssel ohne ungültigen Inhalt bereitstellen und nach bewusster
Bestätigung verwenden. Bei Mehrdeutigkeit oder Lesefehler gesperrt bleiben.
Nur diese zwei LF-Bindungen in tools/activity-current-sources.mjs ändern.
Vorstand scope38/after, kein Schemawechsel oder neuer Löschweg.
Gegenprobe nur für F59 einschließlich Konkurrenz und Dateibindungen.

**F59 · major, lokal P1 · behoben am 28.12.2026.** Natives Delta- und
Consumerreview am Schlüsselpfad Reports → Doctor → bestehende
previous-Prüfung in Edge und SQL33. Erst nach vollständigem Read einer
einzigen ungültigen Zeile mit passendem Subtyp, UUID und übertragbarem
Generationswert bleibt nur der Vergleichsschlüssel übrig. Kein ungültiger
Bericht in der Anzeige. Verständlicher Hinweis, vorhandene Aktion
„Neuer Bericht“, Ersatz erst nach Bestätigung. Kein Löschen, kein Umgehen
der Konfliktprüfung. Bei nicht eindeutiger Identität oder fehlgeschlagenem
Read bleibt die Erstellung gesperrt. Kein geänderter Pfad für gültige Daten.

**Gegenprobe F59 bestanden.** s5/test.cjs f59 wide mit isolierter
PWA, Originalhandler und eigener leer gestarteter DB wie EV-L-04.
f59-before.log und f59-after.log. Abbruch ohne Write, keine Ausgabe
des verworfenen Inhalts, bewusster Ersatz mit gleicher ID und Anlage,
konkurrierender neuerer Stand bleibt nach 409 erhalten. Mehrere
ungültige Zeilen und fehlende ID gesperrt. Zwei POSTs für zwei
Bestätigungen. Sechs Fixturetabellen danach leer, Stack f59, Netz und
temporärer Schlüssel entfernt. verifyWeb für aktualisierte LF-Bindungen
grün. Keine Wiederholung der S4-Matrix. Die Integration gilt für ihre
unveränderten Eingaben weiter, der neue Fehlerpfad ist separat belegt.

**Acht unbestätigte Hinweise, keine weiteren Issues.** Gegen die
tatsächlichen Consumer und vorhandenen Laufbelege geprüft, in Logreihenfolge.

1. doctor.css. doctorReportReload ist im HTML ein Geschwisterelement
   nach dem geschlossenen Header. Die Headerregel blendet es nicht aus.
2. api/reports.js und
3. api/system-comments.js. In core/http.js läuft der erste Transport
   vor der Prüfung des Wiederholungsbudgets. maxAttempts 0 und retry401
   false unterbinden Wiederholungen. HCR-055 belegt POST und GET.
4. api/system-comments.js. Der geschützte Aufrufer loadLatestRangeReport
   übergibt immer sichere Seitengröße und Offset, initial 0.
5. Edge index.ts. buildActivityReportPayload ersetzt mit replaceActivityCopy
   den Abschnitt und die Kurzzeile, einschließlich belegter Aktivität.
6. report-sources.ts. SQL12 definiert qty_per_slot als Ganzzahl 1–24.
   SQL33 projiziert genau diese Spalte, keine Bruchteile im Quellvertrag.
7. SQL33. Der SQL32-Schreiber verbietet ein zukünftiges Ende.
   Inkonsistente Importdaten dürfen keinen stillen Teilbericht erzeugen.
8. SQL33. Beide aufgerufenen Leser in SQL32 und SQL26 sind STABLE.
   Die Seiten bleiben in derselben Statement-Sicht.

**Reviewabschluss.** I begonnen und erfolgreich beendet. Kein V, R
oder weiterer Aufruf. Rest I/V/R/C 0/1/1/2. Der Pflichtumfang ist
vollständig geprüft. Für die begrenzte F59-Korrektur ist nach lokaler
Fehlerreproduktion, Gegenprobe und Consumerreview keine weitere externe
Verifikation erforderlich. I bezieht sich ausschließlich auf scope38,
F59 ist lokal nachgewiesen. Keine neue externe Freigabe abgeleitet.

## EV-R-04 vor A3

**28.12.2026 · Warten auf G-GERÄT und A3-Form.** Stand v38 nach F59,
26 Pfade in s5/post59.json und post59/. LF-Digest
`5f42a329d2aa732cd3335b9ac2528d522ef463a2d5eb2db14306d6c101d86189`.
Nur doctor/index.js, reports/index.js im doctor-stack sowie die zwei
Bindungen in tools/activity-current-sources.mjs weichen von I ab.
Vor Einstieg ab Projekt mit `node "$q/post59.cjs" check` prüfen.
Kein Rückgriff auf den pausierten Stand oder cr38 als Entwicklungsbasis.
Arbeitskopie uncommitted, HEAD und Originalindex unverändert.

Vorschlag für Stephan ist eine kurze Desktop-Abnahme von Verlauf und V3
und der eigentliche Arzttermin am Android-Tablet, HCR-058. Jeweils frische
isolierte Testfläche und rein synthetischer Stand 09.11.–20.12.2026.
s5/a3-seed.cjs ist für einen neuen leeren Stack vorbereitet, nur Syntax
geprüft. Vor dem Start nach Freigabe Hilfe, Origin und Isolation passend
zum vereinbarten Gerät binden. Bestehende ADB-Installation lokal vorhanden.
Kein Gerät geprüft. Erst dann gezielter Verbindungscheck und befristete
USB-Rückleitung eines freien Ports auf den lokalen Webserver. Keine
DB-Ports, Installation oder LAN-Freigabe. Bei fehlender Verbindung oder
Isolation stoppen und Abnahmeform besprechen. Keine Übernahme der früheren
Ausnahmen. Am Tablet lange offene Angabe lesen, Ereignis ändern, Stand
und bewusstes Ersetzen beurteilen, Einzelwerte öffnen. Nur eigene
Rückleitung, Profile, Server und Teststack danach entfernen und prüfen.
HCR-058 NOT_RUN, A3 offen. [EV-INT-04](#ev-int-04) um das persönliche
Ergebnis ergänzen. Kein G-LIVE.

## EV-PRE-04-02

**28.12.2026 · G-GERÄT nur Desktop.** Stephan legt im Chat ausdrücklich
alle Prüfungen für A3 auf Desktop fest. Inhalt im Vordergrund. Beurteilung
der Darstellung nach einem späteren Commit und Push. Keine Freigabe
für Commit, Push oder Veröffentlichung. HCR-058 Android NOT_RUN und
für A3 ausgenommen. Kein ADB, USB, Tablet oder anderes Gerät.
Das persönliche Urteil steht aus.

s5/post59.cjs check grün. v38 nach F59 laut EV-R-04 vor A3.
Ein frischer Desktop-Kontext mit eigenem Loopback-Origin und lokalem
Stack a3-desktop, nur synthetische Daten. Vorbereiteter Bericht aus
dem lokalen Handler. Einstieg gesperrt, Entsperrung durch Stephan.
Kein Zugriff auf sein reguläres Profil. Nur eigene Testdaten, Instanz,
Server, temporären Schlüssel und Profil danach entfernen.

## EV-W-04-02

28.12.2026 · Desktop-A3 gestartet. a3-seed.cjs im frischen internen
Stack a3-desktop. Gespeicherter Testbericht 09.11.–20.12.2026 mit
neun Abschnitten, drei Eigenangaben und 14 Aktivitätseinheiten.
Im ersten Testfenster hatte die alte A2-Starthilfe auch normale
Hub-Lesezugriffe als Fehler gezählt. Fenster geschlossen, kein Write.
Nur lokale Hilfe a3.cjs angepasst. owner2.log bestätigt frischen gesperrten
Start mit Worker v38 und ohne geschützten Berichtread beim Start.
Desktop Chromium 156.0.8078.4. Keine automatische Entsperrung.
Stephan beurteilt den Inhalt. Bei Fortsetzung erst owner2.log und
Fensterstatus prüfen. Kein Doppelstart. Nach Ende s5/a3-clean.cjs,
dann stack.ps1 a3-desktop stop nach ID-Prüfung. Urteil siehe Abschluss unten.

**28.12.2026 · A3 Desktop abgenommen.** Stephan nach eigener Lektüre
des Berichts in Chromium v38 nach F59 im Chat „Hab mir den Bericht angesehen,
passt für mich. Wir können weitermachen.“ Er begrenzte die Beobachtung auf
Desktop und den Inhalt. Keine Behauptung einer persönlichen Exportprüfung.
HCR-056 und HCR-057 belegen V3 technisch und im Bedienweg. Die Beurteilung
der Darstellung bleibt für später. HCR-058 Android NOT_RUN und ausgenommen.
Schließen nur des eigenen temporären Chromium-Fensters. owner2.log meldet
sechs Reads, keine Writes oder blockierten Abrufe. Sechs Fixturetabellen
leer, beide Instanzen, Netz und temporärer Schlüssel entfernt.

## EV-POST-04

**28.12.2026 · S5 und S6 DONE · W3 DONE · EEB DONE.**
[EX-04](EEB-EX-04%20%28DONE%29.md#resume-card) und [Gesamtabschluss](EEB-RW-01%20%28DONE%29.md#resume-card).
[Integration](#ev-int-04) aus [EX-01](#ev-post-01), [EX-02](#ev-post-02)
und [EX-03](#ev-post-03) auf v38. A1, A2 und A3 am Desktop. HCR-047,
052 und 058 Android jeweils ausdrücklich ausgenommen, NOT_RUN. Keine
produktive Prüfung. G-INHALT gilt für die zweite Leseprobe ohne abgeleitete
Nierenbewertung und mit Health Export V3 allein.

| Stand | Identität und Nachweis |
| --- | --- |
| Basis | Arbeitskopie auf 1b5107b12a1f9ff92a138f99c5e9dd6e240440ba, fremdes AGENTS geschützt. |
| [Review](#ev-cr-04) | I 26/26, I/V/R/C 1/0/0/1, Rest 0/1/1/2. F59 lokal erledigt, kein offener Pflichtzweck oder P0/P1. |
| EX-04 nach F59 | 26 Dateien, LF-SHA-256 `5f42a329d2aa732cd3335b9ac2528d522ef463a2d5eb2db14306d6c101d86189`, s5/post59.json. |
| EEB integriert | 72 geänderte oder neue Nicht-Markdown-Dateien gegenüber Basis einschließlich SQL, Backend, Tests und Tools. LF-SHA-256 `7ffde91f28d04f58f7d665c66eb6723c831d1011c7fcef2951d3e17b8274118e`. Je sortiertem Pfad UTF-8-Pfad, NUL, LF-Inhalt, NUL. |
| Sicherung | %LOCALAPPDATA%/MIDAS-EEB/EX04-20261228/s6 mit baseline.json, before/, after/ und post.json. Der Digest umfasst keine selbstreferenzielle Dokumentation. |

**Wirkung und Grenzen.** [Einzelwerte](../modules/Doctor%20View%20Module%20Overview.md)
schreiben über SQL31 und die vereinbarten Trainingspfade.
[Ereignisse](../modules/Medical%20Events%20Module%20Overview.md) schreiben
über SQL32. [Reports](../modules/Reports%20Module%20Overview.md) liest
die vollständige Auswahl unter Owner-RLS über SQL33 einschließlich SQL26
und erzeugt über midas-monthly-report nach Bestätigung einen Bericht.
Eine Korrektur, Rückstufung oder Löschung verändert keinen alten Text.
Aussagen zum Vergleich gelten nur für geprüfte Eingaben und Zeitpunkt.
Ungültige Daten oder konkurrierender Ersatz verhindern Teilberichte.
Änderungen an Projektion, Zeitfenstern, Rechten, Schlüsseln, Darstellung,
Transport, Worker oder Export invalidieren jeweils den betroffenen Anteil
der [lokalen Matrix](#ev-l-04-fortsetzung) und direkte Consumer.

**S6 und nächste Grenze.** README, zehn Modulverträge, Backend,
[SQL](../../sql/HOW_TO.md#arztbericht-im-lokalen-webstand-v38), [Recovery](../qa/runbooks/midas-minimal-recovery.md),
[HCR-053–058](../qa/health-capture-reports.md#arztbericht-und-integration)
und Unreleased synchronisiert. Frühere Archive nur bei Verweisen
umgehängt. Gemeinsame Standards und AGENTS unverändert. Kein neuer
Store, keine neue Toolchain. Stephan hat im Chat Commit und Push nach
S6 autorisiert. Ziel origin/eeb-v38 wegen der Pages-Bindung an main.
Übertragung anhand der Commit-ID auf GitHub prüfen. Kein G-LIVE.
Für den gesonderten Rollout zuerst Iststand und Sicherung abgleichen,
Altgenerator ausschließen, SQL19/26 prüfen, SQL31→32→33, Edge,
Webpaket und Worker. Beim Rückweg Writes sperren, kompatibles Web
mit Worker, dann Handler zurückwechseln, SQL33 erst ohne Consumer
entfernen. Vorhandene Berichte und Quelldaten erhalten.
