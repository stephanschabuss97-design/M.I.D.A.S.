# MIDAS Zeitjobs – gemeinsame Evidence

Status **DONE / S6 / STOP** · 12. Dezember 2026 · Owner Stephan.
[Rolling Wave][parent] · [EX-01][ex01] · [EX-02][ex02] · [EX-03][ex03]

Diese Datei führt die gemeinsame Baseline und die einmaligen Nachweise je Job.
Jeweilige Execution besitzt Gate-Entscheidung, Wirkung und Ergebnis. Die Datei
enthält keine Schlüssel, Tokens, Owner-IDs, Gesundheitswerte,
Subscription-Daten, Rohantworten oder Rohlogs. Strategie, Rolling Wave,
W1 bis W3 und diese gemeinsame Evidence liegen nach Gesamt-S6 im Archiv.

## Planungsbaseline

- **EV-B01 · GitHub**
  - Lesender Abgleich am 12. Dezember 2026. Lokales HEAD und GitHub-`main`
    zeigen identisch auf `893da8590611c9f1cd14bf5fdae290eaae02f53c`.
    Öffentliches Repo, drei aktive Zeitworkflows, Pages aktiv. Incidents am
    10./11. Dezember Wiener Zeit zwei sichtbare Runs bei 52 Sollticks. Protein
    am 11. Dezember 17:00 statt 02:00 Uhr Wien. Trendpilot hat sechs sichtbare
    erfolgreiche Terminläufe bis 8. Dezember, der letzte um 12:39 statt 02:00
    Uhr Wien.
  - Nur Run-/Repo-Metadaten. Belegt weder die genaue Ursache von
    Verzögerung/fehlenden Runs noch Verarbeitung/Zustellung. Aktive Quelle und
    letzten Lauf bei S1/S5 je Job neu prüfen. [Incidents][incidents] ·
    [Protein][protein] · [Trendpilot][trendpilot]
- **EV-B02 · Live Supabase**
  - Connected-Read am 12. Dezember 2026. Bestehendes Projekt aktiv, Tarif Free.
    `pg_cron` 1.6.4 und Vault 0.3.1 installiert. `http` 1.6 und `pg_net` 0.19.5
    als installierbare Versionen angeboten, beide laut Metadaten uninstalliert.
    Acht Edge Functions aktiv. Zielversionen Incidents 32, Protein 37,
    Trendpilot 37, bei allen drei Gateway-JWT-Prüfung aus und eigene
    Handler-Guards im Repo.
  - Metadaten allein belegen weder Gleichheit aller Hilfsdateien noch aktuellen
    Rollen-/Secret-/Transport- oder Funktionsnachweis. Die
    Functions-Identitätsangabe vom 8. Dezember bleibt historische Teildeckung.
    Bei Standwechsel zielgerichtet revidieren.
- **EV-B03 · Cron und Fachbestand**
  - Arbeitsauftrag vom 8. Dezember und lokaler Source. Im Arbeitsauftrag zwei
    aktive Cron-Aufräumjobs, keine geplanten Jobs für die drei Kandidaten. Repo
    bestätigt `midas-medication-retention-daily` mit `15 3 * * *` und
    `midas-push-hygiene-weekly` mit `45 3 * * 0`. Der aktuelle Stand enthält
    dieselben drei saisonabhängig wirksamen UTC-Workflow-Pläne wie im Entwurf.
  - Aktueller Cron-Katalog und `cron.timezone` sind für den Wechsel noch
    offen. ACL und Ziel-/Credential-Bindung nur für die neu eingeführten
    Aufrufer prüfen. Produktiver SQL-Preflight nach
    [MIDAS-Betriebsgrenzen][midas-betriebsgrenzen].
    [Tägliche Retention](../../sql/17_Medication_Retention.sql) ·
    [Push-Hygiene](../../sql/18_Push_Data_Hygiene.sql)

## EV-P01 – Nativer Planreview

`PASS` für die Planlieferung vom 12. Dezember 2026. Nativer Review im
Autorengespräch mit Lesedurchgang aus Startkarte, G-EXEC und S1 für jeden
Auftrag. Geprüft sind Scope, R3-Freigaben, Zeitbezug, Daten-/Secretgrenzen,
fachliche Beobachtung, Rückweg und die Ausführungssperren der Folgewellen.
Der zweite Contract Review auf ausdrücklichen Ownerauftrag hat jede der sechs
Dateien gegen die bindenden Quellen und die direkten Nachbardokumente geprüft.
Die folgenden Planfindings sind in den jeweiligen Dokumenten behoben.

- **CR-P01 · Strategie und Rolling Wave.** Das Betriebsmodell unterscheidet
  unbekannten Aufrufausgang von einem verpassten Tick. Auch ein regulärer
  Folgetick kann überlappen. Remote-Deaktivierung, laufende Aufrufe und
  Veröffentlichung der versionierten Stilllegung auf `main` sind getrennte
  Schritte. Ein Git-Pass entsteht erst durch den tatsächlichen Postcheck.
  [GitHub zum Deaktivieren][gh-disable] · [pg_cron zur Ausführung][pg-cron]
- **CR-P02 · EX-01.** Der Morgen-Fallback ohne gültige Slots ist als
  zu klärender Bestand aufgenommen. Teilannahme kann die Dedupe setzen,
  obwohl das Zielabo scheitert. Das Review hat die Unterdrückung im Source
  eingegrenzt. Der Laufzeitnachweis bleibt offen. Der aktuelle Umfang der
  EX01-Checks folgt ZEIT-D04.
- **CR-P03 · EX-02.** Der lokale App-Nachweis und der echte Wochenlauf
  sind getrennt. Profilwrites, legitimer Skip und mögliche Kollisionen mit
  einem App-Refresh haben eigene Nachweise und Grenzen.
- **CR-P04 · EX-03.** Eine leere Eventliste ist mit State-Schreibwirkung
  vereinbar. Das neue Ergebnis-Mapping muss diese Aussagegrenze wahren.
  Der produktive Wochenlauf und Betriebsabgleich behalten eigene Evidence.
- **CR-P05 · alle drei Executions.** Der lokale Freeze fixiert Deltas und
  erwartete Live-Postconditions. Das aktuelle Live-Preimage wird unter
  tatsächlicher Autorisierung erhoben und vor der Wirkung überprüft.
  Ein früher benötigter Live-Read ist nur für seine konkrete Frage
  autorisierbar. Der Denkraum liefert Planung und Prompt. Der Ausführungsstart
  braucht einen ausdrücklichen Auftrag im zuständigen Chat.
- **CR-P06 · ZEIT-D04.** Stephan hat den technischen Abnahmepfad auf
  Desktop und Isolation begrenzt. Android bleibt `NOT_RUN`. Nach
  Delta-Review wurden pauschale Läufe zu Auth, Speicherpfaden,
  Fachvarianten, Activity, ACK und Konkurrenz aus den Pflichtprüfungen
  entfernt. Wenn einer dieser Verträge selbst geändert wird, folgt
  nur der dafür nötige Test. Der neue Ziel-/Aufrufvertrag und der
  echte Terminlauf je Job bleiben Teil der Abnahme.

Markdownlint CLI 0.23.2, lokale Pfade und Anker, UTF-8/Whitespace sowie
`git diff --check` sind bestanden. Die vorbestehenden Diffs und der
Staging-Stand stimmen mit dem Eingang überein. CodeRabbit ist für die
Planlieferung `NOT_REQUIRED` und für die späteren Code-Executions in S5
vorgesehen. Offene Zeitentscheidungen, Readiness und Produktivgates stehen in
den Executions.

## EV-S1-01 – Bestandsabgleich für EX-01

- **Identität und Grenze.** 12. Dezember 2026, `HEAD`, `origin/main` und
  abgefragtes GitHub-`main` auf `893da8590611c9f1cd14bf5fdae290eaae02f53c`.
  Der Index war leer, 13 vorbestehende geänderte Doku-/Vertragsdateien waren
  geschützt, sechs Zeitjob-Planungsdateien ungetrackt. Die drei eigenen
  Doku-Preimages sind bytegleich außerhalb des Repos gesichert.
- **Zeitgeber und Ziel.** GitHub-Metadaten zeigen den Incidents-Workflow aktiv.
  Jüngster sichtbarer Terminlauf `48913480021` startete am 12. Dezember um
  02:32 Uhr Wien, außerhalb der Sollfenster, und war auf Jobebene grün.
  Der Workflow sendet an den festen MIDAS-Endpunkt mit benanntem `apikey`,
  hat zwei manuelle Dispatch-Modi und schreibt die ungekürzte Antwort.
  Supabase bestätigt Incidents v32, `ACTIVE`, `verify_jwt=false`. Der Bundle-
  Abruf liefert exakt `index.ts`, `request-contract.ts` und `_shared/edge-auth.ts`
  mit identischem Text zum lokalen Source. Remote-Bundle-SHA-256
  `2bbc67a2b55061568f8d563fb5063502aff8f06b8aa94ddee20b62d5702d3bbc`.
  Cron-Katalog und `cron.timezone` bleiben Teil von EV-PRE01.
  [Letzter Lauf][incidents-last]
- **Fachkette.** `med_list_v2` liefert beim fehlenden gültigen Tagesplan
  eine leere Slotliste mit `state=null`. Der lokale Incident-Pfad setzt
  dann Morgen offen, weil keine offene Abschnittszuordnung vorliegt und die
  Medikation nicht `done` ist. Remote setzt Morgen offen, wenn mindestens
  ein aktiver Medikamenteneintrag am Wiener Tag keinen datumsaktiven Slot
  mit ID hat. Ein Slot mit unbekanntem Typ zählt dort bereits vor der
  Typprüfung zur Medikamentenabdeckung. Beide Fallbacks bleiben als bestehende
  Fachwirkung dokumentiert. Eine Änderung braucht eine eigene R3-Entscheidung.
  Die höchste fällige Medikationsstufe und der BP-Abendfall bei vorhandenem
  Morgenwert sind im lokalen und entfernten Source abgeglichen.
- **F04 · P1 für die Ergebnisklasse.** Eine Transportannahme kann nach dem
  Delivery-Upsert die erneute Zustellung desselben Typs und derselben Stufe
  am selben Tag verhindern, auch bei einem gescheiterten Zielabo. Die
  Antwort kann bereits `sent` und Fehler enthalten. Eine Health-Schreibpanne
  kann zudem auf eine Transportannahme folgen. Die neue Auswertung braucht
  deshalb einen gezielten Mischfall und eine defensive Klasse für einen
  widersprüchlichen Ausgang. Abo-Dedupe und Wiederholstrategie sind ein
  getrenntes Zuverlässigkeitsfinding. Reproduktion nach Freeze für das
  tatsächlich geänderte Mapping.
