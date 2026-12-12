# Runbook RB-002 - Push Runtime Smoke

## Zweck und Zuständigkeit

Dieses Runbook prüft den produktiven Runtime-Pfad von `midas-incident-push`
für `PT-004` bis `PT-010`. Es trennt Diagnosezustellung, Incident-Logik,
lokale Suppression und Scheduler-Erfolg.

## Voraussetzungen

- `deno check` und die betroffenen Tests der Function sind grün.
- Der aktive Zeitgeber und das private Statusregister sind laut
  [Zeitgeber-Runbook][scheduler] identifiziert.
- Für einen Diagnose-Push steht ein kontrollierter Empfänger fest. Ausgabe,
  Evidence und Screenshots enthalten ausschließlich freigegebene Statusdaten.

## Wirkung

- Diagnosemodus: `productive`, weil eine echte Testbenachrichtigung zugestellt
  werden kann.
- Incident-Modus: `productive`, weil echte Incident-Prüfung, Zustellung und
  Delivery-Evidence möglich sind.

## Owner-Gate

Der reguläre produktive Termin benötigt die Cron-Aktivierungsfreigabe. Ein
manueller produktiver Diagnose- oder Incident-Aufruf benötigt jeweils eine
eigene ausdrückliche Freigabe für Ziel, Modus und Empfängerscope. Die beiden
früheren GitHub-Dispatchs sind stillgelegt.

## Ablauf

1. Einen regulären Supabase-Termin gemäß [Zeitgeber-Runbook][scheduler]
   anhand des reduzierten Registerauszugs bis zur Auswertung verfolgen.
2. Für den isolierten Desktop-Pfad ein frisches Browserprofil und die
   produktive Worker-Datei auf Loopback verwenden. Synthetische Fachmeldung,
   Browserregistrierung und sichtbaren Systemhinweis separat erfassen.
3. Einen gesondert freigegebenen Diagnose-Push ausschließlich über den
   kontrollierten Operatorpfad am fest gebundenen Fachhandler auslösen.
   Bei unklarem Empfängerscope bleibt der produktive Diagnoseversuch offen.
4. Bei sichtbarer Zustellung die Darstellung am Zielgerät und Touchlog
   prüfen. Der Diagnosepfad aktualisiert nur seine Diagnose-Metadaten.

## Erwartung

- Diagnose liefert eine sichtbare Testzustellung ohne fachliche Incident-Wirkung.
- Incident-Modus respektiert Zeitfenster, Dedupe, Freshness und Partial Delivery.
- Touchlog unterscheidet Remote-Erfolg, lokale Suppression und Fehler ruhig.
- Logs enthalten keine Subscription-Endpunkte, Tokens oder andere Secrets.

## Abbruchbedingungen

- Zeitgeber, Function-Stand, Projektziel oder Empfängerscope ist unklar.
- Owner-Freigabe fehlt.
- Ein Secret erscheint in Ausgabe oder Evidence.
- Diagnosemodus würde fachliche Zustände schreiben oder fremde Geräte erreichen.

## Cleanup und Postconditions

Diagnosebenachrichtigung am Testgerät verwerfen. Produktive Delivery-Zeilen
nicht manuell löschen; sie sind Evidence des freigegebenen Laufs. Bei
unerwarteter Wirkung keine Wiederholung starten, sondern den Lauf dokumentieren.

## Evidence

Datum, Commit, Cron-Run-ID oder technische Korrelation, Ergebnisklasse und
separate Gerätebeobachtung in der Evidence erfassen.

[scheduler]: incidents-scheduler-cutover.md
