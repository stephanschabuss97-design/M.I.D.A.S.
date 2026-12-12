# MIDAS Zeitjobs – Strategie

Stand 12. Dezember 2026 · Entscheidungsvorschlag für Stephan ·
[Projektvertrag](../../AGENTS.md)

## Ziel

MIDAS soll tägliche Erinnerungen und wöchentliche Auswertungen auch in Monaten
ausführen, in denen das öffentliche Repo keine Aktivität hat. Das Alltagsziel
bleibt die rechtzeitige Erinnerung am Handy. Für den Umzug belegen wir die
geänderte Kette so weit wie möglich selbstständig am Desktop. Die tatsächliche
Android-Zustellung bleibt als eigenständige Beobachtung offen. Eine
Wochenberechnung ist nachvollziehbar, wenn Ausführung, Zeitraum und fachliches
Ergebnis prüfbar sind. Ein korrekter Lauf darf ohne neue Meldung enden.

Die drei Produktivzeitjobs **Incidents Push**, **Protein Targets Weekly** und
**Trendpilot Weekly** ziehen nacheinander um. Pro Job prüfen und modernisieren
wir den Scheduler, die aufgerufene Edge Function, ihre direkten Modulpfade, die
Ergebnisbeobachtung und den Rückweg. Der Umfang einer Codeänderung folgt dem
Befund. Bestehende fachliche Regeln, Arztvorgaben, Nutzerauthentifizierung und
persistierte Daten bleiben der Ausgangsvertrag. Eine Änderung daran braucht eine
eigene fachliche Entscheidung.

## Ausgangslage

- **Incidents Push**
  - 26 GitHub-Ticks täglich in ausgewählten UTC-Stunden für
    `midas-incident-push`. Bewertung in `Europe/Vienna`.
  - Am 10. und 11. Dezember insgesamt zwei sichtbare Läufe bei 52 vorgesehenen
    Ticks, beide vor dem ersten Wiener Erinnerungsfenster. Dazu kommen mögliche
    Fehler in Entscheidungslogik, Push-Abo, Transport und Anzeige.
- **Protein Targets Weekly**
  - Freitag 01:00 UTC → `midas-protein-targets`.
  - Der Wochenlauf kann Profilwerte und Berechnungsmetadaten ändern.
    Verspätungen sowie Überschneidungen mit Gewichts- oder Aktivitäts-Refresh
    brauchen gezielte Prüfung.
- **Trendpilot Weekly**
  - Dienstag 01:00 UTC → `midas-trendpilot`.
  - Der Wochenlauf verarbeitet ein rollierendes Wiener Datumsfenster und
    schreibt Zustand und Events. Ein später Lauf, ein legitimes leeres Resultat
    und ein ausgefallener Lauf müssen auseinandergehalten werden können.

Die GitHub-Warnung bezeichnet drohende Abschaltung. Beim Live-Abgleich waren
alle drei Workflows aktiv. Die Laufhistorie belegt die beobachteten Startzeiten.
Eine erfolgreiche Action belegt keinen Fälligkeitsentscheid und keine
Geräteanzeige. [Incidents][incidents] · [Protein][protein] ·
[Trendpilot][trendpilot] · [GitHub-Zeitpläne][github-zeitpläne]

## Zielarchitektur

1. **Supabase Cron übernimmt den Takt.** Pro Produktivjob gibt es einen
   benannten, reproduzierbar provisionierten Zeitjob. Bestehende Edge Functions
   behalten ihre fachliche Rolle. GitHub bleibt für Repo, Pages, CI und Deploy
   zuständig. Die fünf Edge Functions auf Abruf erhalten keinen Timer. Die
   vorhandenen Datenbankjobs für Medikations-Retention und Push-Hygiene behalten
   ihre bestehenden Aufgaben und Zeitpläne.
2. **EX-01 hat die Edge-Vermittlung produktiv belegt.** Der direkte
   PostgreSQL-`http`-Aufruf des Fachhandlers mit Schlüssel scheiterte an
   Redirects. Cron weckt die Vermittlung per `http` mit einem kurzlebigen
   Einmal-Token. Die Vermittlung nutzt den jeweils benannten
   Scheduler-Schlüssel erst beim fest gebundenen HTTPS-Aufruf des
   Fachhandlers. Dieser behält seine eigene Schlüssel- und Ownerprüfung.
   `pg_net` speichert entschlüsselte Header in der Queue und speichert
   Antworten. Die Folgejobs prüfen die Übertragbarkeit des EX-01-Musters,
   ihre eigenen Ziel-/Rollenbindungen und die Ergebnisgrenze.
   [EX-01-Nachweise](<MIDAS Zeitjobs Evidence (DONE).md>) ·
   [Supabase HTTP][supabase-http] ·
   [pg_net und Zugangsdaten][pg_net-und-zugangsdaten] ·
   [Rechte von API-Schlüsseln][rechte-von-api-schlüsseln]
3. **Plan, Ausführung und Wirkung erhalten eigene Nachweise.** Die
   Betriebsansicht unterscheidet fälligen/gefeuerten Tick, HTTP-Antwort und
   klassifiziertes Ergebnis. Ein legitimer Skip darf grün sein. Authfehler,
   fehlende Antwort, unerwartete Antwort, fachlich fehlgeschlagene oder
   teilweise fehlgeschlagene Zustellung bleiben erkennbar. Bei Incidents
   unterscheiden wir einen simulierten Empfang, die Transportannahme und
   eine tatsächlich beobachtete Desktop-Notification. Betriebsdaten
   beschränken sich auf Zeit, Job, technische Korrelation und freigegebene
   Statuscodes. Rohantworten, Push-Abos, Owner-IDs, Gesundheitswerte und Secrets
   gehören weder in dieses Protokoll noch in neue Joblogs. Das Runbook muss auch
   einen vollständig ausgebliebenen Lauf erkennbar machen, etwa über
   Soll-/Ist-Vergleich im bestehenden Betriebsweg. Eine zusätzliche
   Alarmplattform ist dafür nicht vorausgesetzt.
