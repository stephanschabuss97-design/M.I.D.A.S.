# ZEIT-EX-01 – Incidents Push und Supabase-Zeitgeber

## Identität und Startkarte

- **EXECUTION · Owner und Dokumentationsowner Stephan · DONE / S6 / STOP.**
  12. Dezember 2026. [Parent ZEIT/W1][parent]. Prozess- und
  QA-Adoption, Dirty Boundary sowie Capability-Receipt stehen im Parent.
  Ausführbarer Freeze in S4R dokumentiert.
- **Lokale Lieferung.** Incidents erhält genau einen zuverlässigen Zeitgeber in
  Supabase und eine am Desktop nachvollziehbare Fälligkeits- und Zustellkette.
  R3 wegen SQL/ACL, Transport und produktivem Wechsel. Die Arbeitsgröße wird
  in S4R anhand der tatsächlich nötigen Deltas bestimmt.
  Vertiefter Review, Client-Einstellung `NOT_OBSERVABLE`. Nach Autorisierung
  autonom innerhalb grüner Gates bis S6. Endpunkt nach W1 und keine automatische
  Folgeaktivierung.
- **Lesepfad.** [AGENTS](../../AGENTS.md) → Parent/Entscheidungen → diese
  Startkarte und Resume → Status/Diff → Scopequellen und [Evidence][evidence].
  Bestehenden Doku-Diff und fremde Arbeit schützen. Eigene Preimages vor
  Mutation.

## Scope, Acceptance und Gates

- **Takt und Laufzeit** ·
  [.github/workflows/incidents-push.yml][github-workflows-incidents-push-yml],
  neue versionierte Cron-/Transport-/Rollback-Deltaartefakte nach
  [SQL-Vertrag](../../sql/HOW_TO.md). Bestehendes Cron nutzen. Transport,
  Extension- und SQL-Dateinamen sowie private Rollen und Betriebsablage an S4R
  binden.
- **Fachhandler und Aufrufvertrag** · [midas-incident-push][edge].
  Scheduler weiter mit eigenem benannten `apikey`, festem
  Ziel und festem Serverowner. `trigger=scheduler`, `mode=incidents`,
  `window=all` sowie Guards und Default-Payload kompatibel halten.
  Handleränderung für belegte Zuverlässigkeits-, Security- oder Diagnosefindings
  in Scope.
- **Direkte Modulpfade** · [Medikation][med], [Push][push],
  [Incidents](../../app/modules/incidents/index.js),
  [Push-App](../../app/modules/push/index.js),
  [Push-API](../../app/supabase/api/push.js),
  [Touchlog](../../app/modules/touchlog/index.js) und
  [Service Worker](../../public/sw/service-worker.js) einzeln am Pfad
  prüfen. App-, Abo-, Service-Worker- oder Suppression-Delta nur bei
  reproduziertem Fehler innerhalb der Zustellkette. Cache-/Asset-Stand gilt dann
  als betroffener Consumer.
- **Geschützter Fachvertrag** · Im Regelpfad ist ein gültiger lokaler Slot
  ohne bestätigten Eintrag offen. Der Remote-Handler hat zusätzlich einen
  Morgen-Fallback bei einer aktiven Medikation ohne gültige Slots. S1 klärt
  diesen Randfall gegen den lokalen Pfad und den Fachvertrag. Eine Änderung
  an der Fälligkeit braucht eine separate R3-Entscheidung. Die Eskalation
  kann ohne vorausgegangene Erinnerung erfolgen. Es gilt die höchste aktuell
  fällige Stufe. BP ab 20:00 Uhr bei vorhandenem Morgenwert und offenem
  Abendwert. Erinnerungstypen, Dosierung, Slot-Schema, Retention und die zwei
  Aufräumjobs sind geschützt. Die Android-Shell bleibt Widget-/Sync-Kontext.