- **Desktop-Kette.** `app/core/pwa.js` registriert den Worker im Repo-Root.
  `public/sw/service-worker.js` bezeichnet sich selbst als inaktiv.
  `AppModules.push` besitzt PushManager, Aboabgleich und die Health-basierte
  Suppression. Touchlog rendert deren Status. `app/supabase/api/push.js`
  synchronisiert ausstehende Health-Einträge und ist kein Consumer des
  Web-Push-Abos. In S1 bestätigt ist die Source-Route, eine Browseranzeige
  oder Pushdienstannahme ist daraus nicht ableitbar.
- **F05 · P1 für die Zielbindung.** Versionierte Quellen zeigen, dass
  `pgsql-http` 1.6.0 und 1.6.1 bei POST bis zu fünf Weiterleitungen verfolgen.
  libcurl schützt eigene Header wie `apikey` dabei nicht vor Weitergabe.
  `pg_net` 0.19.5 folgt ebenfalls Weiterleitungen und legt Header in der
  Requestqueue ab. Der direkte Schlüsseltransport bleibt offen für eine
  andere, belegte Zielbindung. [http 1.6.0][http-source] ·
  [http 1.6.1][http-source-patch] · [libcurl][curl-redirect] ·
  [pg_net 0.19.5][pg-net-source] · [Supabase-ACL-Grenze][net-acl]
- **Capability-Receipt.** Git/GitHub und Supabase-Connector für die
  genannten Metadaten `AVAILABLE_VERIFIED`. Docker Desktop wurde für den
  lokalen Preflight gestartet, Linux-Daemon ohne laufende Container geprüft.
  Das vorhandene Supabase-Image `17.6.1.143` enthält HTTP 1.6.1 (SQL-Version
  1.6), pg_cron 1.6.4 und Vault 0.3.1. Das installierte HTTP-Modul bietet
  Timeout und TLS-Verifikation an. Redirect-Optionen fehlen im Symboltext
  der konfigurierbaren Optionen. Kein Beleg für den Hosted-Build. Deno 2.9.7
  und Node 26.12.0 verfügbar, Chromium-Payload für Playwright 1.64.1 vorhanden.
  Lokaler Funktions-/Browsertest bleibt nach S4R. Android `NOT_RUN`.
- **Nativer Full Contract Review S1 · PASS.** Abgeglichen sind Autorität,
  tatsächliche Caller-/Modulroute, Fälligkeit, Dedupe, Privacy, sichere
  Zielbindung und Trennung der Beobachtungsebenen. F05 blockiert S2 am
  Transportentscheid. Kein produktiver SQL-Read und kein Aufruf der Function.

## EV-S2-01 – Fachgate und Transportentscheid für EX-01

- **G-01-FACH · PASS.** Stephan hat den in ZEIT-D02 eingetragenen Vorschlag
  am 12. Dezember 2026 freigegeben. Wiener Takt, Anzeigegrenzen und sichere
  Disposition bei fehlendem Ersttick oder unklarem Aufrufausgang sind festgelegt.
- **ZEIT-D01 · PASS für lokale Architekturentscheidung.** Die direkte
  POST-Zielbindung mit echtem `apikey`
  scheitert am Redirect-Befund F05. Zur Entscheidung liegt eine separate
  Supabase-Edge-Vermittlung vor. Der Cron-Request enthält nur eine kurzlebige
  Einmalfreigabe. Der existierende Schlüssel kommt erst beim festen Aufruf
  aus der Vermittlung zum Einsatz. Rückmeldungen zum Tick enthalten nur
  reduzierte Betriebsdaten. Stephan hat am 12. Dezember die Vermittlung
  ausdrücklich für lokale Ausarbeitung und Umsetzung nach Freeze freigegeben.
- **Nativer Full Contract Review S2 · PASS.** Takt, Zielbindung,
  Ergebnisgrenzen, bestehender Fachvertrag und einzeln reservierte
  produktive Freigaben sind konsistent. Die Quelle des wiederverwendeten
  Schlüssels bleibt die Edge-Keymap des Projekts.

## EV-S3-01 – Risiken und Prüfgrenzen für EX-01

- `pgsql-http` dient nur dem Aufwecken. Der kurzlebige Bearer beansprucht
  atomar genau einen in der eigenen Datenbank freigegebenen Termin. Die
  SQL-Antwort des Aufweckens ist kein Fachabschluss. Die Vermittlung schreibt
  den Status über einen nach Projekt und Rolle beschränkten Rückkanal.
- Ein abgelaufener unbeanspruchter Tick erzeugt keinen Fachaufruf. Ein
  beanspruchter Tick mit unbekannter Wirkung bleibt blockierend, auch nach
  Abbruch oder Neustart. Freigabe nach Drain und belegter Disposition.
  Eine Kopie der Datenbank oder ein Redirect kann keinen dauerhaften
  Scheduler-Schlüssel über den Cron-Client erhalten.
- Rollback beginnt mit Pause, Ablauf noch nicht beanspruchter Ticks und
  Ende begonnener Aufrufe. GitHub wird erst danach freigegeben und am
  geplanten Lauf geprüft. Keine historischen Dispatchs nachspielen.
- **Nativer Full Contract Review S3 · PASS.** T01 bis T03 decken die
  neu eingeführten Aufruf-, Rollen-, Uhrzeit- und Ergebnisgrenzen ab. Die
  produktive Rollen-/Netz- und Zielbestätigung bleibt bei EV-PRE01. Das
  bekannte abonnementübergreifende Dedupe-Risiko bleibt offen.

## EV-FR01 – Lokaler ausführbarer Freeze für EX-01

- **PASS, 12. Dezember 2026.** Nativer Full Contract Review S4R gegen S1–S3
  und die lokale Blockkarte. G-EXEC-01, G-01-FACH und die lokale
  ZEIT-D01-Entscheidung sind erteilt. Externe Wirkungen bleiben offen.
- Umfang **large** wegen SQL, neuer Aufrufgrenze, Termintest, externem
  Review und getrennten Produktivgates. Ownerbriefing im Auftrag vor S4.
  Lokale Werkzeuge und Image aus EV-S1-01. Config und Workflow zusätzlich
  bytegleich gesichert. Die produktive Bereitschaft wird in S5 geprüft.

## EV-S1-02 – Bestandsabgleich für EX-02

- **Nativer Full Contract Review S1, PASS.** Am 12. Dezember 2026 zeigen
  HEAD, `origin/main` und GitHub `main` auf
  `fdd11807a22c69102dbb33b4650eadb426ffedc5`. Der Protein-Workflow ist
  aktiv und auf diesem Stand unverändert. Letzter sichtbarer Terminlauf
  startete am 11. Dezember um 17:00 Uhr Wien. Das Run-Metadatum trägt
  keinen fachlichen Write- oder Drainnachweis.
- **Gültigkeitsprüfung W1.** EV-L01, EV-W01 und EV-R01 belegen denselben
  SQL-HTTP-Wake, flüchtigen Bearer, Claim vor Fachaufruf und reduzierten
  Finish. Die dafür relevanten W1-Dateien sind identisch. Für Protein sind
  HTTP-Extension und Rollen im tatsächlichen SQL-Ziel vor Nutzung,
  Protein-App-/Edge-Identität am betroffenen Vertrag und die getrennten
  Bindungen nachzuweisen. Produktionsreads sind EV-PRE02 vorbehalten.
- **Direkte Consumer.** Körpergewicht nutzt den Body-Save-Recompute,
  Activity V2 den separaten Refresh nach bestätigter Mutation. Der Hub
  projiziert gespeicherte Werte. Kein Consumer dieser Pfade wird geändert.
  EV-C4-L03 in der [C4 Evidence][c4] trägt den isolierten
  Scheduler-Schreibpfad. Handler und SQL27 sind gegenüber diesem
  Projektstand im Schreibpfad identisch. Hub und Activity-Controller
  haben spätere Änderungen. Ihr aktueller Protein-Einstieg wurde gezielt
  gelesen. C4 belegt deren historische Ausführung, kein aktuelles UI-Postimage.
- **Read-Abdeckung:** `FOCUSED_COMPLETE` für Produkt/R3, Protein, Supabase,
  QA und Betrieb sowie W1-Übertragbarkeit. `SUFFICIENT` für den lokalen
  Entwurf. Keine Live-SQL- oder Secretprüfung. GitHub- und Git-Nachweis
  `AVAILABLE_VERIFIED` für diese Metadaten.

## EV-S2-02 – Fachgate und Zielvertrag

- **Nativer Full Contract Review S2, PASS.** G-02-ZEIT erteilt. Freitags um
  02:00 Uhr `Europe/Vienna`. Ein Job mit `0 0,1 * * 5`, der ausschließlich
  zur fälligen Wiener Stunde ein Register und einen Wake erzeugt. Freitag
  bleibt in Winter- und Sommerzeit derselbe lokale Ausführungstag. Der
  bestehende gewicht-/Activity-bezogene Berechnungstag bleibt beim Handler.
  Verpasste Läufe sind über Soll/Ist erkennbar, ohne Nachholen.
- **Identitäten.** Fester SQL-Wake auf `midas-protein-scheduler`, separat
  begrenzte Claim-/Finish-RPCs, fester HTTPS-Pfad `midas-protein-targets`
  und exakt `{"trigger":"scheduler"}`. Der bestehende Fachhandler gleicht
  `PROTEIN_TARGETS_USER_ID` weiterhin mit `MIDAS_OWNER_USER_ID` ab. Der
  vorhandene Map-Name `protein_targets_scheduler` entspricht dem bisherigen
  `PROTEIN_TARGETS_SECRET_KEY` und wird nur als `apikey` des Fachhandlers
  verwendet. Zwei feste PostgREST-RPCs verwenden den bestehenden
  projektspezifischen Map-Eintrag `default` ausschließlich in der
  Vermittlung. Verfügbarkeit und Bindung beider Namen sind produktiv
  wertfrei zu belegen. Lokal genügen synthetische Einträge. SQL erzeugt
  ausschließlich einen kurzlebigen Bearer und speichert dessen Hash.
- **Statusvertrag.** `updated` ist der bestätigte nicht trockene Erfolg
  des bestehenden Update-Zweigs. `unchanged` ist der Cooldown-Skip
  `cooldown_unchanged`. `inputs_unavailable` kennzeichnet schützende
  200-Skips beziehungsweise eindeutig erkannte fehlende Eingaben mit
  Fehlerstatus. `error` steht für belegtes frühes Scheitern. Unbekannte
  Form, Gatewayfehler und unklarer Writeausgang werden `unknown`.
  Betriebsdaten enthalten blo? Zustand, erlaubten HTTP-Status und Zeiten.

## EV-S3-02 – Risiken und Rückweg

- **Nativer Full Contract Review S3, PASS.** `F02` · Die vorhandenen
  Skipgründe sind auswertbar. Der generische 400/500-Vertrag verdeckt
  fehlendes Gewicht, Profil oder Geburtsdatum. Der eingeloggte App-Consumer
  behält seine bestehenden HTTP- und Body-Verträge. Nur der authentifizierte
  Wochenpfad erhält ein maschinenlesbares, begrenztes Fehlerfeld. Keine
  Änderung an Doctor-Lock, Update, Formel, Activity oder Berechnungstag.
