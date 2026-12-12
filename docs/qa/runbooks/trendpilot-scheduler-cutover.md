# Trendpilot Weekly umschalten und Zeitjobs abgleichen

Dieses Runbook gehört zu [PT-020 und PT-021][qa]. Supabase Cron weckt
`midas-trendpilot-scheduler`. Die Vermittlung ruft `midas-trendpilot`
mit `{"trigger":"scheduler"}` auf. Der Fachhandler prüft den festen Owner
und bestimmt die Wiener Standardrange. Ein produktiver Lauf kann
Trendpilot-State und Events schreiben.

## Voraussetzungen und Preflight

- EV-L03, nativen Full Review und EV-CR03 in der gemeinsamen Evidence
  abgleichen. Für den lokalen Check SQL 28, SQL 29, [SQL 30][forward] und
  die [SQL-Fixture][fixture] in einer verwerfbaren PostgreSQL-Instanz ohne
  Netz und Portfreigaben ausführen. Für einen beschleunigten Cron-Tick nur
  dort Zeitprädikat und erwarteten Jobtakt anpassen. Eine TLS-Testidentität
  am fest verdrahteten Host auf Loopback binden. Der Stub prüft den Pfad,
  lehnt einen `apikey` ab, beansprucht den Bearer einmal und schreibt
  das reduzierte Fixture-Ergebnis. Danach Pause, Drain und Rückbau prüfen.
  Deno-Fixtures aus PT-020 verwenden synthetische Antworten. Vom Repo-Root
  ausführen:

  ```powershell
  deno test --cached-only --no-lock --filter PT-020 `
    backend/supabase/functions/midas-trendpilot-scheduler/index_test.ts `
    backend/supabase/functions/midas-trendpilot/handler-integration_test.ts
  ```

- Nach eigener Lesefreigabe in der Zieldatenbank `postgres` prüfen.
  UTC-Cron, Run-History, Logging ohne Credential-Parameter und mindestens
  zwei gleichzeitig verfügbare Cron-Startplätze für die beiden Wochenjobs
  zum selben Wiener Termin bestätigen. Das HTTP-Budget beträgt
  35 Sekunden. `http` 1.6 liegt im privaten W1-Schema und ist für
  `postgres` nutzbar. Vor Provisionierung fehlen W3-Job, W3-Schema, beide
  W3-RPCs und andere Trendpilot-Cron-Caller. Die vier bestehenden Cron-Jobs
  nur über reduzierte Metadaten und booleschen Command-Abgleich lesen.
- Ziel und fachliches Deploy-Bundle wertfrei mit der geprüften Quelle
  abgleichen. Der vorhandene Handler bleibt deployseitig unberührt.
  `SUPABASE_URL` bindet das Relay an das bestätigte Projekt. Die
  bestehenden Secret-Map-Namen `default` und `trendpilot_scheduler`
  getrennt bestätigen. `default` nutzt nur die beiden festen RPCs.
  `trendpilot_scheduler` entspricht `TRENDPILOT_SECRET_KEY` und geht nur
  als `apikey` an den Fachhandler. Die Gleichheit der bestehenden
  Owner-Konfiguration `TRENDPILOT_USER_ID` und `MIDAS_OWNER_USER_ID`
  wertfrei prüfen. Kein Schlüsselwert und keine Owner-ID in der Evidence.
  Die Vermittlung braucht keinen Vault-Eintrag.
- GitHub-`main`, Blob, Workflowzustand und wartende/aktive Runs abgleichen.
  Der Name `TRENDPILOT_URL` belegt allein keine Zielgleichheit. Eine
  passende bestätigte Operatorzuordnung oder einen eindeutig korrelierten
  reduzierten Provider-Nachweis verwenden. Kein Dispatch und keine
  Rohlogs für die Bindungsprüfung. Bei Drift, fehlender Autorität oder
  unklarer Wirkung an der betroffenen Grenze stoppen.

## Vorwärtsweg

1. Nach SQL-Schreibfreigabe [SQL 30][forward] einmal provisionieren.
   Genau ein zunächst inaktiver Job `midas-trendpilot-weekly` in
   `postgres` mit UTC-Cron `0 0,1 * * 5` und Command
   `call midas_trendpilot_scheduler.run_tick()`. Nur der fällige Wiener
   Freitag um 02:00 Uhr erzeugt Wake und Registereintrag. RLS, effektive
   ACL, leeres Register und die vier geschützten Postimages prüfen.
2. Unter der konkreten Bindungs- und Deploy-Freigabe nur
   `midas-trendpilot-scheduler` deployen. Projekt, Version,
   `verify_jwt=false` und exaktes geprüftes Relay-Bundle bestätigen.
   Cron bleibt inaktiv.
3. Unter eigener Freigabe den GitHub-Workflow pausieren.
   `disabled_manually` bestätigen und wartende, laufende sowie
   wiederholbare Starts klären. Ein Runner-Abbruch oder Timeout kann
   eine laufende Edge-Ausführung hinterlassen. Die GitHub-YAML bis zum
   erfolgreichen Wechsel als Rückbild behalten.
4. Nach bestätigtem Drain mit Aktivierungs- und Laufautorität genau den
   abgeglichenen Trendpilot-Cron über `cron.alter_job` aktivieren.
   Genau eine aktive Produktionsquelle für Trendpilot und die vier
   geschützten Postimages bestätigen. Den echten freigegebenen Termin
   abwarten. Ein vorgezogener Termin braucht eigene Freigabe.