**Acceptance.** Ein geplanter Tick löst die erwartete Fachprüfung zur
vereinbarten Wiener Zeit aus. Die implementierte Ergebnisanzeige unterscheidet
Leerlauf, fehlende Abos, vollständige oder teilweise Pushannahme, Fehler und
unbekannten Ausgang. Der Stopp- und Klärpfad für überlappende Aufrufe ist
geprüft. Je ein repräsentativer Medikations- und BP-Fall zeigt in Isolation
die Wirkung der neuen Auslösung. Ein Live-Lauf ohne fälligen Fall kann den
produktiven Termin belegen. Soweit möglich wird eine echte Desktop-
Notification beobachtet. Simulation, Pushannahme und sichtbare Anzeige
werden getrennt ausgewiesen. Android-Zustellung bleibt `NOT_RUN` und ist
kein Abschlussgate. S6 liefert Betriebsweg, Dokusync, Archiv und Postchecks.

- **G-EXEC-01** · Erteilt am 12. Dezember 2026. Stephan beauftragt S1–S6
  im abgegrenzten Scope mit lokalem S4 nach ausführbarem Freeze.
- **G-01-FACH** · Erteilt am 12. Dezember 2026. [ZEIT-D02][parent] enthält
  die Wiener Erst-/Zweitticks, die Anzeigegrenzen und den Umgang mit
  verpassten oder unklaren Läufen. Die BP-Regel gilt aus dem Bestand.
- **G-01-SQL-READ** · Erteilt am 12. Dezember 2026 unter der Bedingung eines
  abgeschlossenen S5-CodeRabbit-Nachweises. Der Scope umfasst die
  Laufzeit-/Logparameter, Cron-Metadaten der betroffenen Jobs, Extensions,
  den neuen Objektscope und Rollenrechte in reduzierter Ausgabe.
- **G-01-SQL-PROVISION** · Erteilt und ausgeführt am 12. Dezember 2026.
  Postcheck bestätigt genau einen inaktiven Job, null Läufe und die
  unveränderten Aufräumjobs. Cron-Pause/Aktivierung bleiben getrennt offen.
  G-01-VAULT entfällt, weil der bestehende Edge-Schlüsselstore genügt.
- **G-01-DEPLOY / G-01-GITHUB / G-01-CRON** · Erteilt und am 12. Dezember
  2026 in dieser Reihenfolge ausgeführt. Nur die zusätzliche Vermittlung
  wurde bereitgestellt. Der bisherige Workflow wurde deaktiviert und sein
  Drain geprüft, danach der Supabase-Job aktiviert. Für eine allfällige
  Cron-Pause oder einen Rückweg ist Rücksprache vereinbart. Die
  veröffentlichte Entfernung auf `main` braucht eine eigene Git-Autorisierung.
- **G-01-LIVE-PUSH** · Offen und nur bei Bedarf. Ein produktiver Desktop-
  Test-Push braucht eine eigene Freigabe und einen kontrollierten
  Empfängerscope. Der Modus `diagnostic` sendet tatsächlich und schreibt
  Diagnose-Metadaten. Lokale Fixtures brauchen keinen produktiven Push.

## Quellen, Baseline und Risiken

- EV-B01–B03 gelten für den datierten Bestand. [Push-QA][qa] sowie
  Modulverträge,
  [Serverauth](../../backend/supabase/functions/_shared/edge-auth.ts),
  [Backend](../../backend/README.md) und [Operatorzuordnung][operator] sind
  fokussiert gelesen für Scope und Planungsfragen. Lokaler Transport,
  Desktop-Runtime, zeitlicher Istpfad und neue Live-Bindung sind für Ausführung
  `INSUFFICIENT`. Neu abgleichen bei
  Function-/Guard-/Service-Worker-/Store-/Cron-Drift.
- **F01 Doppelversand und unbekannter Ausgang.** Edge liest Zustellstatus vor
  Send und schreibt nach Send. Cron-Serialisierung deckt nur einen Cron-Job ab
  und beweist nach HTTP-Timeout kein Ende der Edge-Ausführung. Aktiven Aufrufer,
  laufende Aufrufe und die zwei geplanten Ticks gemeinsam prüfen. Bei unklarer
  Wirkung auch überlappende Folgeticks aussetzen und den Fortsetzungsentscheid
  anhand privater, reduzierter Betriebsdaten treffen. Die Fehlerklassifikation
  muss trotz Timeout oder Abbruch beobachtbar bleiben.