- **F01** · Bestehende Konkurrenz zum App-Refresh bleibt. Der neue Job
  serialisiert eigene Ticks, ein unklarer Ausgang sperrt weitere
  Wochenaufrufe. Pause, Ablauf und Drain bestehen getrennt von GitHub-Stop
  und vom selektiven Rückbau. Kein blindes Wiederholen. GitHub-Rückweg erst
  durch einen geplanten Lauf belegt, Ausnahme offen.
- **F03** · Das geprüfte `http` 1.6 liegt im privaten W1-Schema. Die neue
  SQL-Wake-Funktion bindet diese Abhängigkeit im PostgreSQL-Katalog.
  W1-Abbau wird solange transaktional verweigert, wie W2 den Transport
  nutzt. W2-Rückbau entfernt eigene Objekte in expliziter Reihenfolge.
  W1-Job, -Schema, -ACL, -Code und die beiden Aufräumjobs sind geschützt.
- **F04** · Die noch aktive alte GitHub-Quelle kann ein Profil schreiben
  und eine ungekürzte Antwort ausgeben. Vor Aktivierung gezielt pausieren
  und Drain prüfen. Keine Run-Logs lesen. Ein Rückweg mit dieser Ausgabe
  erfordert eine explizite Entscheidung. Die versionierte Entfernung
  von Zeittrigger und Dispatch bleibt der Publikationsfreigabe vorbehalten.

## EV-FR02 – Lokaler ausführbarer Freeze

- **Nativer Full Contract Review S4R, PASS am 12. Dezember 2026.**
  Größe `medium`, R3. S1–S3, Dateiscope, Zeit, Ergebnisvertrag,
  Testumfang und getrennte Live-Gates sind konsistent. Die lokale
  Implementierung ist durch G-EXEC-02 freigegeben. Docker-Version ist
  bestätigt, der Wegwerf-DB-Start wird vor dem SQL-Lauf verifiziert.
  Deno 2.9.7 ist verfügbar. Der W1-Review belegt CodeRabbit 0.9.0 im
  isolierten Checkout. Sein letzter V-Aufruf hatte einen Authfehler.
  Der aktuelle Reviewabschluss bleibt offen. Android `NOT_REQUIRED`.
- **Preimages.** 26 Dateien und Eintrittsindex kopiert und Datei-SHA-256
  verifiziert in `%TEMP%/MIDAS-ZEIT-EX02-v0m3jaop`. Die vorbestehenden
  Änderungen an geteilten Dokumenten werden als Byte-/Diff-Preimage
  geschützt. Der Git-Index bleibt ohne eigene Stagingänderung.
- **S4.1 SQL/Cron.** `sql/29_Protein_Targets_Scheduler.sql`, dessen
  `_Rollback.sql` und die zugehörige SQL-Fixture in `sql/tests/`.
  Neues privates Register, zwei eng begrenzte Service-RPCs, ein inaktiver
  Freitag-Job und feste Transportbindung. EX02-T02 prüft Zeit/DST, Rolle,
  SQL-Postimage, Pause/Rückbau und den relevanten Wake/Claim-Pfad an einer
  isolierten Datenbank. Bei gleicher Basis bleiben W1-HTTP-Verhalten,
  curl-Budget und Produktions-Redirectnachweis wiederverwendbar.
- **S4.2 Vermittlung und Antwort.** `backend/supabase/config.toml`, neue
  Function `midas-protein-scheduler` mit Deno-Tests und
  `midas-protein-targets/{index,handler-integration_test}.ts`.
  EX02-T01 prüft exakt Ziel/Keys/Payload, Replay, Skip-/Fehler-/Write-Mapping
  und Scheduler-Input-Fehler am Handler. Profilwrite-Evidence EV-C4-L03.
  EX02-T03 beschränkt sich auf sichere App-Fehlerkompatibilität und
  Sourceabgleich. Keine neue App-, Device-, Auth- oder Storage-Matrix.
- **S4.3 Rückweg und Doku.** Protein-Cutover-Runbook, PT-Suite,
  Protein-Modul, Backend-README, SQL HOW-TO, Operatorzuordnung und Changelog
  nach nachgewiesener Wirkung. Die bestehende Workflowdatei bleibt für
  den Wechsel und bis zur eigenen Publikationsfreigabe verfügbar.
- **Postimages.** Lokal nur versionierbarer Source und Disposable-Belege.
  Vorwärts vor Aktivierung neuer Job inaktiv, feste Parameter und Sandbox
  geklärt, produktive Quelle GitHub. Nach Pause und Drain ein aktiver
  Protein-Job. Rückbau nur nach Pause, gesichertem Register und Drain.
  Wiederherstellung des alten Zeitgebers erfordert eigene Freigabe und
  Terminbeobachtung. EV-PRE02/EV-W02/EV-R02 bleiben offen.

## EV-S1-03 – Bestandsabgleich und direkte Consumer

- **Nativer Full Contract Review S1: PASS am 12. Dezember 2026.** Lokales
  HEAD, `origin/main` und GitHub `main` zeigen auf
  `0c2772d5580b7472d7fd2b23dae65bf5bf1ae069`. Der Trendpilot-Workflowblob
  ist gleich. Der Workflow ist aktiv. Jüngster sichtbarer geplanter Run
  am 8. Dezember um 12:39 Uhr Wien, Status `success`. Das ist ein
  GitHub-Zeitbild. Funktionsergebnis, Secret-Ziel und Drain bleiben offen.
- **Vorgängerbelege gültig.** EV-L01/02, EV-R01/02 und EV-S601/602 gelten
  für ihre belegten Quellen und Wirkungen. Die W1-SQL- und Relaydateien
  blieben vom W1-Publikationscommit bis HEAD identisch. W2 entspricht
  seinem Publikationscommit. Der Trendpilot-Handler, seine App-/ACK-Pfade
  und SQL14 blieben seit der Eingangsbaseline `893da859` identisch. Die
  produktive gemeinsame Basis wird am reduzierten Ist-Bild geprüft.
- **Verträge gelesen:** AGENTS/README Produkt und R3, BLUEPRINT, NOMOS
  E01, ATLAS für Git/GitHub, Deno, Docker, SQL, Supabase und CodeRabbit.
  Trendpilot, Supabase Core, App-Lesen/-ACK, Activity-Snapshot, Backend,
  PT-012–016, HCR-030, SQL- und Recoverygrenzen sowie Operatorzuordnung
  sind für die betroffenen Verträge `FOCUSED_COMPLETE / SUFFICIENT`.
  Unveränderte Consumer und fremde Änderungen sind `PROTECTED`.

## EV-S2-03 – Termin, Range und Ergebnisklassen

- **Nativer Full Contract Review S2: PASS.** Stephan wählte den
  gemeinsamen Zeitpunkt für die Wochenjobs, sofern der Abgleich passt.
  Trendpilot übernimmt Freitag 02:00 Uhr `Europe/Vienna`. Incidents läuft
  an seinen täglichen Schwellen. Trendpilot liest Health und Activity
  und schreibt seinen State sowie seine Events. Protein liest teils
  dieselben Eingaben und aktualisiert das Profil. Die Fachwrites sind
  unabhängig. Der Live-Preflight prüft Cron-Kapazität für parallele Starts.
- **Termin und Range.** `0 0,1 * * 5` unter UTC-Cron liefert zwei
  Kandidaten. Nur der fällige Wiener Freitag um 02:00 erzeugt einen Wake.
  Die erste mögliche Fälligkeit am 18. Dezember um 01:00 UTC erwartet
  die 56 Kalendertage 24. Oktober bis 18. Dezember 2026. Der alte
  Dienstagstermin am 15. Dezember bewertet 21. Oktober bis
  15. Dezember. Der Datumsshift verändert die betrachteten Eingaben.
  Die Payload bleibt ohne Range-Override und ohne Dry-Run.
- **Ergebnis.** HTTP 200 mit `ok`, Scheduler-Identität, exakt passender
  Wiener Range und kohärenten `events`-/`written`-Listen ergibt
  `processed_with_events` oder `processed_without_events`. Die zweite
  Klasse lässt State-Writes zu. Eindeutige Auth-, Eingabe-, Config- oder
  Snapshot-Ablehnung vor den Writes ergibt `error`. Generische 500,
  Ausfall, Timeout oder überraschender Body einschließlich falscher
  Range ergeben `unknown`. Das Register trägt nur die reduzierte Klasse,
  erlaubte Statusdaten und Zeiten. Eine bestätigte Klasse impliziert
  die geprüfte Range des zugeordneten Termins. Kein Eventcount wird gespeichert.

## EV-S3-03 – Risiken und Rückweg

- **Nativer Full Contract Review S3: PASS.** F01 führt zum isolierten
  Vergleich des alten und neuen Datumsfensters mit identischem Fixture
  und einem zusätzlichen Sommer-/Winter-Beleg. Die medizinische Range-
  Normalisierung und Activity-Kontextlogik bleiben im Fachhandler.
- **F02 · Teilwirkung.** State-Upserts gehen Event-Upserts voraus. Ein
  Fehler kann nach bereits wirksamen Writes auftreten. Claim vor
  Fachaufruf sowie Sperre bei offenem Claim oder ungelöstem `unknown`
  schützen die Folgetermine des neuen Jobs. Andere vorhandene Caller
  werden beim Wechsel über GitHub-Pause und bestätigten Drain beherrscht.
  Kein Ersatzlauf nach unbekanntem Ausgang. Gezielte Pause und Auflösung
  nach Befund, ohne State, Events oder ACKs zu bereinigen.
- **F03 · Privacy und Bindung.** W1-HTTP aus privatem Schema wiederverwenden.
  SQL speichert nur den Hash der flüchtigen Berechtigung bis zum Finish
  bzw. zur Auflösung. `default` aus `SUPABASE_SECRET_KEYS` ist einzig
  den festen Claim-/Finish-RPCs vorbehalten. `trendpilot_scheduler`
  aus derselben Map entspricht dem vorhandenen `TRENDPILOT_SECRET_KEY`
  und wird nur als `apikey` des festen Fachhandlers verwendet. Der
  gilt als gebunden, wenn Ziel, Key-Name und Owner-Gleichheit wertfrei
  belegt sind. Der Fachhandler prüft `TRENDPILOT_USER_ID` und
  `MIDAS_OWNER_USER_ID`. Lokal genügen synthetische Werte. Der neue
  Pfad braucht keinen dauerhaften Schlüssel in Vault und keine Rotation.
  Keine Raw-Body-/Fehlerausgabe. Der alte GitHub-Caller kann Gesundheitsdaten
  loggen. Eine Rückkehr mit dieser Ausgabe erfordert eine eigene Entscheidung.

## EV-FR03 – Lokaler ausführbarer Freeze

