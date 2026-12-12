# MIDAS · Ausführungsauftrag ZEIT-EX-02

Arbeite im Workspace `C:\Users\steph\Projekte\M.I.D.A.S`.

Ich erteile **G-EXEC-02** für **ZEIT-EX-02 · Protein Targets Weekly**.
Beginne bei S1. Der Auftrag deckt die lokale Umsetzung nach S4R und
erfüllten Gates. Der bisherige Chat bleibt der Denkraum.

## Quellen und Übergabestand

1. Lies `AGENTS.md` samt bindenden MIDAS-Quellen, BLUEPRINT, NOMOS
   und den benötigten ATLAS-Abschnitten direkt.
2. Lies `docs/MIDAS Zeitjobs EX-02 Protein Targets.md`, den Abschnitt W2
   in `docs/MIDAS Zeitjobs Rolling Wave Roadmap.md` und die gemeinsame
   `docs/MIDAS Zeitjobs Evidence.md`. Zieh bei Bedarf den
   EX-01-Abschluss unter `docs/archive/` und den Incidents-Cutover-Runbook
   für den tatsächlich eingesetzten Transport heran.
3. Erhebe Gitstatus und relevante Diffs. Die Roadmaps und Evidence können
   lokal und unversioniert vorliegen. Schütze fremde Arbeit und sichere
   die eigenen Preimages.

EX-01 ist **DONE / S6 / STOP**. Der im Denkraum geprüfte Commit
`fdd11807a22c69102dbb33b4650eadb426ffedc5` lag lokal und auf GitHub
`main`. EV-L01, EV-W01 und EV-R01 belegen SQL/Cron, Edge-Vermittlung
und den produktiven Incidents-Tick um 14:00 Uhr Wien mit HTTP 200 und
`idle`. Echte Pushzustellung, sichtbare Desktop-Anzeige, Android und
ein geplanter GitHub-Rücklauf blieben `NOT_RUN`. Dieser Stand ist
Eingangsnachweis. Prüfe nur Drift, die EX-02 betrifft.

## Auftrag

Migriere **nur Protein Targets Weekly** vom GitHub-Workflow
`.github/workflows/protein-targets.yml` zu genau einem Supabase-Zeitjob
für die bestehende Function `midas-protein-targets`. Bewahre den
Scheduler-Payload `{"trigger":"scheduler"}` ohne `force`, den
benannten `PROTEIN_TARGETS_SECRET_KEY` als `apikey` am Fachhandler
und den festen Owner. Verifiziere die Ziel-/Caller-Bindung wertfrei.

Prüfe die Übertragbarkeit der in EX-01 belegten Transportkette. Dort
weckt Cron eine Edge-Vermittlung mit einem kurzlebigen Einmal-Token.
Die Vermittlung nutzt den dauerhaften Schlüssel erst beim festen
Fachhandler-Aufruf. Der ursprüngliche direkte SQL-POST mit Schlüssel
war wegen Redirects ungeeignet. Verwende gültige W1-Belege für identische
Bausteine. Prüfe die Protein-spezifische Bindung, Ergebnisklasse und
Rückführung gezielt. Der produktive Incidents-Pfad bleibt geschützt.

Erhalt Arztvorgaben, Profil- und Activity-V2-Verträge sowie die normalen
App-Refreshes. Unterscheide Profilupdate, legitimen Skip und Fehler anhand
des bestehenden Antwortvertrags. Fehlende Berechnungsgrundlagen müssen
als solche erkennbar bleiben. Verwende reduzierte Statusdaten und halte
Schlüssel, Owner-IDs, Health-Payloads und Rohantworten aus Logs/Evidence.
Trendpilot, Incidents, die zwei Aufräumjobs sowie Pages, CI und andere
Edge Functions liegen außerhalb der Umsetzung.

## Prüfungen und Freigaben

- **G-02-ZEIT ist offen.** Vorschlag ist der bisherige Freitag um
  01:00 UTC, in Wien 02:00 Uhr im Winter und 03:00 Uhr im Sommer.
  Klär die Sollzeit vor dem abhängigen Freeze.
- In S4R nur die tatsächlich geänderten Verträge und direkten Consumer
  zum Test einfrieren. Prüfe neuen Job, Zielbindung, Wechsel und
  Ergebnis-Mapping am Desktop oder isoliert. Übernimm gültige Belege für
  unveränderte Profilwrites und App-Pfade. Bei einem direkt betroffenen
  Schreibpfad belege genau diese Wirkung isoliert. Android/ADB und
  pauschale Tests zu Auth, Speicherpfaden oder Activity sind außerhalb
  der technischen Abnahme.
- Produktive SQL-Reads nach MIDAS-Vertrag, SQL/ACL, Secret-Bindung,
  Edge-Deploy, GitHub-Zustandswechsel, Cron-Aktivierung und produktive
  Aufrufe brauchen die passenden eigenen Freigaben. Der alte manuelle
  Dispatch kann das Profil schreiben. Nutze ihn ausschließlich unter
  einem dafür erteilten Auftrag. Commit, Push und Veröffentlichung
  auf `main` brauchen eine separate Anweisung.
- Vor dem aktivierten Wechsel den alten Workflow pausieren und laufende
  Aufrufe klären. Bei unklarer Wirkung keinen blinden Ersatzlauf starten.
  Belege einen **echten geplanten Protein-Lauf** und seine fachliche
  Ergebnisklasse. Bei einem legitimen Skip verlinke den gültigen Nachweis
  des Schreibpfads. Alte Zeitquelle und Dispatch nach Abnahme mit eigener
  Freigabe auf `main` stilllegen und den Zustand prüfen. Den Rückweg
  jobbezogen vorbereiten. Eine Rückweg-Ausnahme aus EX-01 gilt hier
  nur, wenn ich sie für EX-02 ausdrücklich freigebe.

## Abschluss

Arbeite nach S1 → S2 → S3 → S4R → S4 → S5 → S6. Dokumentiere den
zutreffenden CodeRabbit-Review in S5 und die EX-02-Nachweise unter
EV-L02, EV-PRE02, EV-W02, EV-R02 und EV-CR02. Solange ein Gate offen ist,
arbeite an davon unabhängigen Punkten weiter. Weise offene Pflichtbelege
mit exaktem Wiedereinstieg aus.

Schließe mit dem wirksamen Zeitplan, fachlichem Terminbeleg, Rückweg und
geprüfter Stilllegung ab. **DONE / S6 / STOP** gilt erst nach den
Abschlusschecks. **STOP nach ZEIT-EX-02. Trendpilot bleibt ein eigener
Auftrag.**