- **F02 Fälligkeit und Desktop-Anzeige.** Zu spät gestartete Läufe können eine
  niedrigere Stufe oder den ganzen lokalen Tag verpassen. Abo, Pushdienst,
  Service Worker und Anzeige können auch bei fehlerfreiem Timer abweichen.
  Je Stufe getrennt beobachten und erst beim ersten belegten Bruch korrigieren.
- **F03 Schlüssel/Antworten.** Der vorhandene `INCIDENTS_PUSH_SECRET_KEY` gehört
  zum benannten Scheduler. Die Edge-Vermittlung verwendet den bereits
  injizierten Named-Key. Kein Wert in Crontext, Migration, SQL-Ausgabe oder
  Evidence. TLS, fester Host, Payload, Rechte, Secret-Lookup und Fehler-/
  Timeoutpfad in Isolation belegen. Supabase Free und vorhandene Aufräumjobs
  in der Betriebsgrenze miterfassen.
- **F04 Teilzustellung und fachliche Dedupe.** Der Handler erfasst einen
  Fachfall als zugestellt, sobald der Push bei mindestens einem Abo angenommen
  wurde. Damit kann ein erfolgreiches Abo am Desktop den späteren Versand an
  das fehlgeschlagene Zielgerät unterdrücken. Bei einem Delta an Dedupe oder
  Sendepfad den Zweitlauf mit angenommener und abgewiesener Zustellung
  isoliert prüfen. Ein pauschaler
  erneuter Versand an alle Geräte würde erfolgreiche Abos duplizieren.
  Transportannahme und nachfolgende Health-/Delivery-Writes separat bewerten.
- **F05 Zielbindung beim Redirect · P1.** Der direkte POST mit benanntem
  `apikey` folgt in `pgsql-http` 1.6.x Weiterleitungen. `pg_net` 0.19.5
  folgt ihnen ebenfalls und legt die Anfrageheader in der Queue ab.
  Der feste URL-String allein erfüllt F03 damit nicht. Die Entscheidung
  ZEIT-D01 verlagert die Verwendung des Schlüssels in die Vermittlung.
  [EV-S1-01][evidence]

## Phasen

- **S1** · `PASS` · Nativer Full Contract Review und Befunde in EV-S1-01.
  GitHub-Zustand, Function-Metadaten und lokale Verbraucher geprüft. Der
  produktive SQL-Preflight bleibt in S5 unter eigener Autorität.
- **S2** · `PASS` · ZEIT-D01 und ZEIT-D02 sind entschieden. Der native Full
  Contract Review bestätigt den zusätzlichen lokalen Vermittlungspfad und
  den bestehenden fachlichen Aufrufvertrag. [EV-S2-01][evidence]
- **S3** · `PASS` · Nativer Full Contract Review zu Zielbindung, Rollen,
  laufendem Tick, Timeout, Tick-Verfall, DST und Ergebnisreduktion. S4R
  bindet die daraus folgende Testmatrix. Hosted-ACL und Egress sind
  produktive Preflight-Grenzen. [EV-S3-01][evidence]
- **S4R** · `PASS` für den lokalen Scope · Die folgende eingefrorene
  Blockkarte ist der ausführbare lokale Auftrag. Produktive Wirkungen
  bleiben separat offen. [EV-FR01][evidence]
- **S4** · `PASS` · Scheduler-SQL, Rückbau, Edge-Vermittlung und
  Cutover-Runbook liegen nach Delta-/Consumerreview lokal vor.
- **S5** · `PASS` · Lokale Matrix und nativer Full
  Review abgeschlossen. CodeRabbit-Initialreview deckt sechs Dateien ab.
  Der einzige Befund ist behoben und der lokale TLS-Tick erneut grün.
  Stephan akzeptiert diese Deckung trotz offenem externen V-Nachweis.
  Der lesende EV-PRE01 und die inaktive Provisionierung sind geprüft.
  Relay-Deploy, GitHub-Pause mit Drain und Cron-Aktivierung sind erfolgt.
  EV-R01 belegt den 14:00-Termin mit Fachklasse `idle`. Stephan akzeptiert
  den lokalen Rückbau und den dokumentierten Rückweg als Abschlussgrenze.
  Der produktive Rücklauf bleibt `NOT_RUN`.