- **Nativer Full Contract Review S4R: PASS am 12. Dezember 2026.** R3,
  `medium`, gated bis zum integrierten S6 / STOP. Entscheidungen,
  Datenwirkung, Abnahme, lokaler Scope und externe Gates abgeglichen.
  Git/GitHub-Metadaten erfolgreich, Deno 2.9.7, Docker-Server 29.10.1
  und vorhandenes Supabase-Image 17.6.1.143. Die verwerfbare DB wird
  vor SQL-Checks mit dem exakten Isolationszustand belegt. CodeRabbit
  bleibt S5 vorbehalten. Der dokumentierte Authbedarf aus EV-CR02
  ist für den externen Start gezielt zu klären. Android `NOT_REQUIRED`.
- **Preimages.** Eintrittsindex und 24 vorhandene Dateien aus 30
  erfassten Pfaden bytegleich gesichert und SHA-256 verifiziert in
  `%TEMP%/MIDAS-ZEIT-EX03-uupekrqq`. Darunter fremde Dirty-Arbeit, die
  aktiven Roadmaps und Evidence. Originalindex ohne Staging.
- **S4.1 SQL.** `sql/30_Trendpilot_Scheduler.sql`, zugehöriges
  `_Rollback.sql` und `sql/tests/30_Trendpilot_Scheduler_fixture.sql`.
  W2-Verfahren mit eigener Fälligkeit, Job/RPC/Lock, RLS und Statuswerten.
  W1/W2-Quellen geschützt. EX03-T03 prüft inaktive Provisionierung, einen
  fälligen Wiener Tick pro Woche, eigene Bindung und den selektiven Rückbau
  im isolierten PostgreSQL. EV-L01/02 belegen das allgemeine HTTP-Verhalten.
- **S4.2 Vermittlung.** Eigenes Deno-Entrypoint- und Testpaar unter
  `midas-trendpilot-scheduler`, nur neue Function-Config. EX03-T01
  prüft Request, Mapping, fehlende/abweichende Schlüssel, Fehler, Range
  und reduzierte Weitergabe. Im bestehenden
  `midas-trendpilot/handler-integration_test.ts` nur ein Range-Fixturetest
  für den Tagwechsel bei identischen Inputs. Handler, medizinische
  Regeln, Auth-, Write-, ACK- und App-Laufzeitpfade bleiben geschützt.
  EX03-T02 ist mangels Delta an diesen Verträgen `NOT_REQUIRED`.
- **S4.3 Betrieb.** Neues Trendpilot-Cutover-Runbook und neue PT-Fälle.
  Ein Rückweg je Zeitjob. Bei S6 die nachgewiesenen Zustände in
  Backend-README, Trendpilot-Modul, SQL HOW-TO, Operatorzuordnung,
  QA und Changelog nachführen. GitHub-YAML bis zum eigenständig
  freigegebenen Publish als Rückbild behalten.
- **Postimages und Gates.** Lokal neue Source und Disposable-Belege.
  Produktiv zuerst abgeglichene inaktive Provisionierung und
  Relay-Deploy, dann GitHub-Pause mit Drain und genau ein aktiver
  Trendpilot-Cron. Rückbau nur nach Pause/Drain und gesichertem
  reduziertem Register. Produktivleseumfang, SQL-Schreiben, bestehende
  Secret-Bindung, Deploy, GitHub-Schreiben, Aktivierung/Lauf, etwaige
  Rückweg-Ausnahme und Veröffentlichung sind offen. EV-PRE03 trägt
  das Live-Preimage und die getrennten Gates.

## Nachweise je Execution

### EV-PARK01 – Sicherer Zwischenstand vor dem Edge-Deploy

- Stephan ordnete am 12. Dezember 2026 vor G-01-DEPLOY eine Pause wegen
  verbleibender Sitzungskapazität an. G-01-DEPLOY wurde nicht erteilt.
  Beim Parken war der neue Supabase-Job nach EV-W01.1 genau einmal inaktiv,
  mit null Läufen. GitHub war anhand aktueller Metadaten der einzige aktive
  Incidents-Zeitgeber. Die zusätzliche Edge Function fehlte im Live-Bestand,
  der Fachhandler blieb v32. Kein Deploy, kein GitHub-Zustandswechsel,
  kein produktiver Aufruf und keine Veröffentlichung durch diese Pause.
- EV-L01, der abgeschlossene Initialreview und die explizite Disposition
  zu CR01-F01 gelten bei identischem Stand weiter. Edge-Entrypoint-SHA-256
  `14d69d29688fc5f9051527bc60c2009fea05782562211ee634192b1001c83f3b`.
  Lokaler checkpoint unter
  `%USERPROFILE%/Documents/MIDAS-local-checkpoints/ZEIT-EX-01-2026-12-12`
  mit Preimages, aktuellem eigenem Stand und Hashmanifest. Fremde Arbeit
  bleibt im bestehenden Worktree geschützt. Die isolierten Container und
  Browserprofile sind beendet.
- Wiedereinstieg in S5 nach Fortsetzungsauftrag. Bei passender Identität
  lokal keine vollständige Matrix wiederholen. Vor neuer produktiver
  Wirkung nur betroffene Preimages günstig bestätigen. Dann G-01-DEPLOY,
  Relay-Deploy und Postcheck, danach G-01-GITHUB mit Pause/Drain und eigene
  Aktivierungsfreigabe. Live-Termin, sichtbare Desktop-Anzeige und
  Android-Zustellung sind `NOT_RUN`. Der lokale Rückbau ist erprobt, der
  produktive Rückweg und die veröffentlichte Stilllegung bleiben offen.

### S5-Belege

- **EV-L01 · EX01-T01/T02/T03/T05**
  - `PASS` für die lokale Zeit-/SQL-Grenze. Supabase PostgreSQL 17.6 im
    Docker-Netzmodus `none`, Cron 1.6.4, HTTP SQL-Version 1.6. Geprüft sind
    die Wiener Sollminuten einschließlich Sommer-/Winterwechsel, genau ein
    inaktiv provisionierter Job, blockierter Rerun und Rollenverweigerungen.
    Ein echter lokaler `pg_cron`-Tick mit beschleunigtem Fixture-Takt lief
    den versionierten `CALL` bis zum lokalen TLS-Stub am festen DNS-Namen.
    Der Stub hat den einmaligen Bearer beansprucht und den reduzierten
    Erfolg gespeichert. Kein benannter API-Key am Datenbank-Hop.
  - `PASS` für die isolierte Sperre. Der Test-Stub ließ einen bereits
    beanspruchten Aufruf auslaufen. Nach 35 Sekunden blieb der Claim stehen,
    ein weiterer geplanter Tick war `blocked`. Rückbau vor bestätigtem
    Drain wurde verweigert und danach im isolierten Ziel ausgeführt. Eine
    nachgezogene Sperre gegen verspätetes Claim nach Pause ist per direktem
    Rollencheck und erneutem geplantem TLS-Tick am finalen Stand geprüft.
  - `PASS` für Fachentscheid und Ergebnisgrenze. Vier Deno-Tests am
    lokalen Stand mit Ersatzwerten und ohne Netzwerkberechtigung. Der
    bestehende Handler liefert am synthetischen 20:00-Termin einen
    Abendmedikations-Reminder und einen BP-Abend-Incident. Der Adapter nimmt
    beide an. Im Mischfall stehen Annahmen und Ablehnungen nebeneinander und
    der Betriebsstatus lautet `partial`. Widerspruch zwischen Annahme und
    Health-Nachweis wird `unknown`. Pushdienstannahme ist simuliert.
  - `PASS` für den sicheren Desktop-Ersatzpfad. Playwright Chromium 1.64.1
    in frischem sichtbarem Loopback-Profil, Root-Worker aus dem Repo,
    synthetische Push-Events via CDP. `getNotifications()` bestätigt beide
    Meldungen mit Severity und Anzeigeoptionen. Der synchronisierte
    Windows-UIA-Check fand keinen eindeutig sichtbaren Toast. Beobachtete
    Windows-Systemnotification und tatsächliche Pushdienstzustellung daher
    `NOT_RUN`. Das Testprofil wurde geschlossen. Android `NOT_RUN`.
  - Der native Full Review S5 deckt den lokalen Ziel-, Security-, Daten-,
    Zeit-, Verbrauchs- und Rückwegvertrag. Produktive Annahmen sind für
    EV-PRE01 offen. Die bestehende Abo-Dedupe bei Teilannahme ist F04.
  - Deno-Check, Lint und Formatprüfung der Vermittlung bestanden. Die
    reproduzierbare Fixture liegt in `midas-incidents-scheduler/index_test.ts`.
    Ausführung mit `--cached-only --no-lock --allow-env=ECE_KEYLOG` und
    `ECE_KEYLOG=0`, ohne Netzwerkfreigabe. Der isolierte Container mit
    TLS-Stub wurde nach geprüftem Rückbau verworfen.
