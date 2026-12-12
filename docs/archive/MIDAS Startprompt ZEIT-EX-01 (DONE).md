# MIDAS · Ausführungsauftrag ZEIT-EX-01

Arbeite im Workspace `C:\Users\steph\Projekte\M.I.D.A.S`.

Ich erteile **G-EXEC-01** für **ZEIT-EX-01 · Incidents Push**. Beginne bei S1
und führe die Execution im beschriebenen Umfang bis S6. Der Auftrag umfasst
die lokale Umsetzung und isolierte Tests nach ausführbarem Freeze und
erfüllten Gates. Der bisherige Chat bleibt der Denkraum.

## Bindende Unterlagen

1. Lies `AGENTS.md`, die dort gebundenen MIDAS-Fach- und Betriebsquellen
   sowie BLUEPRINT, NOMOS und die nötigen ATLAS-Abschnitte direkt.
2. Lies `docs/MIDAS Zeitjobs EX-01 Incidents Push.md`,
   `docs/MIDAS Zeitjobs Rolling Wave Roadmap.md` und
   `docs/MIDAS Zeitjobs Evidence.md` mit EV-P01 und EV-B01–B03.
   `docs/MIDAS Zeitjobs Strategie.md` erklärt die Architekturentscheidung.
3. Erhebe den aktuellen Gitstatus und lies die relevanten Diffs. Die
   Planungsdateien sind zum Übergabezeitpunkt lokal vorhanden. Schütze
   bestehende Änderungen und sichere eigene Preimages vor Änderungen.

## Auftrag und Abnahme

Migriere den Zeitgeber für Incidents Push zu Supabase und modernisiere die
direkt betroffene Kette anhand belegter Fehler. Prüfe den vorhandenen
Workflow, `midas-incident-push`, die Medikations- und Blutdruck-Fälligkeit,
Push-Abo, Touchlog und Service Worker. Bevorzugter Transportkandidat ist
Supabase Cron mit Vault und direktem PostgreSQL-`http`. Belege seine
Eignung für das feste Ziel, den benannten Scheduler-Schlüssel, die
Ausführungsrechte, den Timeout und datensparsame Fehlerausgaben.

Mein Alltagsproblem sind kaum sichtbare Tabletten- und
Blutdruckerinnerungen. Meine Android-Tests waren in der Vergangenheit
unzuverlässig. Führe die Prüfungen deshalb soweit möglich selbstständig
am Desktop und in Isolation durch. Geräteverbindung, ADB und ein
Handy-Smoke gehören nicht zur technischen Abnahme. Android-Zustellung
bleibt separat `NOT_RUN`.

Prüfe den echten Termin und die Folge bis zum fachlichen Ergebnis. Zeige
die neue Auslösung für je einen repräsentativen Medikations- und BP-Fall
mit synthetischen Daten. Prüfe eine sichtbare Desktop-Notification nur
über einen geeigneten kontrollierten Desktop-Pfad. Notiere isolierte
Auswertung, Transportannahme und tatsächlich beobachtete Anzeige getrennt.
Falls der echte Anzeigepfad fehlt, halte seine Aussagegrenze fest und
nutze die sicheren Desktop-Ersatzprüfungen.

Klär in S1 besonders zwei Befunde aus dem Planreview. Die Remote-Function
kennt bei aktiver Medikation ohne gültige Slots einen Morgen-Fallback.
Bei Teilzustellung kann ein erfolgreiches Abo einen Fachfall als erledigt
markieren, obwohl das Zielabo scheitert. Lies beide Befunde im
betroffenen Vertrag. Reproduziere nur Fälle, die ein konkretes Delta
prüfen oder zu dessen Diagnose nötig sind. Bestehende fachliche Regeln,
Eskalation, BP-Regel sowie Medizin-, Owner- und Datenverträge bleiben
der Ausgangspunkt.

## Freigaben und sichere Reihenfolge

- **G-01-FACH steht offen.** Die ersten Prüfungen an den bestehenden
  Wiener Schwellen, der zweite Tick zehn Minuten später und die
  Anzeigegrenzen sind Vorschläge. Klär sie mit mir, bevor du den
  abhängigen Scope einfrierst.
- Produktive SQL-Reads nach MIDAS-Vertrag, Extension/ACL, Vault-Eintrag,
  Edge-Deploy, Änderungen des GitHub-Zustands, Cron-Aktivierung,
  produktive Aufrufe und ein allfälliger produktiver Desktop-Test-Push
  brauchen jeweils die passende separate Freigabe. Ein Test-Push und ein
  fachlicher Incident-Lauf sind unterschiedliche Wirkungen. Commit, Push,
  Tag und Veröffentlichung auf `main` benötigen eine eigene Anweisung.
- Klär vor Aktivierung die GitHub-Pause und das Ende alter Aufrufe.
  Bei einem unverträglichen Edge-Delta gilt das auch vor dem Deploy.
  Halte genau einen aktiven Produktivzeitgeber. Bei unbekanntem Ausgang
  auch möglicherweise überlappende reguläre Folgeticks berücksichtigen.
  Historische Termine bleiben ausgespart. Der Rückweg gilt erst nach einem
  bestätigten geplanten Lauf als funktionsfähig.
- Secrets, Owner-IDs, Abo-Daten und Gesundheitsrohwerte dürfen nur in den
  vorgesehenen Systemen verarbeitet werden. Evidence und Logs verwenden
  freigegebene, reduzierte Statusdaten. Die zwei Supabase-Aufräumjobs,
  Protein, Trendpilot, die fünf Edge Functions auf Abruf, GitHub Pages
  und die vorhandenen CI-/Deploy-Workflows bleiben außerhalb der Umsetzung.
  Native Reminder und ein Tarifwechsel sind eigene Entscheidungen.

## Arbeitsweise und Endpunkt

Arbeite durch S1 → S2 → S3 → S4R → S4 → S5 → S6 nach BLUEPRINT.
Lege in S4R nur Checks für tatsächlich umgesetzte Änderungen und
deren direkte Verträge oder Consumer fest. Übernimm gültige Belege bei
unverändertem Stand. Keine pauschalen Tests für bestehende Speicherpfade,
Auth, Arzt-/BP-Varianten oder andere Modulflüsse. Belege nur die neue
Scheduler-Zielbindung und ihre Wirkung als eigene Aufrufgrenze.
Halte den CodeRabbit-Nachweis
für die Codeänderung in S5 und den produktiven Preflight klar getrennt.
Pflege Phasenstatus, Findings und die EX-01-Nachweise in der gemeinsamen
Evidence. Wenn ein Gate offen ist, erledige unabhängige sichere Arbeiten
und benenne die konkrete fehlende Entscheidung.

Schließe mit dem Ergebnis am Desktop, dem getrennten Termin- und
Zustellnachweis, dem Rückweg und den tatsächlichen Restgaps ab. Die
veröffentlichte Stilllegung des alten GitHub-Zeittriggers und der
bisherigen Dispatchs gehört zur Abschlussprüfung. Verwende
`DONE / S6 / STOP` erst nach erfüllter Abnahme und Abschlusschecks.
Bei einer offenen Pflicht führe den ehrlichen Zwischenstand und den
genauen Wiedereinstieg. **STOP nach ZEIT-EX-01. ZEIT-EX-02 und
ZEIT-EX-03 gehören in eigene Aufträge.**
