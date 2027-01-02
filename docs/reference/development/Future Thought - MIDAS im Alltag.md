# Future Thought · MIDAS im Alltag

2. Jänner 2027 · Stephan · Produktidee ohne Bauauftrag, Termin oder Freigabe.
MIDAS bleibt allein bedienbar. NEXUS ist eingefroren. Diese Idee setzt weder
Dot noch einen dauerhaften Datenzugriff durch einen Assistenten voraus.

## Ein Handgriff für ein gutes Gespräch

Stephan möchte am Handy den letzten Monat auswählen, Blutdruck und Training
gemeinsam ansehen lassen und dabei Arztkommentare und Medikamente für sich
behalten. Dafür sollte er vor dem Speichern erkennen, was die Datei preisgibt.

Mein Vorschlag am bestehenden Einstieg **Arztansicht → Export JSON** ist die
zusätzliche Auswahl **„Gesundheitsdaten & Training (JSON)“**. Eine Vorschau
zeigt Zeitraum, Datenstand, Kategorien, enthaltene Texte und Anzahl der
Einträge. Nur ausdrücklich gewählte Daten verlassen die Ansicht. Zum Beispiel
„Blutdruck und Training · 12 Messungen, 6 Einheiten · ohne Notizen“.
Eine Datei wie `MIDAS_2026-12-01_2026-12-31.json` direkt auf Android oder
Windows speichern. Abbrechen bleibt folgenlos. Kein automatischer Upload,
keine Weitergabe an ChatGPT, Drive oder Kalender.

### Was sich übernehmen lässt

- [Doctor View](../../modules/Doctor%20View%20Module%20Overview.md) kennt die
  bestätigte Zeitraumwahl. [Health Export V3](../../../app/modules/doctor-stack/doctor/health-export-v3.js)
  liest Blutdruck, Körper, Notizen, Labor und Training für die gewählte
  Periode frisch. Sein striktes Format setzt alle Domänen voraus. Für die
  Auswahl die vorhandenen Fachleser und Prüfungen nutzen und nur freigegebene
  Felder in eine eigene versionierte Datei übernehmen. Ungewählte Quellen
  möglichst gar nicht laden. Kein ungefiltertes V3 als Anhang. Auch eingebettete
  Freitexte, Trainingsnotizen und `doctor_comment` brauchen eine eigene Wahl.
- [Activity](../../modules/Activity%20Module%20Overview.md) liefert über
  [SQL25](../../../sql/25_Activity_Consumer_Compatibility.sql) und SQL26
  bereits V1 und V2. Das Detailformat
  [Coaching Export v1](../../../sql/24_Activity_V2_Coaching_Export.sql)
  enthält ausschließlich abgeschlossene **V2**-Einheiten, Übungen und Sätze.
  Pro Einheit einmal zählen, V2 intern über Quelle und ID mit `session_id`
  zusammenführen, Details auf Wunsch ergänzen. Mehrere Einheiten am selben
  Tag bleiben erhalten. V1 bleibt so detailliert wie belegt. Keine erfundenen
  Sätze, keine offenen Entwürfe. Interne Schlüssel vor Ausgabe entfernen oder
  durch dateilokale Verweise ersetzen.
- Kalenderzeit `Europe/Vienna`, beide Grenztage eingeschlossen, keine Zukunft.
  V3 erlaubt 400 Tage, Coaching 366. Mit Details höchstens 366 Tage anbieten
  und längere Auswahlen sichtbar zur Änderung vorlegen. Keine stille Kürzung.
  Getrennte Lesevorgänge können unterschiedliche Stände sehen. Bei fehlender
  Zuordnung, widersprüchlichen Daten, Größenlimit, Ladefehler oder Wechsel des
  angemeldeten Nutzers keine irreführende Teildatei. Neu laden anbieten.