- **S6** · `PASS` · Modul-, Betriebs-, QA-, Operator- und SQL-Dokumentation
  sowie Changelog synchronisiert. Die Workflow-Stilllegung auf `main` und
  der eine aktive Supabase-Zeitgeber sind nachgeprüft. Archiv, Parent und
  gemeinsame Evidence verlinken auf die finalen Pfade. [EV-S601][evidence]

S1, S2, S3 und S4R schließen je mit nativem Full Contract Review und
Findingsdisposition. Die Details des Reviews und der Beweisstruktur stehen in
[BLUEPRINT][blueprint].

### S2 – entschiedener Takt und Transport

- Ein UTC-Cron mit Wiener Fensterauswertung führt pro lokalem Tag höchstens
  die 16 freigegebenen Fachaufrufe aus. Der Soll-/Ist-Vergleich erkennt auch
  vollständig ausgebliebene Ticks. Sommer-/Winterzeit folgen
  `Europe/Vienna`. Ein überfälliger historischer Tick wird ausgelassen.
- Der Auftrag verfolgt je einen synthetischen Medikations- und BP-Fall vom
  neuen Aufrufer bis zum Fachentscheid. Der Status unterscheidet Leerlauf,
  fehlende Abos, vollständige und teilweise Pushannahme, Fehler und
  unbekannten Ausgang. Ein neues Ergebnis-Mapping muss Widersprüche aus
  Pushannahme und nachfolgender Persistierung als unklar erfassen. Der
  bestehende Fach-Dedupe kann eine später nötige Zustellung an ein zuvor
  gescheitertes Zielabo weiterhin unterdrücken. Ein gezielter neuer Versand
  braucht eine überprüfte Identität und ein haltbares Ergebnis je Abo.
- Die geprüfte Desktop-Kette unterscheidet die Fachentscheidung, die
  Annahme durch den Transport, den Aufruf von `showNotification` und eine
  sichtbare Systemnotification. Das Windows-Anzeigeorakel braucht ein
  isoliertes Browserprofil und die tatsächlich beobachtete Anzeige.
- Stephan hat unter ZEIT-D01 die lokale Edge-Vermittlung freigegeben.
  Der Cron-Request trägt nur eine kurzlebige Freigabe für einen konkreten
  Tick. Die Vermittlung beansprucht ihn einmalig und nutzt den bereits
  benannten Schlüssel im eigenen Supabase-Projekt am festen Incidents-
  Endpunkt. Sie bricht bei Redirects ab und schreibt reduzierte Statusdaten
  zurück. Ein unklarer begonnener Aufruf sperrt spätere Fachaufrufe bis zur
  belegten Disposition. Der bestehende Fachhandler und seine Abo-Dedupe
  bleiben im Vertrag. Ein zusätzlicher Vault-Eintrag entfällt bei diesem
  Architekturentscheid.

### S4R – ausführbarer lokaler Freeze

- **S4.1 SQL.** `sql/28_Incidents_Push_Scheduler.sql`,
  `sql/28_Incidents_Push_Scheduler_Rollback.sql`. Ein inaktiver Job
  `midas-incidents-push`, UTC plus Wiener Sollminuten, nur intern sichtbares
  Laufregister, `postgres` für Cron und zwei explizite RPCs nur für
  `service_role`. Ein zufälliger Einmaltoken ist maximal 90 Sekunden gültig.
  Nur sein SHA-256 liegt dauerhaft vor und wird bei Abschluss entfernt.
  Ein begonnener unklarer Lauf bleibt gesperrt. `http` darf im privaten
  Schema nur die Einmalfreigabe als Bearer übertragen. Timeout 35 Sekunden
  insgesamt und 3 Sekunden für Verbindungsaufbau. Kein Secret in Vault,
  Crontext, persistierten Headern oder Ergebnissen.