- **EV-PRE01 / EV-W01 / EV-R01 · EX01-T04**
  - EV-PRE01 `PASS` für reduzierte Metadaten und den Provisionierungs-
    Precheck am 12. Dezember 2026. Stephan hat G-01-SQL-READ nach Disposition
    von EV-CR01 ausdrücklich freigegeben. Ziel `postgres`, Cron `GMT`,
    Run-History aktiv, `cron.use_background_workers=off`. SQL-Lesesitzung
    mit 2 Minuten Statement-Timeout, Loglevel `warning` und `log_statement`
    auf `ddl`, keine betroffenen Datenbank-/Rollen-Overrides im Katalog.
    Der Statement-Timeout kommt aus der Serverkonfiguration.
    `pg_cron` 1.6.4 und Vault 0.3.1 installiert, `http` 1.6 verfügbar und
    noch nicht installiert. `http` steht auf der Supautils-Freigabeliste
    für die Rolle `postgres`. Die Policy `warn` erlaubt die Defaultversion
    1.6. Beide Aufräumjobs sind einzeln aktiv und exakt. Neuer Incidents-Job,
    privates Schema und zwei RPCs fehlen. Es gibt
    keinen sichtbaren anderen aktiven Incidents-Job. `postgres` besitzt
    den erforderlichen Zugriff auf Cron und DDL. Die App-/API-Rollen
    haben keine Nutzung des Cron-Schemas. Hosted-HTTP-Ausführung und
    die tatsächliche Relay-Wirkung stehen noch aus.
  - Der alte GitHub-Workflow ist aktiv, `main` unverändert bei
    `893da8590611c9f1cd14bf5fdae290eaae02f53c`. Abgleich der sichtbaren
    wartenden und aktiven Run-Zustände ergab null. Das ist ein Zeitbild,
    kein produktiver Drain. [Jüngster sichtbarer Lauf][incidents-last]
  - **EV-W01.1 · PASS am 12. Dezember 2026.** Stephan hat unter
    G-01-SQL-PROVISION einmalige inaktive Provisionierung samt Postcheck
    freigegeben. SQL 28 über die Supabase CLI 2.121.0 im gebundenen Projekt
    einmal ausgeführt, Exit 0. SHA-256
    `944c993413041738821143c69a840946a5d6d591f627a95c63c29f00ec9857d2`.
    Ein voriger lokaler CLI-Flags-Fehler endete vor dem Query.
    Postcheck: genau ein erwarteter inaktiver Incidents-Job, null
    Cron-Läufe und Registerzeilen, beide Aufräumjobs exakt und aktiv.
    `http` 1.6 liegt im privaten Schema. `postgres` hat Aufrufrechte, die
    App-/API-Rollen haben keinen Schemazugriff. Nur `service_role` besitzt
    zusätzlich zum Owner Exec auf beide gehärteten RPCs. Die interne
    Tabelle hat RLS. Keine fachliche Zustellung ausgelöst.
  - **EV-W01.2 · PASS, G-01-DEPLOY erteilt, 12. Dezember 2026.** Lokaler
    Checkpoint identisch (9 eigene und 16 geschützte Dateien). SQL-Preimage
    inaktiv, Register und Cron-History leer. Die gebundene Supabase CLI
    2.121.0 stellte nur `midas-incidents-scheduler` bereit. Remote v1,
    `ACTIVE`, `verify_jwt=false`, einzige Bundle-Datei textidentisch mit
    dem geprüften lokalen Entrypoint. Bundle-SHA-256
    `2491db9663dd23d44c20c0a8c2b48adb91033cdaa5f6a7a67286093ae5dd17c3`.
    Der bestehende Fachhandler blieb v32 mit unverändertem Bundle und Guard.
  - **EV-W01.3 · PASS, G-01-GITHUB erteilt, 12. Dezember 2026.** Nach
    Deploy-Postcheck nur `Incidents Push` auf `disabled_manually` gestellt.
    Nachkontrolle `queued`, `in_progress`, `waiting`, `pending`, `requested`
    jeweils null. Jüngster sichtbarer Aufruf endete 02:32:37 Uhr Wien,
    mehrere Stunden vor der Umschaltung. Der Workflow enthält einen
    synchronen Aufruf ohne Retry. Sein letztes mögliches Edge-Zeitfenster
    war vor der Umschaltung verstrichen.
  - **EV-W01.4 · PASS, G-01-CRON erteilt, 12. Dezember 2026.** Um 13:55:05 Uhr
    Wien genau den vorprovisionierten Cron-Job per `cron.alter_job`
    aktiviert. Unveränderter Plan, Cron-Zeitzone GMT. Terminnachweis ab
    14:00 Uhr Wien. Stephan verlangt Rücksprache vor einer manuellen Pause.

### EV-R01 – Produktiver Incidents-Termin

- **EX01-T04 PASS.** Regulärer Termin am 12. Dezember 2026,
  14:00:00 Uhr Wien. Cron-Run `175` begann um 14:00:00.127 und endete um
  14:00:10.068 Uhr. Die Vermittlung beanspruchte den Tick um 14:00:04.074
  Uhr, erhielt HTTP 200 vom Fachhandler und schrieb `idle` um 14:00:10.033
  Uhr. Der Wake-Status war 204. Damit ist der Zeitgeber bis zum legitimen
  fachlichen Leerlauf belegt. Desktop-Sichtanzeige und echte Pushannahme
  bleiben getrennt von diesem Lauf und weiterhin `NOT_RUN`.
- **Rückwegdisposition.** Stephan akzeptierte den lokal geprüften Rückbau
  und den dokumentierten Weg zurück als S6-Abnahmegrenze. Ein realer
  geplanter GitHub-Lauf nach Wiederherstellung bleibt `NOT_RUN`.
- **G-01-PUBLISH.** Stephan erteilte den gezielten Commit und Push auf
  `main` nach bestandenem EX01-T04 für Zeitgeber, Betriebsdoku, QA und
  Workflow-Stilllegung. Fremde Arbeit und Folgewellen bleiben lokal.
- **EV-W01.5 · PASS.** [Commit][publish01] mit 14 Dateien auf GitHub
  `main` veröffentlicht und direkt nachgeprüft. `Incidents Push` ist
  `deleted`. Der Pfad und damit Zeittrigger und beide Dispatchs fehlen
  auf `main`. Die Workflow-Blobs für Protein und Trendpilot sind identisch.
  Supabase-Postcheck nach der Publikation: ein aktiver Incidents-Job,
  kein weiterer aktiver Incidents-Caller, beide Aufräumjobs identisch.
- **EV-S601 · PASS.** S6-Postchecks am 12. Dezember 2026. Auf `main` sind
  Scheduler-Source, SQL, Rückbau, Modul-/Betriebsdoku, PT-010, Operatorvertrag
  und Changelog im gezielten Commit veröffentlicht. Gemeinsame Evidence und
  die einzelne [EX-01-Roadmap][ex01] bleiben lokal. Markdownlint, UTF-8,
  Linkziele, Git-Index und Whitespace sind geprüft. Unter den 16 geschützten
  Dateiständen sind zwölf bytegleich, bei vier teilweise bearbeiteten Dokus
  ist der vorbestehende Git-Diff identisch. Keine Folgewelle begonnen.
- **EV-L02 · EX02-T01/T02/T03 · PASS lokal, 12. Dezember 2026.**
  - **S4.1 / T02.** PostgreSQL 17 in der vorhandenen Supabase-Image-
    Variante `17.6.1.143`, Netzwerk `none`, ohne Ports und mit
    verwerfbarem tmpfs. `pg_cron` 1.6.4, `http` 1.6. SQL 28 und
    SQL 29 provisioniert. Die SQL-Fixture prüfte beide saisonalen
    Freitagstermine, den einen inaktiven Job, Claim-Sperre bei
    deaktiviertem und abweichendem Zeitplan, ACL, Replay und Finish
    nach Pause. `DROP EXTENSION http` scheitert an der W2-Abhängigkeit.
  - Der beschleunigte lokale `pg_cron`-Termin erzeugte einen echten
    TLS-POST am festen DNS-/Path-Ziel im isolierten Container. Der
    Loopback-Stub akzeptierte nur den kurzlebigen Bearer, beanspruchte
    den bereits committeten Registereintrag als `service_role` und
    meldete `updated` mit synthetischem Fachstatus 200. Wake 204,
    kurzlebiger Hash gelöscht. Der beschleunigte Takt und das Fällig-
    keitsprädikat waren nur in der Fixture ersetzt. Die echte
    Terminentscheidung ist separat in der SQL-Fixture geprüft. Ohne
    Stub schlug ein weiterer Fixture-Wake erwartungsgemäß fehl.
  - Der selektive Rückbau lehnte einen offenen Claim ab und gelang
    nach simulierter Auflösung. W1-Job, -Schema und HTTP-Extension
    blieben erhalten. Testcontainer verworfen. Lokaler Transport
    ist damit bis zum Stub belegt. Produktionsrelay, Fachhandler
    und tatsächlicher Profilwrite sind getrennte Aussagen.
  - **S4.2 / T01/T03.** Deno 2.9.7, `--cached-only --no-lock
    --allow-env=ECE_KEYLOG` und `ECE_KEYLOG=0`, ohne Netzwerkfreigabe.
    Sechs gezielte Tests grün. Getrennte Keys und feste Pfade,
    unveränderter Scheduler-Payload ohne `force`, Replay, Update,
    Cooldown, fehlende Eingaben, fachliche Fehler und unklarer
    Ausgang geprüft. Der bestehende Handler erreichte einen
    synthetischen ownergebundenen Update-Call. Fehlende Grundlagen
    lassen ihn ohne Write enden, die entsprechenden User-Responses
    behalten Status und Body. `deno check`, Lint und Formatcheck grün.
    Ein anfänglicher Testfehler betraf die Vergleichsreihenfolge des
    Fixtureobjekts und wurde im Test korrigiert.
  - **S4.3 / Rückweg und S5 Full Review.** Cutover-Runbook und
    PT-018/019 führen Freigaben, Drain, Terminnachweis, Reduktion und
    jobbezogenen Rückbau. Nativer Full Review des lokalen Zeit-, Daten-,
    Consumer-, Security-, Timeout- und Rückwegvertrags abgeschlossen.
    Kein lokaler P0/P1 offen. Kein App-Browser-/Android-Retest, da
    deren Produktpfade nicht geändert wurden. Produktions-Postimages
    und externe Reviewaussage bleiben getrennt.
- **EV-PRE02 · PASS für inaktive Provisionierung, 12. Dezember 2026.**
  - Stephan erteilte den reduzierten Lesescope nach Review-Disposition.
    Supabase SQL über den verbundenen Projektconnector. `postgres` als
    Datenbank und ausführende Rolle, Cron `GMT`, History aktiv,
    Background Worker aus, Sitzungs-Timeout 2 Minuten und Logging
    `warning`/`ddl`. Null relevante Datenbank-/Rollen-Overrides.
    `pg_cron` 1.6.4, privates `http` 1.6 für `postgres` zugänglich.
    Kein Schemazugriff für die App-/API-Rollen. Incidents und beide
    Aufräumjobs je einmal aktiv, Plan, Command, Owner und DB exakt.
    Null sichtbare Protein-Cron-Jobs und keine W2-Schema-/RPC-Objekte.
  - Protein-Fachhandler v37 `ACTIVE`, `verify_jwt=false`. Alle
    sieben Bundle-Quellen stimmen exakt mit dem Eingangskommit überein.
    Das sichert das fachliche Deploy-Rückbild. Bundle-SHA-256
    `5374a8c6bf943f49619e4f14d633f195196997b9ba7bb89396afd92169c650bf`.
    Kein Protein-Relay. Incidents-Relay weiterhin v1.
  - Die projektspezifischen API-Key-Metadaten belegen `default` und
    `protein_targets_scheduler` als Secret-Namen. Runtime-Namen
    `SUPABASE_URL` und `SUPABASE_SECRET_KEYS` vorhanden.
    Die Betreiber-CLI bestätigte die Gleichheit der beiden produktiven
    Owner-Konfigurationen über ihre Digest-Gleichheit. Evidence
    enthält nur das Gleichheitsergebnis. Die tatsächliche neue
    Relay-Schlüsselwirkung bleibt dem regulären Termin vorbehalten.
  - GitHub `main` und Protein-Workflow-Blob stimmen mit der Baseline
    überein. Workflow `active`, null wartende oder laufende Runs in
    fünf relevanten Zuständen. Der Call-Schritt von Run `48820059729`
    am 11. Dezember 2026, 17:00:48–17:00:52 Uhr Wien, korreliert mit genau
    einem `curl`-POST auf den erwarteten vollständigen Endpoint und
    HTTP 200. Die beiden GitHub-Secret-Namen sind vorhanden und seit
    diesem Lauf unverändert. Damit sind bisherige Ziel-/Caller-Bindung
    und Anwendungsguard wertfrei belegt. Kein Nachweis eines Profilwrites.
    Das aktuelle Zeitbild ersetzt die Pause und den nachfolgenden Drain
    in EV-W02 nicht.
