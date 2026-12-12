# Incidents-Zeitgeber umschalten und zurückführen

Dieses Runbook gehört zu [PT-010][qa]. Der Aufrufweg verbindet
einen privaten `pg_cron`-Job mit der Edge Function `midas-incidents-scheduler`.
Der bisherige Fachhandler `midas-incident-push` wertet denselben Scheduler-
Request aus wie bisher. Ausgeführt wird ausschließlich, was Stephan unter
dem entsprechenden Gate für das konkrete Ziel freigibt.

## Voraussetzungen und Preflight

- Isolierte Nachweise für Takt, private Aufrufgrenzen, Ergebnisreduktion und
  Rückweg in EV-L01 prüfen. Nativen Full Review und CodeRabbit aus EV-CR01
  abgleichen. Dateistände und benötigte Freigaben vorab anführen.
- Produktiven Read unter G-01-SQL ausschließlich auf Einstellungen, Rollen,
  Funktions-/Extension-Metadaten und den relevanten Cron-Katalog begrenzen.
  Ziel ist die MIDAS-Datenbank `postgres`, Cron-Zeitzone `GMT`, `UTC` oder
  `Etc/UTC`. Für den Cron-Kontext `cron.log_run`, `statement_timeout` und
  reguläres Loglevel prüfen. Der SQL-Aufruf braucht das vereinbarte
  35-Sekunden-HTTP-Budget; Debuglogging für HTTP-Header muss aus sein.
  Prüfen, dass `http` und die neuen Objekte fehlen, die beiden
  Aufräumjobs den bekannten Abgleich bestehen und die neue private Aufrufgrenze
  für `postgres` umsetzbar ist. Keine Rohwerte, Store-Inhalte, Abo-Daten,
  ungefilterten Cron-Commands oder Cron-Fehlertexte ausgeben.
- GitHub-`main`, aktuellen `incidents-push.yml`-Stand, Workflowzustand,
  laufende und wartende Runs sowie die bisherige Dispatch-Wirkung anhand
  von Metadaten abgleichen. Bestehende Runs können fachlich schreiben.
- Wertfreie Bindung bestätigen. `incidents_push_scheduler` kommt in der
  neuen Vermittlung aus der projektseitig injizierten `SUPABASE_SECRET_KEYS`
  und bleibt im GitHub-Rückweg im bisherigen Store. Der Scheduler verbindet
  sich mit dem exakten Vermittlungspfad. Der kurzlebige Bearer wird im SQL-
  Lauf erzeugt und nur als Hash im privaten Register gespeichert.
- Bei Abweichung von Ziel, Object-ACL, Zeitbasis, `http`-Schema oder Version,
  einem fehlenden externen Review, fehlender Freigabe oder ungeklärtem
  Aufrufausgang an der betroffenen Grenze stoppen. Die Prüfung umfasst auch
  mögliche spätere reguläre Aufrufe.

## Vorwärtsweg

1. Nach SQL-Schreibfreigabe [SQL 28][forward] einmal provisionieren. Exakte
   neue Objekte, Cron-Command und Position prüfen. Der neue Job existiert
   genau einmal auf `postgres` und ist inaktiv. Die beiden bestehenden
   Aufräumjobs haben dasselbe Postimage wie davor. Die privaten Objekte sind
   über App-/API-Rollen nicht zugänglich. Nur `service_role` erhält die zwei
   eng begrenzten RPCs. Die SQL-Datei bricht bei einem Rerun ab.
2. Unter G-01-DEPLOY ausschließlich die zusätzliche Edge-Vermittlung
   bereitstellen. `verify_jwt=false` gehört zu ihrem eigenen Guard; ein
   Aufruf benötigt den gültigen, einmaligen Tick-Bearer. Zielprojekt,
   Versionsstand und Bundle prüfen. Ein fachlicher Prodaufruf hat eine
   eigene Freigabe. Der bestehende Fachhandler hat seinen eigenen Stand.
3. Unter G-01-GITHUB den bisherigen Workflow remote deaktivieren. Solange
   noch gestartete, wiederholbare, wartende oder unklar beendete Aufrufe
   wirksam sein können, den neuen Job inaktiv lassen. Ein abgeschlossener
   Runner nach Timeout belegt alleine kein Ende einer Edge-Ausführung.
   Keine ungeprüfte Wiederholung und keinen historischen Termin nachholen.