- **S4.2 Vermittlung.** `backend/supabase/functions/midas-incidents-scheduler/`
  mit `index.ts` und `index_test.ts`, dazu der einzelne Slug in
  `backend/supabase/config.toml`. Guard prüft Form, Laufanspruch und
  festes Projekt. Die beiden RPCs und der bestehende Incidents-Consumer
  erhalten feste Pfade ohne Redirects; der Incidents-POST nutzt das
  unveränderte Scheduler-Payload. Budgets: je 5 Sekunden RPC,
  20 Sekunden Fachaufruf. Der bestehende namentliche Schlüssel kommt
  ausschließlich aus `SUPABASE_SECRET_KEYS`. Lokale Fixtures verwenden
  Ersatzwerte. Fachhandler, On-App-Flows und Worker werden gelesen und als
  direkte Consumer gezielt geprüft.
- **S4.3 Betrieb.** `docs/qa/runbooks/incidents-scheduler-cutover.md`.
  Exakte Pre-/Postconditions für Provisionierung, Drain, Umschaltung und
  Rückweg. Der alte Workflow bleibt bis zur freigegebenen Stilllegung der
  Rückweg. EX01-T01/T02 nutzen Wegwerfdatenbank und lokale HTTPS-/Deno-
  Adapter. EX01-T03 prüft Teilannahme und unklare Writegrenzen. EX01-T05
  nutzt nur das kontrollierte Desktop-Orakel. EX01-T04 bleibt live-gated.
  Produktive GitHub- und Supabase-Oberflächen bleiben vor S5 unangetastet.

### S4 – Umsetzung und Zwischenpostconditions

1. **S4.1 Betriebsbasis und Scheduler.** SQL 28 und Rückbau sind angelegt.
   Die Provisionierung erstellt den Einzeljob inaktiv. Ablauf und Sperre
   sind in einer privaten Tabelle prüfbar.
2. **S4.2 Vermittlung und Pushkette.** Die neue Edge-Grenze und Deno-Fixtures
   sind angelegt. Der bestehende Fachhandler und der Root-Worker sind die
   direkten Consumer. Am App- und Fachcode war kein Delta für den neuen
   Takt und die Ergebnisreduktion erforderlich.
3. **S4.3 Umschalt- und Rückweg.** Das neue Cutover-Runbook beschreibt
   Preimage, getrennte Freigaben, Drain, Umschaltung, Betriebsprüfung und
   Rückweg. Der bisherige Workflow bleibt als Preimage verfügbar.

### S5 – Gezielte Prüfungen und produktive Abnahme

- **EX01-T01 · Neuer Zeitplan und direkter Handler-Consumer.** Die
  konfigurierte Erst-/Zweittick-Liste für Sommer und Winter kompakt gegen
  Wiener Sollzeiten und Tagesgrenze prüfen. Mit je einem synthetischen
  Medikations- und BP-Fall zeigen, dass der neue Caller die vorgesehene
  Bewertung erreicht. Weitere Fachfälle nur bei Änderung ihrer Regeln.
- **EX01-T02 · Neuer Aufrufer und Betriebsbefund.** Lokal mit Stub genau
  einen Job, Pause, festen Ziel-/Headervertrag und sichere Rechte der neu
  eingeführten Aufrufgrenze prüfen. Für neue Fehlerbehandlung einen
  Timeout mit unklarem Ausgang nachstellen. Daraus muss die sichere
  Disposition für einen folgenden Tick erkennbar werden. Ein bestehender
  Secret-Store oder der allgemeine Auth-Stack erhält dadurch keine Matrix.
- **EX01-T03 · Bedingt für geändertes Ergebnis-Mapping oder Pushkette.**
  Ein gemischtes `sent` mit fehlgeschlagenem Abo muss bei neuem Mapping als
  Teilzustellung erkennbar sein. Dedupe und lokaler Fallback nur erneut
  prüfen, wenn der jeweilige Mechanismus geändert wird. Ein veränderter
  Touchlog-Consumer wird am Desktop mit Fixture sichtbar geprüft.
- **EX01-T04 · Produktiver Terminnachweis.** Nach Freigabe einen echten
  Supabase-Tick anhand reduzierter Betriebsdaten bis zum fachlichen
  Ergebnis verfolgen. Termin, HTTP und Ergebnisklasse müssen zuordenbar
  sein. Bei legitimer Nichtfälligkeit gilt die isolierte Fachprobe für
  den Zustellentscheid. Ein Testpush hat eine eigene Aussagegrenze.