4. **Je Job nur ein aktiver Scheduler.** Wechsel und Rückweg erfolgen mit
   dokumentiertem Vorzustand, bekanntem Ende bereits gestarteter Aufrufe und
   Abgleich nach Aktivierung. Ein HTTP-Timeout lässt offen, ob die Edge Function
   weiterarbeitet oder bereits geschrieben hat. Auch ein späterer regulärer
   Tick darf keine möglicherweise noch laufende Verarbeitung überlappen.
   Beim Rückweg bleiben historische Termine ausgespart. GitHub zählt erst
   wieder als funktionsfähiger Zeitgeber, wenn ein geplanter Lauf bestätigt
   ist.

## Prioritäten und offene Produktentscheidungen

- **Incidents Push zuerst.** Vorgeschlagen sind die erste Prüfung an jeder
  bestehenden Wiener Schwelle und eine zweite zehn Minuten später. Die zweite
  Prüfung ist ein zusätzlicher regulärer Tick, kein automatisches Wiederholen
  eines Aufrufs mit offenem Ausgang. Die Vorverlegung gegenüber GitHub, die
  erlaubte Verzögerung bis zur Anzeige und der Umgang mit verpassten Ticks
  werden vor dem ausführbaren Freeze entschieden. Als Abnahmevorschlag gelten im
  Normalfall bis zu fünf Minuten ab Schwelle, bei nachgewiesen ausgefallenem
  Ersttick bis zu fünfzehn Minuten. Eine gemessene Anzeigezeit gilt für
  die tatsächlich geprüfte Desktop-Umgebung.
- **Medikation und Blutdruck separat abnehmen.** Heute erinnert BP ab 20:00 Uhr
  an einen fehlenden Abendwert, sofern ein Morgenwert erfasst ist. Eine
  Morgen-Erinnerung oder Erinnerung ohne Morgenwert ist eine eigene
  Entscheidung. Der Pilot prüft die Anbindung für Medikation und BP mit
  kontrollierten Eingaben am Desktop. Eine sichtbare Desktop-Notification
  erfassen wir mit einem kontrollierten Browserprofil, falls ein geeigneter
  Pfad verfügbar ist. Bei Teilzustellung kann ein erfolgreiches Abo den
  Versand bereits als erledigt markieren. Dieses Verhalten prüfen wir
  gezielt, wenn das Ergebnis-Mapping oder der betroffene Sendepfad geändert
  wird. Aktive Abos, Service Worker und lokale Suppression werden nur bei
  belegtem Fehler geändert. Ein nativer Reminder bleibt eine eigene
  Produktentscheidung.
- **Protein vor Trendpilot.** Der kleine Wochenpfad erprobt zuerst die
  Wiederverwendung des Betriebsvertrags bei fachlich richtigen Skips und
  Profilupdates. Trendpilot übernimmt den bewährten Weg und prüft zusätzlich
  Zeitraum, Event-Dedupe, fortgesetzte Fenster und bestehende Bestätigungen.
  Ein Lauf ohne Events kann State fortschreiben. Freitag um 02:00 Uhr
  Wiener Zeit ist für beide Wochenjobs freigegeben. Der alte
  Trendpilot-Workflow läuft dienstags um 01:00 UTC.
- **Betriebsgrenze Free-Tarif.** Supabase beseitigt die Abhängigkeit von
  GitHub-Repo-Aktivität. Das bestehende Free-Projekt kann bei geringer
  Datenbankaktivität pausieren. Zu prüfen sind der erwartete Betrieb während
  längerer App-Inaktivität und der dokumentierte Erkennungs- und
  Wiederanlaufweg. Ein Tarifwechsel ist eine gesonderte Entscheidung.
  [Supabase Project Pausing][supabase-project-pausing]

## Übergang zur Roadmap

Die [Rolling Wave](<MIDAS Zeitjobs Rolling Wave Roadmap (DONE).md>) führt
Lieferreihenfolge und Freigaben. Produktentscheidungen werden dort geführt und
in den jeweiligen Executions umgesetzt. Der Auftrag vom 12. Dezember 2026 deckt
Strategie und Planung. Die spätere Änderung von Code, Supabase, GitHub und
Geräten folgt den dort eingetragenen Freigaben.

[incidents]: https://github.com/stephanschabuss97-design/M.I.D.A.S./actions/workflows/incidents-push.yml
[protein]: https://github.com/stephanschabuss97-design/M.I.D.A.S./actions/workflows/protein-targets.yml
[trendpilot]: https://github.com/stephanschabuss97-design/M.I.D.A.S./actions/workflows/trendpilot.yml
[github-zeitpläne]: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule
[supabase-http]: https://supabase.com/docs/guides/database/extensions/http
[pg_net-und-zugangsdaten]: https://supabase.com/kb/troubleshooting/database-roles-can-read-request-headers-queued-by-pg_net-ad6357
[rechte-von-api-schlüsseln]: https://supabase.com/docs/guides/getting-started/api-keys
[supabase-project-pausing]: https://supabase.com/docs/guides/platform/free-project-pausing