- **EV-W02.1 · PASS am 12. Dezember 2026.** G-02-SQL-PROVISION erteilt.
  SQL 29 über die gebundene Supabase CLI 2.121.0 einmal angewendet,
  Exit 0. Datei-SHA-256
  `a43d99aef8535cb5aae1a06a421244221608d3abc75d4868f49e5af4c8a31ae4`.
  Exakt ein inaktiver Protein-Job bei GMT, null eigene Cron-Läufe
  und Registerzeilen. Register-RLS aktiv. Null App-/API-Rollen mit
  Schema- und null App-Rollen mit RPC-Zugriff. `service_role` hat
  Zugriff auf beide begrenzten RPCs. Incidents und Aufräumjobs exakt.
- **EV-W02.2 · PASS am 12. Dezember 2026.** G-02-SECRET und
  G-02-DEPLOY für bestehende Bindungen und beide Edge Functions erteilt.
  `midas-protein-targets` v38, `ACTIVE`, `verify_jwt=false`.
  Alle sieben Bundle-Dateien stimmen mit dem Reviewstand überein,
  davon sechs mit v37 identisch. Neue Bundle-SHA-256
  `1fd78b78d97ab293536e36190510603d062d68555fac68d0fed45db0e48c07ab`.
  `midas-protein-scheduler` v1, `ACTIVE`, `verify_jwt=false`, eine
  exakt übereinstimmende Bundle-Datei. SHA-256
  `ed51567e11fda2741709a5a6cb96fecd165a498a48464c4e093748c8039c0d1a`.
  Keine Secret-Neuanlage oder Rotation. Cron blieb inaktiv, GitHub
  blieb aktiv. Kein neuer Fachaufruf ausgelöst.
- **EV-W02.3 · PASS am 12. Dezember 2026, 14:57 Uhr Wien.** Stephan
  erteilte G-02-GITHUB, G-02-CRON und G-02-RUN für diesen Wechsel.
  Genau Protein Targets Weekly steht auf `disabled_manually`.
  `queued`, `in_progress`, `waiting`, `pending` und `requested` jeweils
  null. Jüngster Run blieb der abgeglichene Aufruf vom Vortag
  mit HTTP 200 vor Ende seines Runner-Schritts. Drain bestätigt.
- **EV-W02.4 · PASS am 12. Dezember 2026, Postcheck 14:57:40 Uhr Wien.**
  Erst nach Drain genau den abgeglichenen Protein-Job mit
  `cron.alter_job` aktiviert. Eigenes Register und Cron-History leer.
  Ein aktiver Protein-Caller, GitHub weiterhin pausiert. Incidents und
  beide Aufräumjobs blieben exakt aktiv. SQL-Aktivierungsdatei
  `activate-protein.sql` im Preimage-Verzeichnis, SHA-256
  `846477290e0efb530d261863221d55f43396fc75aa804ce284309ae1169f307d`.
- **EV-R02 · Geplanter Abnahmenachweis.** Am 12. Dezember 2026 beschloss
  Stephan einen vorgezogenen, echten Cron-Termin und dessen fachliche
  Anerkennung. Der reguläre Freitagstermin bleibt als separater Beleg offen.
  Nativer Delta-Review S2/S3/S4R: Nur die Kandidaten des einen aktiven
  Jobs und seine beiden Zeit-/Jobprädikate erhalten einen zeitlich
  begrenzten Zusatz. Der exakte Einmalzeitpunkt schützt vor Folgeticks.
  Die reguläre Wiener Fälligkeit bleibt währenddessen erhalten.
  Vorwärts- und Rückstellung laufen transaktional mit Preimage-Guards.
  Isolierte PostgreSQL-Fixture grün für Zeitplan, exakte Einmalfälligkeit,
  Folgeminute und Folgewoche, erhaltenen Freitag und exakte Rückstellung.
  Relay, Fachhandler und versionierte SQL-Quellen behalten EV-L02/EV-CR02.
  Der frühere geplante GitHub-Lauf aus EV-PRE02 reicht zusammen mit dem
  isolierten SQL-Rückbau laut Stephans Rückwegentscheidung für EX-02.
  Echter geplanter Rücklauf nach Wiederherstellung bleibt `NOT_RUN`.
  Die versionierte Stilllegung braucht nach Abnahme G-02-PUBLISH.

### EV-R02 – Produktiver Protein-Termin

- **PASS, vorgezogener produktiver Cron-Termin.** Am 12. Dezember
  2026 startete Cron-Run `190` um 19:31:00.018 Uhr Wien. Claim
  19:31:01.803, bestätigtes Profilupdate `updated` um 19:31:03.761,
  Fachhandler HTTP 200, Wake 204. Cron endete erfolgreich um 19:31:03.794.
  Genau ein Protein-Registereintrag. Termin und Ergebnis aus reduzierten
  Produktionsmetadaten.
  - **Rückstellung PASS.** Postcheck 19:32:14 Uhr Wien. Beide
    Prädikatquellen entsprechen wieder exakt dem Ausgangsstand. Genau
    ein aktiver Protein-Job mit dem regulären Plan, Testslot entfernt,
    Freitag 02:00 Uhr Wien fällig. GitHub `disabled_manually`.
    Incidents und Aufräumjobs entsprechen ihren aktiven Postimages.
  - Temporäre SQL-Dateien im Preimage-Verzeichnis. Vorwärts SHA-256
    `e30db13b31845bf5ef4c049f747d9dbcf65026cc686fab4ffe179fae50c7a2df`.
    Rückstellung SHA-256
    `c7d397770733b77c50eec9a2aa1d1570a458e8da487b1a9a4c344b77b749dc9a`.

