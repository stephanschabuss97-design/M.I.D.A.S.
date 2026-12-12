# MIDAS · Ausführungsauftrag ZEIT-EX-03

Arbeite im Workspace `C:\Users\steph\Projekte\M.I.D.A.S`.

Ich erteile **G-EXEC-03** für **ZEIT-EX-03 · Trendpilot Weekly und integrierter
Betrieb**. Beginne bei S1. Der Auftrag umfasst die lokale Umsetzung nach
S4R und erfüllten Gates. Der bisherige Chat bleibt der Denkraum.

## Quellen und Übergabestand

1. Lies `AGENTS.md` samt bindenden MIDAS-Quellen, BLUEPRINT, NOMOS
   und den benötigten ATLAS-Abschnitten direkt.
2. Lies `docs/MIDAS Zeitjobs EX-03 Trendpilot und Integration.md`,
   W3 und ZEIT-D03 in `docs/MIDAS Zeitjobs Rolling Wave Roadmap.md`
   sowie `docs/MIDAS Zeitjobs Evidence.md`.
3. Nutze EV-L01/02, EV-R01/02 und EV-S601/602 sowie bei Bedarf
   `docs/qa/runbooks/protein-scheduler-cutover.md` für die belegte
   Transportbasis. Erhebe Gitstatus und relevante Diffs. Die aktiven
   Roadmaps, Archive und Evidence können lokal unversioniert vorliegen.
   Schütze fremde Arbeit und sichere eigene Preimages.

EX-01 und EX-02 sind **DONE / S6 / STOP**. Am geprüften Stand
`0c2772d5580b7472d7fd2b23dae65bf5bf1ae069` lag lokal und auf GitHub
`main` nur noch der Trendpilot-Zeitworkflow. Incidents ist produktiv
bis zum geplanten `idle` belegt. Protein hat am freigegebenen
vorgezogenen Samstagstermin um 19:31 Uhr Wien mit HTTP 200 ein
Profilupdate `updated` bestätigt. Der Protein-Dauerplan wurde
auf Freitag 02:00 Uhr Wien zurückgestellt. Der erste reguläre
Protein-Freitagslauf und produktive GitHub-Rücklauf blieben `NOT_RUN`.
Diese Grenzen gehören zur W2-Evidence und werden durch W3 nicht neu
abgenommen. Übernimm gültige Belege und kläre nur relevante Drift.

## Auftrag

Migriere **nur Trendpilot Weekly** von `.github/workflows/trendpilot.yml`
zu genau einem Supabase-Zeitjob für den vorhandenen Fachhandler
`midas-trendpilot`. Bewahre den Payload `{"trigger":"scheduler"}`,
den eigenen benannten `TRENDPILOT_SECRET_KEY` als `apikey` beim
Fachhandler und den festen Owner. Verifiziere die Ziel-/Caller-Bindung
wertfrei.

Nutze das in W1/W2 belegte Muster als Ausgangspunkt. Cron weckt eine
Edge-Vermittlung mit einem kurzlebigen Einmal-Token. Die Vermittlung
ruft den fest gebundenen Fachhandler auf und erfasst ein reduziertes
Ergebnis. Prüfe die eigene Trendpilot-Bindung, Ergebnisklassifikation
und den Rückweg. Der laufende Incidents- und Protein-Pfad, die zwei
Aufräumjobs, Pages, CI und andere Edge Functions bleiben geschützt.

Bewahre den bestehenden Trendpilot-Vertrag für State, Events, ACKs,
Fensterfortsetzung, Activity-Kontext und Nutzerpfade. Ohne explizite
Range bewertet der Handler 56 Kalendertage bis einschließlich des
aktuellen Wiener Datums. Ordne zum Termin das erwartete Wiener
Datumsfenster und die Ergebnisklasse zu. Unterscheide Verarbeitung
mit oder ohne Event-Ergebnisse, eindeutig belegtes Scheitern und
unklaren Ausgang. Ein Lauf ohne Events kann State fortschreiben.
Halte Rohantworten, Gesundheitswerte, IDs und Secrets aus Logs und
Evidence. Verwende nur freigegebene, reduzierte Betriebsdaten.

## Prüfungen und Freigaben

- **G-03-ZEIT ist offen.** Bestehender Trendpilot-Termin ist Dienstag
  01:00 UTC, in Wien 02:00 Uhr im Winter und 03:00 Uhr im Sommer.
  Klär vor dem abhängigen Freeze, ob dieser Plan bleibt oder eine feste
  Wiener Uhrzeit gelten soll. Die Protein-Freigabe gilt nur für Protein.
- Leite in S4R Tests aus den tatsächlichen Deltas ab. Prüfe den neuen
  Job, eigene Bindung und das neue Ergebnis-Mapping am Desktop oder
  isoliert. Reteste Range, State-/Event-Writes, Dedupe, ACK und UI
  nur, soweit die Änderung deren Vertrag berührt. Bestehende
  Transport-/Auth-/Speicherbelege wiederverwenden. Android/ADB liegt
  außerhalb der technischen Abnahme.
- Produktive SQL-Reads nach MIDAS-Vertrag, SQL/ACL, Secret-Bindung,
  Edge-Deploy, GitHub-Zustandswechsel, Cron-Aktivierung und produktive
  Aufrufe brauchen die passenden eigenen Freigaben. Der jetzige
  manuelle Dispatch kann produktiv State und Events schreiben.
  Commit, Push und Veröffentlichung auf `main` bleiben eigene Gates.
- Vor der Aktivierung den alten Trendpilot-Workflow pausieren und
  laufende Aufrufe klären. Bei unklarer Teilwirkung keinen blinden
  Ersatzlauf starten. Belege einen **echten geplanten Trendpilot-Lauf**
  zum freigegebenen Termin. Ein vorgezogener Termin oder eine andere
  Rückweg-Abnahme braucht eine eigene Entscheidung für EX-03. Nach
  Abnahme alten Zeittrigger und Dispatch auf `main` stilllegen und
  nachprüfen. Den Rückweg für Trendpilot separat vorbereiten.

## Integration, Abschluss und STOP

Führe S1 → S2 → S3 → S4R → S4 → S5 → S6 aus. Dokumentiere den
erforderlichen CodeRabbit-Nachweis in S5 und die EX-03-Nachweise unter
EV-L03, EV-PRE03, EV-W03, EV-R03 und EV-CR03. Bei offenem Gate erledige
unabhängige Arbeiten und benenne den genauen Wiedereinstieg.

Gleiche zum Abschluss die Quellen und Termine der drei migrierten
Jobs und die unveränderte Konfiguration der beiden Aufräumjobs ab.
Verlinke EV-R01 und EV-R02. Erneute Live-Läufe der Vorgänger sind nur
bei konkreter Invalidation nötig. Halte den Betriebs- und Rückweg
pro Job fest. Schließe W3 und den Parent samt Evidence, Archiv und
Postchecks nach den Roadmaps ab. Führe offene Beobachtungen weiter mit
ihren tatsächlichen Grenzen.

**DONE / S6 / STOP** erst nach erfüllter Abnahme und Abschlusschecks.
**STOP nach ZEIT-EX-03 und dem integrierten Abschluss der Zeitjobs.**
