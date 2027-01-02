# Future Thought · MIDAS im Alltag

2. Jänner 2027 · Stephan · Produktidee ohne Roadmap, Termin oder Bauauftrag.

## Entscheidung für den Alltag

Stephan möchte im Chat über sein Training, seinen Blutdruck und die
Entwicklung seiner Körperwerte sprechen. Dafür soll künftig **Training →
Export** genügen. Er lädt eine einzige JSON-Datei auf sein Handy oder seinen
PC und entscheidet selbst, ob und wo er sie im Chat teilt. MIDAS bleibt
eigenständig. Es lädt nichts automatisch hoch und braucht dafür keinen
KI-API-Aufruf.

Die einzige gewünschte Erweiterung betrifft den bestehenden
[Activity-V2-Export](../../modules/Activity%20Module%20Overview.md).
Zu den abgeschlossenen V2-Trainingseinheiten mit Übungen, Sätzen und
Trainingsnotizen kommen zwei wählbare Gruppen hinzu.

- **Blutdruck und Puls** mit Messtag und Tagesabschnitt.
- **Körperwerte** mit Messtag, Gewicht, Bauchumfang, Fett- und Muskelmasse.

Activity V1 bleibt über die bisherigen Wege lesbar. Für diesen Export ist
keine Übernahme alter Einheiten vorgesehen. Wasser, Salz, Proteinzufuhr,
Laborwerte, Medikation, medizinische Ereignisse, persönliche Tagesnotizen
und Arztkommentare bleiben draußen. Die [Arztansicht](../../modules/Doctor%20View%20Module%20Overview.md),
der [Arztbericht](../../modules/Reports%20Module%20Overview.md) und
[Health Export V3](../../../app/modules/doctor-stack/doctor/health-export-v3.js)
bleiben unverändert.

## Empfehlung für die Bedienung

**Sechs Kalendermonate** sind der Standard. Das reicht meist, um mehrere
Trainingsphasen und Veränderungen der Messwerte gemeinsam zu besprechen.
Der Zeitraum läuft vom entsprechenden Datum sechs Monate zuvor bis heute
in Wien, beide Tage eingeschlossen. Fehlt der Tag im Zielmonat, gilt dessen
letzter Tag. Drei Monate und ein eigener Zeitraum bleiben wählbar.

Im vorhandenen Dialog genügen zwei vorausgewählte, einzeln abwählbare
Häkchen für die Gesundheitsdaten. Sind beide aus, erhält Stephan den
bisherigen reinen Trainingsexport. Vor dem Download zeigt die Vorschau
Zeitraum, enthaltene Kategorien und Anzahl der Messungen, Einheiten und
Sätze. Sie weist ausdrücklich auf enthaltene Trainingsnotizen hin, weil
darin persönliche Angaben stehen können. Abbrechen bleibt folgenlos.

## Was bei einer späteren Erweiterung wichtig ist

- Für alle gewählten Daten gilt derselbe Wiener Zeitraum ohne Zukunftstage.
  Der [Coaching-Export](../../../app/modules/vitals-stack/activity/v2/activity-coaching-export.js)
  erlaubt höchstens 366 Tage. Die 400 Tage von Health Export V3 gelten nur
  dort. Die [Trainingsoberfläche](../../../app/modules/vitals-stack/activity/v2/activity-product-controller.js)
  bietet auch zwölf Monate an, die Berechnung unterstützt als Vorgabe nur
  drei und sechs. Diese Abweichung vor einer Übernahme klären. Einen zu
  langen Zeitraum sichtbar korrigieren lassen, niemals still kürzen.
- Für die Messwerte die vorhandenen Leser und Zugriffssperren nutzen.
  Nur ausgewählte Daten laden. Der Einstieg über Training darf die
  Entsperrung für Gesundheitsdaten nicht umgehen. Bei einem Ladefehler
  oder Nutzerwechsel keine unvollständige oder fremde Datei ausgeben.
- Das reine Trainingsformat bleibt kompatibel. Die gemeinsame Datei erhält
  eine eigene Formatversion, verständliche Einheiten und den Datenstand je
  Quelle. Null, fehlende Werte und Tage ohne Messung bleiben unterscheidbar.
  Keine erfundenen Uhrzeiten, Zugangsdaten oder Nutzerkennungen.

## Einschätzung zur weiteren Nutzung

MIDAS ist für Stephans Alltag bereits gut aufgestellt. Die Empfehlung ist,
die App zu nutzen, die Datenqualität zu erhalten und den
[Wiederanlauf](../../qa/runbooks/midas-minimal-recovery.md) langfristig
abzusichern. Die Gesprächsdatei ersetzt keine Sicherung. Einfachere
Bedienung, Kalenderübergabe oder der separate PDF-Import bleiben Ideen
für den Fall, dass im Alltag ein konkretes Hindernis auftritt.

NEXUS, Intent Engine und KI-Schnittstelle bleiben eingefroren. Für die
Medikation bleibt die manuelle Bestätigung der empfohlene Weg. Im lokalen
Test mit simulierten offenen Einnahmen lösten auch eine Verneinung, eine
Frage und ein Bezug auf gestern die Bestätigung des heutigen Abschnitts
aus. Vor einer etwaigen Reaktivierung wäre die eindeutige Erkennung einer
vollständigen Einnahme für den richtigen Abschnitt gesondert nachzuweisen.
Eine produktive Fehlbuchung wurde damit nicht festgestellt.