4. Nach bestätigter Pause und Drain unter eigener Cron-Aktivierungsfreigabe
   genau den abgeglichenen Job mit `cron.alter_job` aktivieren. Nochmals
   den einen aktiven Zeitgeber prüfen. Die alternative DNS-/Ausführungs-
   bindung und den Timeout über einen echten regulären Lauf belegen.
5. Sollzeit, tatsächliche Cron-Startzeit, Termin in Wiener Zeit, Wake-Status,
   Claim, HTTP-Status und erlaubte Ergebnisklasse zusammenführen. Ein
   legitimer Leerlauf kann den produktiven Termin beweisen. Synthetische
   Fachauswertung, Transportannahme und tatsächlich sichtbare Anzeige
   bleiben getrennte Evidence. Einen produktiven Diagnose-Push nur unter
   eigener Freigabe und mit bestätigtem Empfängerscope auslösen.
6. Nach Abnahme und eigener Git-Autorität Zeittrigger und bisherige
   Dispatchs auf `main` versioniert stilllegen. Workflow bis zum Postcheck
   deaktiviert lassen. Den Schritt dokumentieren und den produktiven Branch
   direkt prüfen. Ein GitHub-Run oder ein Test-Push ersetzt den Terminnachweis
   des neuen Jobs nicht.

## Ergebnis, Pause und Rückweg

- Der erlaubte Registerauszug enthält `tick_at`, `state`, `claimed_at`,
  `finished_at`, `resolved_at`, `http_status`, `wake_status` und `wake_error`.
  `idle` bedeutet keine neue fällige Zustellung, `no_subscriptions` kein
  sendefähiges Abo, `accepted` vollständige und `partial` teilweise
  Transportannahme. `error` ist ein belegter Fehler. `unknown` oder ein
  stehen gebliebener `claimed`-Zustand blockiert Folgeticks. `pending` kann
  vor Ablauf noch beansprucht werden. `expired` setzt einen nicht rechtzeitig
  beanspruchten Tick voraus. `blocked` hatte keine Versandwirkung. Der
  Soll-/Ist-Vergleich erkennt Termine ohne Registerzeile.
- Bei möglicher Überlappung, Drift oder unbekanntem Ergebnis unter
  freigegebenem Rückweg den neuen Job pausieren. Offene einmalige Grants
  ablaufen lassen. Mit reduzierter Laufzeit-/Metadaten-Evidence laufende
  Aufrufe und fachliche Wirkung aufklären. Ein Schließen `claimed` →
  `unknown` mit Entfernen des Token-Hashs und Setzen von `resolved_at` oder
  das Auflösen eines bestehenden `unknown` braucht aktive Bestätigung des
  Operators, dass die Ausführung beendet ist. Ein verstrichener HTTP-Timeout
  genügt dafür nicht. Unsichere frühere fachliche Wirkung wird dokumentiert.
- Nach bestätigtem Drain kann der alte Workflow anhand des exakten
  Preimages und der genehmigten Dispatch-/Log-Disposition zurückkehren.
  Nur ein tatsächlich geplanter, beobachteter Lauf bestätigt diesen Rückweg.
  Eine zeitliche Lücke offen erfassen. Historische Ticks bleiben ausgespart.
- Zur separat freigegebenen Entfernung nur die eigene inaktive Installation
  gemäß [Rollback-SQL][rollback] abbauen. Vor dem Löschen den reduzierten
  eigenen Betriebsnachweis sichern. Abhängigkeiten oder fremde Nutzung des
  HTTP-Transports unterbrechen den Abbau. Die zusätzliche Edge Function kann
  nach bestätigtem Drain separat entfernt werden.

## Evidence

EV-PRE01 führt Preflight und Gates. EV-W01 erhält jede einzelne produktive
Wirkung. EV-R01 hält den Termin, die beobachtete Ebene, Recovery und die
versionierte GitHub-Stilllegung fest. Der geschützte Desktop-Ersatzpfad nutzt
ein frisches Loopback-Profil, die aktive Worker-Datei und synthetische
Nachrichten. Geräte-/Android-Zustellung bleibt außerhalb des Checks.

[qa]: ../push-trendpilot.md#pt-010---scheduler-vertrag-bleibt-gezielt-und-nachvollziehbar
[forward]: ../../../sql/28_Incidents_Push_Scheduler.sql
[rollback]: ../../../sql/28_Incidents_Push_Scheduler_Rollback.sql