- **EV-R02 · Erster regulärer Freitagstermin · NOT_RUN.**
  Der Solltermin ist Freitag, 18. Dezember, 02:00 Uhr Wien
  (`01:00 UTC`). Unter G-02-RUN die reduzierte Cron-History für
  `midas-protein-targets-weekly` und den Registereintrag mit
  `tick_at = '2026-12-18 01:00:00+00'` prüfen. Nur Start/Ende,
  Zustandsklasse, Claim, Wake- und HTTP-Status erfassen. Bei kontrolliertem
  Skip unter HTTP 200 den gültigen Schreibnachweis EV-L02/EV-C4-L03
  verknüpfen. Bei fehlendem oder unklarem Ausgang nach Runbook
  disponieren. Dieser spätere Terminpostcheck ist für die von Stephan
  akzeptierte Abnahme nicht erforderlich.
  [Reduzierter Terminpostcheck](#ev-r02--reduzierter-terminpostcheck).
- **EV-W02.5 · PASS, 12. Dezember 2026.** G-02-PUBLISH erteilt.
  [Commit][publish02] mit 16 eigenen Dateien auf GitHub `main`
  veröffentlicht und lokal als Fast-forward abgeglichen. Der
  GitHub-Zustand ist `deleted`, der Workflowpfad samt Zeittrigger und
  Dispatch fehlt auf `main`. Andere GitHub-Workflow-Blobs sind identisch.
  Produktiver Postcheck bestätigt genau einen aktiven Protein-Job,
  den exakten Wochenplan sowie unveränderte Incidents- und Aufräumjobs.
- **EV-S602 · PASS, 12. Dezember 2026.** Fach-/Betriebsdoku, QA, SQL
  HOW-TO, Operatorzuordnung und Changelog auf `main` abgeglichen.
  EX-02 archiviert, gemeinsame Evidence und Rolling Wave fortgeführt.
  Native S6-Abschlussprüfung mit 17 Archivlinks, UTF-8, Markdownlint und
  Git-Whitespace. Lokales/Remote-`main` identisch. 13 geschützte Preimages
  bytegleich, Fremddiffs in vier gemeinsamen Dateien und fremde
  Indexeinträge erhalten. EX-02 `DONE / S6 / STOP`. W3 `NOT_STARTED`.
- **EV-L03 · EX03-T01/T03 · PASS lokal am 12. Dezember 2026**
  - **S4.1.** PostgreSQL 17 in der vorhandenen Supabase-Image-Variante
    17.6.1.143 mit `pg_cron` und HTTP 1.6. Netzwerk `none`, keine Ports
    oder Binds, verwerfbare tmpfs-Instanz. SQL 28, 29 und 30 angewendet.
    Inaktiver W3-Job, ACL/RLS, Wiener Winter-/Sommerfälligkeit, Rerun-
    Verweigerung, Pause, Replay und reduzierter Finish geprüft. Ein
    tatsächlicher beschleunigter Cron-Tick wurde bei ungelöstem
    `unknown` geblockt. Nach bestätigter Auflösung nahm ein tatsächlicher
    Cron-Tick den versionierten TLS-Wake-Pfad. Der Loopback-Stub bestätigte
    den exakten Pfad, Bearer ohne `apikey`, Claim und Finish mit
    `processed_without_events`, HTTP 200 und Wake 204. Die ersten
    TLS-Startversuche betrafen die lokale Harness-/Trust-Konfiguration.
    Der finale Test verwendete eine CA und ein Leaf-Zertifikat wie EV-L02.
  - **S4.2.** Fünf Deno-Tests `--cached-only --no-lock --filter PT-020`
    ohne Netzwerkfreigabe. Bestätigt sind exaktes Projekt/Ziel, benannter
    Key und Payload, Replay-Abweisung, Fehler-/Unklarheits-Mapping,
    begrenzte und reduzierte Weitergabe sowie Wiener Datumsgrenzen. Der
    tatsächliche Fachhandler liefert am alten Dezember-Dienstag, am
    neuen Dezember-Freitag und am Sommerfreitag die erwarteten 56 Tage
    mit identischem synthetischem Datenstand. Ein anfänglicher
    Testfehler kam aus der festen Fixture-Uhr des Activity-Snapshots.
    Der Retest mit konsistentem Testdatum war grün. Deno-Lint, -Format-
    und Typprüfung bestanden. EX03-T02 `NOT_REQUIRED`, da Writer, ACK,
    Dedupe und UI keinen Source-Delta haben. Android `NOT_RUN`.
  - **S4.3.** Isolierter Rückbau bei ungelöstem `unknown` verweigert,
    nach Drain/Disposition ausgeführt. W1-/W2-Postimages und HTTP
    unverändert. Eigener Container entfernt. Temporärer ausführbarer
    Testharness im lokalen EX-03-Preimage-Verzeichnis. Das neue Runbook
    verlinkt den getrennten Befund und Rückweg je Zeitjob.
  - **Nativer Full Review S5 · PASS lokal.** Abgeglichen sind Definition
    und Implementierung der neuen SQL- und Edge-Einstiege, Termintakt,
    Rollen, Sequenz und Recovery, Beschränkung der Antwort sowie die
    unveränderten direkten Trendpilot-Consumer. 17 geschützte Dateien
    bytegleich. Vorbestehender QA-Diff und Indexeinträge erhalten.
    Markdownlint ohne neue Findings, vier Baseline-Funde in PT-017.
- **EV-PRE03 · G-03-SQL-READ PASS am 12. Dezember 2026.** Stephan hat den
  reduzierten produktiven Kataloglesescope freigegeben. UTC-Cron mit
  History, mindestens zwei parallele Startplätze, gleicher Worker-Modus,
  zwei Minuten Sitzungs-Timeout und Logging `warning`/`ddl`. Keine
  relevanten DB-/Rollen-Overrides. `postgres` darf den Job provisionieren.
  Keine Cron-Schema-Nutzung durch App-/API-Rollen. Das private `http` 1.6
  steht zur Verfügung. Incidents, Protein und beide Aufräumjobs sind je
  einmal aktiv und exakt gegen Termin, Command, Datenbank und Rolle
  abgeglichen. Null weitere aktive Jobs, null Trendpilot-Cron-Caller und
  keine W3-Objekte. Datenbank ausschließlich lesend geprüft.
  - **G-03-BIND-READ PASS.** Der produktive Fachhandler v37 ist aktiv,
    `verify_jwt=false`. Seine sieben gelieferten Quellen sind exakt
    gleich zum Repo. Die W3-Vermittlung fehlt im Preimage. CLI ohne
    Reveal bestätigt beide Secret-Map-Namen und die Gleichheit der
    Owner-Metadaten. Keine Werte und keine Digests übernommen.
  - **Altes GitHub-Ziel wertfrei belegt.** Der [produktive P15-Smoke][trend-p15]
    und R13-C43 / W02/W03 belegen den geprüften Fachhandler und den
    erfolgreichen HTTP-Schritt mit zugeordnetem Trendpilot-Key. Der
    heutige Workflowblob ist exakt der veröffentlichte Blob von
    R13-C43. Das URL-Secret ist seit Jänner unverändert. Das Key-
    Secret wurde vor R13-C43 zuletzt aktualisiert. Der jüngste geplante
    HTTP-Schritt vom 8. Dezember war erfolgreich. Der enge Supabase-
    Logmetadatenabgleich für diesen jüngsten Termin lieferte keine
    Zeilen. Die Zielzuordnung stützt sich auf die Quellenkette aus
    Archiv und aktuellen GitHub-Metadaten. [R13-Evidence][trend-r13]
- **EV-W03 · Freigaben vor inaktiver Provisionierung.** Stephan hat am
  12. Dezember 2026 G-03-SQL-PROVISION, G-03-SECRET und G-03-DEPLOY für
  den geprüften Stand erteilt. Die Deploy-Freigabe gilt nach
  bestandenem SQL-Postcheck ausschließlich für das zusätzliche Relay.
  Die Wirkungen von Pause, Aktivierung und Lauf stehen unten.
  - **EV-W03.1 · PASS am 12. Dezember 2026.** SQL 30 über die gebundene
    Supabase CLI 2.121.0 einmal angewendet, Exit 0. SHA-256
    `eb5d7412ee00eb8f92c15324cce53365a1b534ab34923f39a08e7354c7fb7123`.
    Genau ein inaktiver W3-Cron im exakten Plan, null Cron-History
    und Registerzeilen. Register-RLS, privates Schema und zwei begrenzte
    RPC-Grants grün. Incidents, Protein und beide Aufräumjobs exakt.
  - **EV-W03.2 · PASS am 12. Dezember 2026.** Unter G-03-DEPLOY und
    G-03-SECRET nur `midas-trendpilot-scheduler` bereitgestellt.
    Supabase v1, `ACTIVE`, `verify_jwt=false`, seine einzige Quelle
    stimmt exakt mit dem Reviewstand überein. SHA-256
    `0d6c38a0d123b6375d4019c2c0948d3742938dee6c4984f3008ca6750f6abdf3`.
    Fachhandler v37 mit identischem Bundle/Flag unverändert.
    W3-Cron inaktiv, Register leer, bisheriger GitHub-Workflow aktiv.
    Null wartende oder laufende GitHub-Aufrufe beim Metadatenabgleich.
    Noch keine Fachverarbeitung ausgelöst.
  - **EV-W03.3 · PASS.** G-03-GITHUB und G-03-CRON ausdrücklich erteilt.
    Nur Trendpilot Weekly auf `disabled_manually` gestellt. Letzter
    Lauf blieb der abgeschlossene Aufruf vom 8. Dezember, keine
    wartenden oder aktiven Läufe. Drain bestätigt. Geprüfte
    Aktivierungsdatei `activate-trendpilot.sql` einmal angewendet.
    Der exakte aktive Dauerjob ist bestätigt, Register leer.
  - **EV-W03.4 · PASS für Vorbereitung.** Einmaltermin gemäß EV-R03
    transaktional geschaltet. Der produktive Abgleich vor dem
    vorgesehenen Tick bestätigt das exakte Zeitprädikat, die Sperre
    von Folgeminute und Folgewoche und die erhaltene reguläre
    Freitagsfälligkeit. Register blieb bis zur Beobachtung leer.

### EV-R03 – Produktiver Trendpilot-Termin

- **EX03-T04 PASS für den vorgezogenen produktiven Termin.**
  Am 12. Dezember 2026 startete Cron um 20:25:00.178 Uhr Wien. Claim
  um 20:25:03.115, bestätigte Verarbeitung ohne Event-Ergebnisse
  `processed_without_events` um 20:25:04.232, Fachhandler HTTP 200,
  Wake 204. Cron endete erfolgreich um 20:25:04.264 Uhr. Genau eine
  Registerzeile und genau ein geplanter Cron-Lauf. Die Verarbeitung
  bestätigt das erwartete Wiener Fenster 18. Oktober bis
  einschließlich 12. Dezember. Die Event-Klasse belegt für sich
  keine State-Schreibwirkung.
  - Stephan hat unter G-03-RUN ausdrücklich einen einmalig
    vorgezogenen geplanten Lauf mit Rückstellung freigegeben.
    Gewählter Termin 12. Dezember 2026 um 20:25 Uhr Wien,
    erwartetes Fachfenster 18. Oktober bis 12. Dezember einschließlich.
  - **Nativer Delta-Review S2/S3/S4R · PASS.** Nur die Zeitkandidaten
    des einen aktiven W3-Jobs und die zwei passenden Zeit-/Jobprädikate
    erhalten temporär den exakt datierten Testslot. Reguläre Wiener
    Fälligkeit, bereitgestellte Bundles und EV-CR03 bleiben erhalten. Isoliert sind
    Einmalminute, Folgeminute, Folgewoche, Winter-/Sommerfreitag,
    Rerun-Verweigerung und exakte Wiederherstellung grün. Forward und
    Revert sind transaktional an das jeweilige Preimage gebunden.
    Dateien `arm-trendpilot-test.sql` und `restore-trendpilot-weekly.sql`
    im EX-03-Preimage-Verzeichnis. Vorwärts SHA-256
    `9b9c9303131e0b67b615c9006ff8503b7bc530e7d70f7500926c098a7df6cc25`,
    Rückstellung SHA-256
    `64708af39daa691f4885ba424012bdeebc8dfe1bc7ae5c7234f6c8dd8fc30054`.
  - **Rückwegdisposition.** Stephan akzeptiert den isolierten
    Rückbau und den dokumentierten früheren GitHub-Aufruf. Ein neuer
    produktiver geplanter GitHub-Rücklauf bleibt `NOT_RUN`.
  - **Rückstellung und Integration PASS.** UTC-Cron unverändert.
    Beide W3-Prädikatquellen exakt wie im Ausgangsstand. Testslot
    entfernt, Freitag 02:00 Uhr Wien im Winter und Sommer fällig.
    Genau fünf aktive Jobs mit exaktem Plan, Command, Datenbank
    und Rolle. Trendpilot, Incidents und Protein sind den drei
    Fachjobs zugeordnet. Medikationsretention und Push-Hygiene
    entsprechen ihrem Preimage. Einzelbelege
    [EV-R01](#ev-r01--produktiver-incidents-termin) und
    [EV-R02](#ev-r02--produktiver-protein-termin).
  - **Erster regulärer Trendpilot-Freitag · NOT_RUN.** Solltermin ist
    18. Dezember um 02:00 Uhr Wien. Der reduzierte Terminpostcheck
    `ev-r03-read-only.sql` liegt im EX-03-Preimage-Verzeichnis.
    Der erste reguläre Protein-Freitag und dessen produktiver
    GitHub-Rücklauf behalten den Status aus EV-R02.
- **EV-W03.5 · PASS am 12. Dezember 2026.** G-03-PUBLISH erteilt.
  [Commit][publish03] mit 15 eigenen Pfaden auf GitHub `main`
  veröffentlicht und lokal abgeglichen. Der Trendpilot-Workflow ist
  `deleted`, der Workflowblob fehlt auf `main`. Der einzige
  Workflow-Diff ist diese Entfernung. Der Produktivpostcheck bestätigt
  alle fünf Cron-Postimages und genau einen Trendpilot-Laufbefund.
- **EV-CR01 · CodeRabbit für EX-01**
  - CLI 0.9.0, `review --agent --uncommitted`, 12. Dezember 2026.
    Sollumfang sind SQL 28 und sein Rollback, Edgeindex und Test,
    `backend/supabase/config.toml` und `incidents-scheduler-cutover.md`.
    Fremde Dirtyarbeit und Planungsdateien sind vom Review isoliert.
  - I/CLI 1 · Startfehler. Der kanonische WSL-Shim meldete, dass er im
    Windows-Worktree kein Git-Repository findet. Kein Reviewabschluss.
  - I/R/CLI 2 · Identischer Aufruf auf einem lokalen Clone mit eigenem
    Git-Verzeichnis. WSL erkannte vorher das Repository und exakt die sechs
    Solldateien. Exit 0 und `review_completed` mit exakt sechs geprüften
    Dateien und einem Finding. Kostenloser CLI-Kanal.
  - **CR01-F01 · P1 · lokal behoben.** Die SQL-Erweiterungsversion `1.6`
    unterscheidet 1.6.0 und 1.6.1 nicht. Die 1.6.0-Quelle bestätigt die
    Drei-Sekunden-Option in Sekunden. SQL 28 nutzt seit dem Fix diese Option.
    Der betroffene EX01-T02-TLS-Tick lief danach erneut geplant im
    netzisolierten Container. Ergebnis `accepted`, Wake 204, Fachstub 200.
    [Optionsliste 1.6.0][http-options]
  - V/CLI 3 · Verifikation des Host-Kompatibilitätsfixes, nach gezieltem
    T02-Retest. Exit 1, `errorType=auth`, `Authentication required`,
    `recoverable=false`. Kein Abschlussereignis, keine Ist-Dateiliste und
    keine Verifikationsfindings. Verbrauch I 1, V 1, R 1, C 3. Rest
    I 0, V 0, R 0, C 0. Verifikation `GAP`. Der tatsächlich abgeschlossene
    Initialreview und der lokale Retest bleiben gültig. Keine neue
    Auth-/Setupaktion. Wiedereinstieg nach Ownerdisposition oder echtem
    Verifikationsnachweis im VS-Code-Kanal.
  - **Ownerdisposition, 12. Dezember 2026.** Stephan akzeptiert den exakt
    abgedeckten Initialreview und gezielten TLS-Retest für diesen Fix und
    gibt den Lesepreflight frei. Der externe V-Abschluss bleibt `GAP`.
- **EV-CR02 · CodeRabbit für EX-02**
  - CLI 0.9.9 am 12. Dezember 2026. `auth status --agent` meldete
    `authenticated=true`. Der getrennte Review-Berechtigungsstatus ist
    `reauthentication_required`. Er wurde erst nach dem fehlgeschlagenen
    Start gesondert ausgewertet.
  - Sollumfang sind SQL 29, Rollback und SQL-Fixture, Edge-Relay und
    dessen Tests, Protein-Handler und dessen Integrationstest, Config,
    Protein-Cutover-Runbook und die neuen PT-Fälle. Ausschließlich
    eigene Änderungen im isolierten Checkout. Reviewbudget
    I/V/R/C gemäß [BLUEPRINT][blueprint].
  - I/CLI 1 · `review --agent --uncommitted -c AGENTS.md` im isolierten
    Checkout. Git meldete die zehn Solldateien. Exit 1, `errorType=auth`,
    `Authentication required`, `recoverable=false`. Kein Reviewende,
    keine geprüfte Ist-Dateiliste und keine Reviewfindings belegbar.
    Verbrauch I 1, V 0, R 0, C 1. Rest I 0, V 1, R 1, C 2.
    **GAP.** Wiedereinstieg am offenen Initialzweck nach gebundener
    Auth-Wiederherstellung, abgeschlossenem VS-Code-Review oder
    ausdrücklicher Ownerdisposition. Keine Wiederholung auf bestehender Auth.
  - Stephan erteilte eine begrenzte CLI-Reauthentifizierung. OAuth
    wurde über bestehenden Browser und Callback erfolgreich abgeschlossen.
    Der Retry bedient den offenen Initialzweck. Die geprüfte Authwirkung
    ist von Reviewabschluss und Dateiscope unabhängig.
  - I/R/CLI 2 · Identischer Reviewzweck und Aufruf nach bestätigter
    Auth-Wiederherstellung. Exit 0, `review_completed`. Die zehn
    `reviewedFiles` entsprechen exakt der Sollmenge, null Issues.
    `PASS` für den Initialreview. Review-ID nicht ausgegeben.
    Verbrauch I 1, V 0, R 1, C 2. Rest I 0, V 1, R 0, C 1.
- **EV-CR03 · PASS am 12. Dezember 2026.**
  - CLI 0.9.9 am kanonischen Windows-/WSL-Einstieg. Status
    `authenticated=true`. Der isolierte Review-Checkout hat neun
    Soll-Dateien aus SQL, Config, Relay, Fixtures, QA und Runbook.
    Der bestehende fremde QA-Diff fehlt im Review-Diff.
  - I/CLI 1 · Technischer Abbruch vor dem Dateireview. Die WSL-Git-
    Auflösung konnte den Windows-Alternates-Pfad nicht lesen. Kein
    belegter Reviewabschluss oder Dateiscope.
  - I/CLI 2 via R · Eigene Clone-Objekte materialisiert und Alternates
    im isolierten Checkout entfernt. WSL bestätigt HEAD und exakt die
    neun Soll-Dateien. Identischer Initialreview mit
    `coderabbit review --agent --uncommitted -c AGENTS.md`. Exit 0,
    `complete` und exakte Übereinstimmung der neun `reviewedFiles`.
    Null bestätigte `finding`-Events.
  - Ein `unverified_finding` fragte nach möglicher Teilwirkung vor
    HTTP 502 `Activity snapshot unavailable`. Nativer Sourceabgleich
    bestätigt, dass die Snapshot-Abfrage vor sämtlichen State- und
    Event-Upserts liegt. Ihre typisierte Fehlerklasse kommt nur vom
    Snapshot-Runtimepfad. Generische Handlerfehler nach möglichen
    Writes bleiben `unknown`. Kein Fix erforderlich. Der produktive
    Bundle-Abgleich EV-PRE03 bestätigt dieselbe Fachhandlerquelle.
  - Verbrauch I 1, V 0, R 1, C 2. Rest I 0, V 1, R 0, C 1.

Die Nachweise führen produktive Wirkungen und verbleibende Beobachtungen
gemäß [BLUEPRINT-Evidence][blueprint-evidence].

### EV-S603 – Integrierter S6-Abschluss

- **PASS am 12. Dezember 2026.** Nativer Abschlussabgleich für EX-03
  und den Parent. Fach-/Backend-/Betriebsdoku, SQL/HOW-TO,
  Operatorzuordnung, PT-020/PT-021 und Changelog auf [main][publish03]
  veröffentlicht. GitHub und lokales `main` identisch. Nur der alte
  Trendpilot-Workflow wurde aus den Workflow-Dateien entfernt.
- [EV-R01](#ev-r01--produktiver-incidents-termin),
  [EV-R02](#ev-r02--produktiver-protein-termin) und
  [EV-R03](#ev-r03--produktiver-trendpilot-termin) tragen die Lauf- und
  Rückwegnachweise. Die drei Fachzeitgeber und die zwei unveränderten
  Aufräumjobs sind nach Veröffentlichung produktiv exakt abgeglichen.
  Keine erneuten produktiven Läufe von Incidents oder Protein ausgelöst.
- EX-03, Strategie, Parent und Evidence sind lokal archiviert. Die
  beiden Vorgängerarchive verweisen auf die neuen Archivpfade.
  UTF-8, Pfade/Anker, differenzieller Markdownlint, Git-Scope und
  Whitespace geprüft. Neun geschützte Dateien bytegleich, vier
  vorbestehende Doku-Diffs exakt erhalten, Eintrittsstaging erhalten.
- Die früheren Startprompts für [EX-01][prompt01], [EX-02][prompt02] und
  [EX-03][prompt03] liegen bytegleich als historische Übergaben im Archiv.
- **Verbleibende Beobachtungen.** Die ersten regulären Freitagsläufe
  von Protein und Trendpilot, produktive geplante GitHub-Rückläufe
  und Android sind `NOT_RUN`. Der Incidents-Regellauf belegt
  fachlichen Leerlauf. Reale Pushannahme und Desktop-Sichtanzeige
  bleiben getrennte, unbeobachtete Aussagen aus EV-R01.
  W3 und der Parent sind `DONE / S6 / STOP`.

### EV-R02 – Reduzierter Terminpostcheck

Ab 18. Dezember 2026, 02:05 Uhr Wien im bestätigten MIDAS-Produktivprojekt
unter G-02-RUN ausführen. Leere Listen lassen einen fehlenden Cron-Lauf
bzw. Registereintrag sichtbar. Der fachlich inaktive UTC-Kandidat um
00:00 UTC fällt vor dieses Prüffenster.

```sql
with cron_term as (
  select d.runid, d.status, d.start_time, d.end_time
  from cron.job_run_details d
  join cron.job j on j.jobid = d.jobid
  where j.jobname = 'midas-protein-targets-weekly'
    and d.start_time >= timestamptz '2026-12-18 01:00:00+00'
    and d.start_time <  timestamptz '2026-12-18 01:05:00+00'
), protein_term as (
  select tick_at, state, claimed_at, finished_at, http_status,
    wake_status, wake_error
  from midas_protein_scheduler.tick_runs
  where tick_at = timestamptz '2026-12-18 01:00:00+00'
)
select
  coalesce((select jsonb_agg(c order by c.start_time) from cron_term c),
    '[]'::jsonb) as cron_runs,
  coalesce((select jsonb_agg(p) from protein_term p),
    '[]'::jsonb) as protein_results;
```

[parent]: <MIDAS Zeitjobs Rolling Wave Roadmap (DONE).md>
[ex01]: <MIDAS Zeitjobs EX-01 Incidents Push (DONE).md>
[ex02]: <MIDAS Zeitjobs EX-02 Protein Targets (DONE).md>
[ex03]: <MIDAS Zeitjobs EX-03 Trendpilot und Integration (DONE).md>
[c4]: <MIDAS Activity V2 C4 Activity Truth and Protein Relevance Evidence (DONE).md#s43-protein--lokales-postimage-ev-c4-l03>
[gh-disable]: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows
[pg-cron]: https://github.com/citusdata/pg_cron#how-pg_cron-works

[incidents]: https://github.com/stephanschabuss97-design/M.I.D.A.S./actions/workflows/incidents-push.yml
[incidents-last]: https://github.com/stephanschabuss97-design/M.I.D.A.S./actions/runs/48913480021
[publish01]: https://github.com/stephanschabuss97-design/M.I.D.A.S./commit/fdd11807a22c69102dbb33b4650eadb426ffedc5
[publish02]: https://github.com/stephanschabuss97-design/M.I.D.A.S./commit/0c2772d5580b7472d7fd2b23dae65bf5bf1ae069
[publish03]: https://github.com/stephanschabuss97-design/M.I.D.A.S./commit/eb52f7f62d7cc0dcdde7f7443afdcde05ff61c97
[prompt01]: <MIDAS Startprompt ZEIT-EX-01 (DONE).md>
[prompt02]: <MIDAS Startprompt ZEIT-EX-02 (DONE).md>
[prompt03]: <MIDAS Startprompt ZEIT-EX-03 (DONE).md>
[http-source]: https://github.com/pramsey/pgsql-http/blob/v1.6.0/http.c#L1058-L1065
[trend-p15]: <qa/MIDAS Historical QA Phases 2025-2026.md>
[trend-r13]: <MIDAS Activity V2 R13 Read-Consumer Activation and V1 Parity Evidence (DONE).md>
[http-options]: https://github.com/pramsey/pgsql-http/blob/v1.6.0/http.c#L134-L141
[http-source-patch]: https://github.com/pramsey/pgsql-http/blob/v1.6.1/http.c#L1086-L1093
[curl-redirect]: https://curl.se/libcurl/c/CURLOPT_FOLLOWLOCATION.html
[pg-net-source]: https://github.com/supabase/pg_net/blob/v0.19.5/src/core.c#L99-L112
[net-acl]: https://supabase.com/kb/troubleshooting/revoking-access-to-pg_net-objects-has-no-effect-0bbc16
[protein]: https://github.com/stephanschabuss97-design/M.I.D.A.S./actions/runs/48820059729
[trendpilot]: https://github.com/stephanschabuss97-design/M.I.D.A.S./actions/runs/48051938931
[midas-betriebsgrenzen]: ../../backend/README.md#produktive-sql--und-workflowgrenzen
[blueprint]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md#coderabbit-geltung-budget-und-fehlerdisposition
[blueprint-evidence]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md#technische-evidence-gemeinsame-struktur