- **EX01-T05 · Desktop-Beobachtung, soweit verfügbar.** Den geänderten
  Browser-/Service-Worker-Pfad im kontrollierten Desktop-Profil mit
  synthetischer Nachricht prüfen. Eine echte Desktop-Systemnotification
  separat als Sichtbeobachtung erfassen, wenn der sichere Testpfad sie
  zulässt. Ein produktiver Test-Push folgt bei Bedarf G-01-LIVE-PUSH.
  Falls nur eine isolierte Browserprüfung möglich ist, ist die echte
  Anzeige separat `NOT_RUN` oder bei einem fehlenden Pflichtorakel der
  geänderten Desktop-Fläche `GAP`. Android bleibt `NOT_RUN`.

Die auftragsbezogenen Prüfnachweise stehen in der gemeinsamen Evidence.
Dauerhafte Fälle behalten ihre kanonischen MIDAS-IDs. PT-010 enthält den
neuen Zeitgebervertrag. Neue wiederverwendbare Aussagen werden nach
[MIDAS-QA-Schema](../qa/README.md#testfallschema) ergänzt. Für geänderten
Edge-Source sind `deno check` und betroffene Deno-Tests nötig. Vor produktiver
Wirkung CodeRabbit in S5 wie durch BLUEPRINT vorgesehen. Versuchsbuch und
Soll-/Ist-Dateimengen in EV-CR01. Keine alte Reviewdeckung aus der Planerteilung
ableiten.

**Produktivfolge.** Günstiger Ziel-/Postimage-Precheck und datensparsamer
Baselineabgleich. Nach getrennten Freigaben Transport deaktiviert
provisionieren und die zusätzliche Vermittlung bereitstellen. Supabase erst
nach bestätigter GitHub-Pause und Ende laufender Aufrufe aktivieren.
Terminnachweis und Desktop-Beobachtung getrennt erfassen. Nach Abnahme die
versionierte Stilllegung gemäß Parent auf `main` prüfen. Solange die
Veröffentlichung offen ist, bleibt der alte Workflow deaktiviert.

## Rückweg und Resume

Bei unklarem Ausgang, Schlüssel-/Rollenbruch, ungeplantem Doppelaufruf oder
Zeit-/Wirkungsabweichung den neuen Job nach genehmigtem Rückweg pausieren und
gestartete Aufrufe klären. Altes GitHub-Preimage nur für diesen Job
zurückführen. Enthält der Rückweg einen Caller mit ungekürzter Antwort,
braucht diese Wirkung eine explizite Entscheidung. Verlässlichkeit erst nach
einem tatsächlichen Zeitplanlauf bestätigen. Auslöselücke offen dokumentieren.
Eine isolierte Testfixture bleibt außerhalb des Produktionsbestands.
Gemeinsame Erweiterung oder Stores nur
zurückbauen, wenn eigener Scope und fehlende fremde Abhängigkeiten geprüft sind.

**Endpunkt.** ZEIT-EX-01 ist abgeschlossen. Der produktive Rückweg steht im
[Runbook](../qa/runbooks/incidents-scheduler-cutover.md). Ein geplanter
GitHub-Lauf nach Wiederherstellung bleibt `NOT_RUN`. ZEIT-EX-02 erfordert
einen eigenen Auftrag.

[parent]: <MIDAS Zeitjobs Rolling Wave Roadmap (DONE).md>
[evidence]: <MIDAS Zeitjobs Evidence (DONE).md>
[blueprint]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md
[operator]: <../reference/supabase/MIDAS Supabase Operator Key and Store Map.md>
[edge]: ../../backend/supabase/functions/midas-incident-push/index.ts
[push]: <../modules/Push Module Overview.md>
[med]: <../modules/Medication Module Overview.md>
[qa]: ../qa/push-trendpilot.md

[github-workflows-incidents-push-yml]: https://github.com/stephanschabuss97-design/M.I.D.A.S./blob/893da8590611c9f1cd14bf5fdae290eaae02f53c/.github/workflows/incidents-push.yml