5. Beginn und Ende des Cron-Laufs, Claim, Finish, Wake- und HTTP-Status
   aus reduziertem Register und Cron-History korrelieren. Das erwartete
   Wiener Datum des Ticks und die 55 Kalendertage davor bilden die Range.
   Eine bestätigte Verarbeitung besagt, dass die Relay-Prüfung für diese
   Range grün war. Nach Abnahme und separater Git-Freigabe die alte YAML
   samt Zeittrigger und Dispatch auf `main` stilllegen. Workflowpfad,
   Remote-Zustand und genau einen aktiven Zeitgeber erneut prüfen.

## Befund, Pause und Rückführung

- Der Registerauszug erlaubt `tick_at`, `state`, `claimed_at`,
  `finished_at`, `resolved_at`, `http_status`, `wake_status` und
  `wake_error`. Cron-History nur mit Status und Start-/Endzeit abgleichen.
  Ein fehlender Registereintrag muss sichtbar bleiben. Der zweite
  UTC-Kandidat erzeugt regulär keinen Registereintrag.
- `processed_with_events` und `processed_without_events` stehen für
  erfolgreich bestätigte Verarbeitung. Ein leeres Ergebnis kann mit
  fortgeschriebenem State einhergehen. `error` steht für belegtes
  Scheitern vor den Fachwrites. Bei `unknown`, offenem `claimed` oder
  widersprüchlichem Zeitbild wegen möglicher Teilwirkung stoppen und
  klären. `blocked` hat keinen neuen Fachaufruf ausgelöst. Kein alter
  Termin wird automatisch nachgeholt.
- Bei Rückwegfreigabe zuerst den Trendpilot-Cron pausieren. Offene Tokens
  ablaufen lassen und das tatsächliche Ende aller Aufrufe feststellen.
  Erst nach bestätigtem Drain einen stehen gebliebenen Claim als
  `unknown` auflösen und seinen Token-Hash entfernen oder beim
  bestehenden `unknown` `resolved_at` setzen. State, Events und ACKs
  bleiben erhalten. Unklare Schreibwirkung vor einem neuen Aufruf klären.
- GitHub erst nach Drain und eigener Freigabe reaktivieren. Ist die YAML
  bereits entfernt, braucht es eine separat autorisierte Wiederherstellung
  des geprüften Blobs bzw. eines genehmigten Callers. Die alte YAML kann
  eine ungekürzte Fachantwort ausgeben. Diese Wirkung verlangt eine
  ausdrückliche Entscheidung. Ein beobachteter geplanter GitHub-Lauf
  belegt den Rückweg. Ohne diesen bleibt der Rückweg offen oder benötigt
  eine ausdrückliche Abnahmeentscheidung.
- Für vollständigen Rückbau zuerst den reduzierten Registerauszug sichern.
  Der [SQL-Rückbau][rollback] verlangt einen pausierten und abgeklärten
  W3-Job mit dem exakten Takt. Das Relay nach Drain separat entfernen.
  W1, W2, beide Aufräumjobs und die gemeinsam genutzte HTTP-Extension
  bleiben erhalten.

## Integrierter Abgleich

- **Incidents Push** läuft über `midas-incidents-push` an den Wiener
  Schwellen mit zweitem Tick zehn Minuten später. Befund und Rückweg
  stehen in EV-R01 und im [Incidents-Runbook][incidents].
- **Protein Targets** läuft über `midas-protein-targets-weekly`, Freitag
  02:00 Uhr Wien. Befund und Rückweg stehen in EV-R02 und im
  [Protein-Runbook][protein].
- **Trendpilot** läuft über `midas-trendpilot-weekly` am Freitag um
  02:00 Uhr Wien. EV-R03 hält den Laufbefund fest.
- **Medikationsretention** läuft über `midas-medication-retention-daily`
  mit `15 3 * * *` UTC. **Push-Hygiene** läuft über
  `midas-push-hygiene-weekly` mit `45 3 * * 0` UTC. Beide aktiven
  Konfigurationen einschließlich Command, DB und Rolle gegen EV-PRE01/02
  abgleichen.

EV-PRE03 führt den Lesepreflight, EV-W03 die einzeln freigegebenen
produktiven Wirkungen. EV-R03 verbindet Trendpilot-Termin und Befund mit
dem Ist-Abgleich der anderen Jobs. Gültige frühere Laufnachweise werden
bei unverändertem Vertrag übernommen. Der erste reguläre Protein-Freitag
und ein produktiver Protein-GitHub-Rücklauf behalten den dokumentierten
Status aus EV-R02. Android gehört zu keinem dieser Postchecks.

[qa]: ../push-trendpilot.md#pt-020---trendpilot-zeitjob-bindet-den-fachhandler-und-sein-datumsfenster
[forward]: ../../../sql/30_Trendpilot_Scheduler.sql
[rollback]: ../../../sql/30_Trendpilot_Scheduler_Rollback.sql
[fixture]: ../../../sql/tests/30_Trendpilot_Scheduler_fixture.sql
[incidents]: incidents-scheduler-cutover.md
[protein]: protein-scheduler-cutover.md