- [Arztbericht](../../modules/Reports%20Module%20Overview.md) bleibt kompakt
  und eigenständig. Medikation, Ereignisse und gespeicherter Bericht sind
  keine V3-Bestandteile. Später nur mit geklärtem Fachvertrag und eigener
  Wahl ergänzen. Bei einem Bericht Erstellzeit, Abdeckung und letzten
  Vergleich separat zeigen. Heutige Stammdaten nie als historische ausgeben.
  Bei abweichender Abdeckung vorab auf Daten außerhalb der Auswahl hinweisen
  und ohne gesonderte Zustimmung auslassen.

Schema-Version, Erstellzeit und Stand je Quelle, Einheiten, Rundung, Zeitbezug
und Lücken verständlich ausweisen. Null als gemessene Zahl, fehlende Angabe
und nicht erfasster Tag bleiben unterscheidbar. Keine Identitätsdaten,
Zugangsdaten oder fremden Einträge. Bestehende Downloads und Zugriffssperren
bleiben intakt. Vor einer Umsetzung mit synthetischen Beispielen Zeitwechsel,
366/367 Tage, Lücken, Misch- und Mehrfachtage, Korrekturen zwischen Abrufen
und ausgeschlossene Texte prüfen. Später den tatsächlichen Download und die
Lesbarkeit am Handy und am PC getrennt beurteilen.

## Weniger Schritte im Alltag

Der [Hub](../../modules/Hub%20Module%20Overview.md) bietet Push-to-talk,
die [Sprachsteuerung](../../modules/Assistant%20Module%20Overview.md)
Transkription und Sprachausgabe. Externe Verarbeitung ist möglich.
Das [Widget](../../modules/Android%20Widget%20Module%20Overview.md) zeigt
den Stand und führt zurück. Außerhalb der geöffneten App ist vollständig
freihändige Bedienung ungeklärt. Zuerst kurze Einstiege, große Ziele und
eine freiwillige ruhige Tagesansicht prüfen. Touch bleibt gleichwertig,
auch ohne KI. Kein automatischer Moduswechsel mit dem Alter.

1. **„Ich habe meine Morgenmedikation genommen.“** Den vorhandenen
   [Abschnittsweg](../../modules/Medication%20Module%20Overview.md)
   `medication_confirm_section` nutzen. Nur eine ausdrücklich gemeldete,
   eindeutige Einnahme erfassen. Unklarheit oder Wiederholung darf keine
   zweite Buchung erzeugen. Keine freie Änderung an Plan, Dosis oder Bestand.
2. **„Meine Medikamente gehen aus.“** Der heutige
   [Voice-Nachsatz](../../modules/Voice%20Command%20Semantics.md) setzt
   erfolgreiche Bestätigung und einen frisch festgestellten Engpass voraus.
   „Ja“ öffnet den lokalen Rezeptkontakt per `mailto`. Vorlage und Ärztin
   prüfen, Stephan sendet selbst. Ein geöffneter Entwurf belegt keinen Versand.
3. **„Trag meinen Termin ein.“** [Termine](../../modules/Appointments%20Module%20Overview.md)
   bleiben in MIDAS führend. Eine spätere, ausdrücklich gewählte Google-Kopie
   enthält nur einen neutralen Belegt-Zeitraum. „Nur MIDAS“ bleibt möglich.
   Bei einem Fehler etwa „In MIDAS gespeichert. Kalender noch offen.“
   Nur die Spiegelung wiederholen, ohne Duplikate oder medizinische Details.
4. Optional kann Foodcoach eine unsichere Schätzung für Salz und Protein
   vorlegen. Übernahme erst nach Bestätigung. Harte Messwerte erfasst Stephan
   weiterhin selbst.

Eine Gesprächsdatei ersetzt keine private Langzeitsicherung. Dafür wären
vollständige Rohdaten und Metadaten, unabhängige verschlüsselte Aufbewahrung
und ein geprüfter Restore nötig. Der [bestehende Recovery-Vertrag](../../qa/runbooks/midas-minimal-recovery.md)
bleibt separat. Ein späterer Produktauftrag müsste Nutzen, Datenfreigabe
und medizinische R3-Grenzen neu bewerten.
