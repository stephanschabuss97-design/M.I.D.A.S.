# Protein Targets Weekly umschalten und zurückführen

Dieses Runbook gehört zu [PT-018 und PT-019][qa]. Cron weckt
`midas-protein-scheduler`. Die Vermittlung ruft `midas-protein-targets`
mit dem unveränderten Scheduler-Payload ohne `force` auf. Die Function
prüft weiterhin den festen Owner. Stephan gibt produktive Wirkungen
jeweils für das konkrete Ziel und den geprüften Stand frei.

## Voraussetzungen und Preflight

- EV-L02, nativen Full Review und EV-CR02 in der gemeinsamen Zeitjob-Evidence
  abgleichen. Reproduzierbarer lokaler SQL-Check in einer verwerfbaren
  PostgreSQL-Instanz ohne Netzwerk und Portfreigaben. `pg_cron`, danach
  SQL 28 und [SQL 29][forward] provisionieren. Die [SQL-Fixture][fixture]
  gegen die inaktiven Jobs ausführen. Für einen beschleunigten TLS-Wake
  ausschließlich in dieser Instanz das Zeitprädikat und den erwarteten
  Fixture-Takt anpassen. Verwerfbare TLS-Identität am exakten Zielnamen auf
  Loopback binden. Stub lehnt `apikey` ab, beansprucht den Bearer einmal
  über die neue RPC und beendet den simulierten Fachlauf. Danach Pause,
  Drain, Wiederherstellung des exakten Job-Takts und SQL-Rückbau prüfen.
- Unter der freigegebenen SQL-Lesegrenze für die Zieldatenbank `postgres`
  Cron in UTC, Run-History, Timeout und Logging für den Jobkontext prüfen.
  Das HTTP-Budget beträgt 35 Sekunden. Header-/Parameter-Debuglogging
  bleibt aus. `http` 1.6 muss im privaten Schema
  `midas_incidents_scheduler` liegen. Das W2-Schema, die beiden RPCs und
  ein anderweitiger Protein-Job müssen vor der Provisionierung fehlen.
  Incidents und die zwei aktiven Aufräumjobs als geschützte Postimages
  abgleichen. Keine ungefilterten Commands oder Fehlertexte ausgeben.
- Vorwärts- und Rückbild des tatsächlich deployten Protein-Handlers
  über Metadaten und abgeglichene Source-Identität binden. Die
  `default`- und `protein_targets_scheduler`-Einträge in
  `SUPABASE_SECRET_KEYS` wertfrei dem bestätigten Projekt zuordnen.
  `PROTEIN_TARGETS_SECRET_KEY` ist der bisherige GitHub-Name für den
  Protein-Schlüssel. Der Default-Key ist auf die beiden festen
  PostgREST-RPC-Aufrufe der Vermittlung begrenzt. Der Protein-Key geht nur
  an den fest verdrahteten Fachhandler als `apikey`. Kein produktiver
  Vault-Eintrag, keine neue Secret-Kopie. Owner-Namen und Gleichheitsbeleg
  für die bestehende Konfiguration gelten ohne Ausgabe der IDs.
- GitHub-`main`, Blob, Workflowzustand, jüngsten Run und wartende/aktive
  Runs abgleichen. Die Existenz des GitHub-Namens `PROTEIN_TARGETS_URL`
  alleine beweist keine Zielgleichheit. Dafür einen passenden
  Operator-Nachweis oder einen wertfreien, eindeutig korrelierten
  Provider-Nachweis zum festen Produktionspfad verwenden. Kein
  GitHub-Dispatch und keine Rohlogs für die Bindungsprüfung.
- Bei Ziel-, ACL-, Zeit-, Bundle- oder Source-Drift, fehlender Freigabe
  oder unklarer Wirkung an der betroffenen Grenze stoppen.

## Vorwärtsweg

1. Nach SQL-Schreibfreigabe [SQL 29][forward] einmal provisionieren. Genau
   ein Job `midas-protein-targets-weekly` in `postgres`, zunächst inaktiv,
   UTC-Cron `0 0,1 * * 5`, Command
   `call midas_protein_scheduler.run_tick()`. Nur die passende Wiener
   Freitagstunde um 02:00 Uhr erzeugt Wake und Eintrag. Geänderte Objekte,
   effektive ACL, RLS, leeres Register und geschützte W1-/Aufräumjob-
   Postimages prüfen. Der Rerun bricht ab.
2. Unter der konkreten Deploy-Freigabe zuerst die mit dem alten Caller
   kompatible Fehlerdifferenzierung im Fachhandler, dann die zusätzliche
   Vermittlung mit eigenem Claim-Guard deployen. Jeweils deploytes Bundle,
   Ziel, Version und unveränderte Gateway-Einstellung des Fachhandlers
   beziehungsweise `verify_jwt=false` der Vermittlung prüfen. Der Cron
   bleibt inaktiv.
3. Unter eigener Freigabe den alten Workflow remote deaktivieren und
   `disabled_manually` bestätigen. Wartende, aktive und wiederholbare
   Starts abklären. Ein Runner-Timeout oder Abbruch kann eine noch laufende
   Edge-Ausführung hinterlassen. Den neuen Job erst nach bestätigtem
   Drain einschalten. Trigger und Dispatch bleiben zunächst versioniert.
4. Unter Aktivierungs- und Laufautorität genau den abgeglichenen Job über
   `cron.alter_job` aktivieren. Nochmals einen aktiven Protein-Zeitgeber
   und die geschützten Postimages prüfen. Der erste reguläre Freitagstermin
   belegt die tatsächliche Weiterleitung. Den alten Dispatch und einen
   erzwungenen Ersatzlauf auslassen.
5. Sollzeit, tatsächliche Cron-Startzeit, Wake-/HTTP-Status, Claim,
   Endstatus und Verarbeitung im erlaubten Auszug verbinden. Nach
   bestandener Abnahme unter eigener Git-Freigabe die alte YAML mit
   Zeittrigger und Dispatch auf `main` stilllegen. Pfad, gezielten
   GitHub-Zustand und genau einen aktiven Zeitgeber erneut prüfen.

## Befund, Pause und Rückweg

- Der Registerauszug erlaubt `tick_at`, `state`, `claimed_at`,
  `finished_at`, `resolved_at`, `http_status`, `wake_status` und
  `wake_error`. Der Soll-/Ist-Vergleich erkennt auch eine fehlende
  Registerzeile. Die zweite UTC-Kandidatenstunde erzeugt regulär keinen
  Eintrag. Eine fehlende oder abgelaufene Beanspruchung bleibt sichtbar.
- `updated` bezeichnet den Update-Erfolg gemäß Handler. `unchanged`
  steht für den zulässigen Cooldown-Skip. `inputs_unavailable` mit 200
  ist ein kontrollierter Skip bei fehlender Grundlage, mit 400 oder 500
  ein belegter Eingabefehler. Einen akzeptierten Skip mit dem gültigen
  Nachweis des Profil-Schreibpfads belegen. `error` ist ein bestätigter
  Fehler. Bei `unknown`, offenem `claimed` oder erkennbarer Drift die
  unklare Wirkung klären. `blocked` hat keinen Fachaufruf ausgelöst.
- Unter freigegebenem Rückweg den Protein-Cron pausieren, offene
  Berechtigungen ablaufen lassen und das tatsächliche Ende aller
  Aufrufe feststellen. Ein ungelöstes `unknown` oder `claimed` sperrt
  Folgetermine. Nur nach dokumentierter Bestätigung, dass der Aufruf
  beendet ist, darf der Operator einen offenen Claim als `unknown`
  auflösen und dabei den Token-Hash entfernen oder beim bestehenden
  `unknown` `resolved_at` setzen. Unklare Profilwirkung festhalten
  und keine alten Termine wiederholen.
- Rückkehr zu GitHub erst nach Drain und eigener Freigabe. Vor einer
  Reaktivierung prüfen, dass das abgeglichene Preimage verfügbar ist
  oder die genehmigte Fassung auf `main` wiederhergestellt wurde.
  Der alte Caller kann eine ungekürzte Antwort ausgeben. Diese
  Wirkung verlangt eine ausdrückliche Entscheidung. Ein beobachteter
  geplanter GitHub-Lauf ist Rückwegnachweis. Solange dieser fehlt,
  bleibt die Abnahme ohne eigene Ausnahme offen.
- Für vollständigen Rückbau zuerst den reduzierten Registerauszug
  sichern. Nur den pausierten und abgeklärten W2-Job und seine Objekte
  mit [Rollback-SQL][rollback] abbauen. Die zusätzliche Edge-Vermittlung
  nach Drain separat entfernen. Eine Wiederherstellung des
  Protein-Bundles ist ein eigener, identitätsgebundener Deploy.
  Incidents und das gemeinsam verwendete HTTP bleiben betriebsfähig.

## Evidence

EV-PRE02 führt Preflight und Freigaben, EV-W02 jede produktive Wirkung.
EV-R02 hält Wochenlauf, fachlichen Befund, Rückführung und bestätigte
Stilllegung fest. Der Handler gibt seine bestehenden Produktantworten an
die App. Prozess- und Evidence-Ausgaben enthalten nur reduzierte Statusdaten.

[qa]: ../push-trendpilot.md#pt-018---protein-zeitjob-bindet-den-fachhandler-und-seinen-status
[forward]: ../../../sql/29_Protein_Targets_Scheduler.sql
[rollback]: ../../../sql/29_Protein_Targets_Scheduler_Rollback.sql
[fixture]: ../../../sql/tests/29_Protein_Targets_Scheduler_fixture.sql
