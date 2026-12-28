# Doctor View Module - Functional Overview

## Bericht im lokalen Webstand v38

Nach der Freigabe erscheint der gespeicherte [Arztbericht](Reports%20Module%20Overview.md).
„Einzelwerte“, „Verlauf“ und „Export JSON“ behalten ihre eigenen Zugänge.
Die aktuelle Sitzung und der Owner gelten bis zur letzten Antwort.
Schließen und Sperren verwerfen die Anzeige und entwerten späte Antworten.

| Beobachtung | Nächster Schritt |
| --- | --- |
| Noch kein Bericht | „Neuer Bericht“ öffnen, Daten wählen und bestätigen. |
| Keine Änderung festgestellt | Vergleichszeit in Wien beachten. Es gibt keine laufende Überwachung. |
| Daten seit der Erstellung geändert | Gespeicherten Stand lesen oder bewusst ersetzen. Bearbeiten, Löschen oder Rückstufen ändert den alten Wortlaut nicht. |
| Aktualität nicht geprüft | Alte Fassung bleibt lesbar. Fehlende Metadaten oder Prüffehler erlauben keine Aussage über Aktualität. |
| Gespeicherter Bericht inzwischen geändert | Erneut laden. Erst dann ist die Erzeugung wieder möglich. |
| Ungültiger Einzelbericht | Bei eindeutigem Vergleichsschlüssel kann „Neuer Bericht“ den unlesbaren Stand nach Bestätigung ersetzen. Der fehlerhafte Inhalt bleibt verborgen. |
| Speichern bestätigt, Lesen fehlgeschlagen | Nur erneut laden. Bei ungewissem Ausgang Auftrags-ID durch Rücklesen abgleichen. |

Nach Korrekturen prüft die Ansicht die tatsächlichen Quellen erneut.
Der Vergleich gilt dem gespeicherten Zeitraum einschließlich eigener
Blutdruckfenster. Bei langen Eigenangaben führt ein Sprung direkt zum
Blutdruck. Für Health Export V3 gilt ein eigener Zeitraum ohne Ereignisse.

## Geschützte Einstiege ab lokalem v37

Der Hub öffnet die Arztansicht nach der Freigabe selbst. Beim Wechsel zu
[Ereignissen](Medical%20Events%20Module%20Overview.md) bleibt die Arztansicht
geschlossen. Der Menüpunkt gehört weder zu den Einzelwerten noch zu deren
Korrekturen. Der gespeicherte Bericht bleibt bei Ereignisänderungen bestehen.

## Lokaler Webstand v36 · Einzelwerte

Der Bericht bleibt der schreibgeschützte Einstieg. Stephan kann in den
entsperrten Einzelwerten eine gespeicherte Quelle ohne Datumswahl finden,
gezielt korrigieren oder löschen. Es gibt keine Tageslöschung. Für den
lokalen Stand gehören Webpaket, Worker und [SQL31](../../sql/HOW_TO.md#einzelwerte-im-lokalen-webstand-v36)
zusammen. Eine produktive Aktivierung ist separat zu entscheiden.

## Historischer R13-Produktionsstand (2026-08-26)

Der R11-Unterbau ist seit R13 produktiv aktiviert: Die Doctor View lädt den
gemeinsamen Activity-Snapshot lazy und report-first, Health Export V3 ist der
sichtbare JSON-Export und neu erzeugte Range-Berichte enthalten die kompakte
Activity-Zusammenfassung. Im damaligen Stand konnte Stephan V1-Einträge löschen.
V2 war hier schreibgeschützt. Übungs-, Satz-, Gewichts- oder Coachingdetails werden
nicht in den Arztbericht kopiert.

## Einordnung

- Zweck: Ruhige Konsultationsansicht mit geschütztem Bericht und einer
  auf Stephan begrenzten Korrekturmöglichkeit in den Einzelwerten.
- Primärer Inhalt: der aktuell gespeicherte Arzt-Bericht.
- Sekundäre Werkzeuge: Einzelwerte, Verlauf und Health Export V3.
- R11 hat den gemeinsamen Activity-V1-/V2-Read-Vertrag vorbereitet; R13 hat
  Activity-Drilldown und Health Export V3 produktiv aktiviert.
- Neue Messungen, Diagnosen und Therapieentscheidungen gehören nicht in dieses Modul.

Related docs:

- [Reports Module Overview](Reports Module Overview.md)
- [Charts Module Overview](Charts Module Overview.md)
- [Unlock Flow Overview](Unlock Flow Overview.md)
- [Health Capture and Reports QA](../qa/health-capture-reports.md)
- [Activity V2 R11 Roadmap](<../archive/MIDAS Activity V2 R11 Doctor View and Report Integration Roadmap (DONE).md>)
- [Activity V2 R11 Evidence](<../archive/MIDAS Activity V2 R11 Doctor View and Report Integration Evidence (DONE).md>)

---

## 1. Produktvertrag

- Nach erfolgreichem Doctor-Unlock zeigt die Hauptfläche den aktuellen
  `range_report`.
- Existiert noch kein Bericht, erscheint ein klarer Zero-State mit
  `Neuer Bericht`.
- Es gibt keine Report-Inbox, kein Report-Archiv und keine Monatsberichte.
- Ein neuer Bericht ersetzt den bisherigen Bericht erst nach vollständiger
  Berechnung.
- Einzelwerte und Verlauf bleiben sekundär und werden erst bei Bedarf geöffnet.
- Der JSON-Export bleibt als manueller, maschinenlesbarer Fallback sichtbar.

## 2. Kernkomponenten

<!-- markdownlint-disable MD013 -->

| Datei | Verantwortung |
| --- | --- |
| `app/modules/doctor-stack/doctor/index.js` | Bericht, Einzelwerte, Zeitraumwahl und Health Export V3 |
| `app/modules/doctor-stack/reports/index.js` | Reportvalidierung, Latest-Auswahl, Darstellung und Erzeugungsflow |
| `app/modules/doctor-stack/charts/index.js` | Sekundäres Vollbild-Diagramm |
| `app/modules/hub/index.js` | Doctor-Panel und fail-closed Unlock-Einstieg |
| `app/supabase/auth/guard.js` | Unlock-Resume für Doctor View und Verlauf |
| `app/supabase/api/reports.js` | Authentifizierter Edge-Function-Aufruf |
| `app/styles/doctor.css` | Report-first-, Detail- und responsive Darstellung |
| `backend/supabase/functions/midas-monthly-report/` | Range-only Report-Engine und Singleton-Replacement |
| `app/modules/doctor-stack/doctor/activity-consumer-view.js` | Darstellung und Zuordnung der V1- und V2-Einheiten |
| `app/modules/doctor-stack/doctor/corrections.js` | Auswahl, Originalfelder, Bestätigung und Abgleich mit der gespeicherten Quelle |
| `app/supabase/api/vitals.js` | Einzelzugriff über `correctHealthEvent` auf SQL31 |
| `app/modules/doctor-stack/doctor/health-export-v3.js` | Strikter V3-Builder und Loader |
| `app/modules/vitals-stack/activity/v2/activity-consumer-data-access.js` | Gemeinsamer RPC-Loader für den gemeinsamen Activity-Snapshot |
| `sql/26_Activity_Consumer_Runtime_Activation.sql` | Gemeinsamer V1-/V2-Snapshot für Training und Export |

<!-- markdownlint-enable MD013 -->

## 3. Datenquellen

- `health_events`
  - BP, Body, Lab, Activity, Notes und aktueller `range_report`.
- Views:
  - `v_events_bp`
  - `v_events_body`
  - `v_events_lab`
  - `v_events_activity`
- `trendpilot_events_range`
- `user_profile`
- `health_medications`
- `health_medication_schedule_slots`
- Für Training bestimmen v_events_activity und health_activity_sessions
  nur den nächsten belegten Wiener Tag unter den bestehenden Nutzerrechten.
  Die Inhalte liefert ausschließlich activity_consumer_snapshot(date,date).

Supabase ist die Source of Truth. Lokale Daten sind nur ein begrenzter
Offline-Fallback für bestehende Read-Pfade.

## 4. Hauptablauf

### 4.1 Öffnen

1. Hub oder Shortcut fordert den Doctor-Unlock an.
2. Fehlt die Guard-API, bleibt der Einstieg geschlossen und zeigt eine
   verständliche Fehlermeldung.
3. Nach erfolgreichem Unlock wird der aktuelle Bericht geladen.
4. Lade-, Zero-, Offline-, Read- und Korruptionszustände bleiben getrennt.

### 4.2 Aktueller Bericht

- Der Client akzeptiert nur gültige `range_report`-Datensätze.
- Die Auswahl ist deterministisch:
  1. größtes gültiges `period.to`
  2. jüngste Sortierzeit aus `generated_at`, ersatzweise `created_at` oder `ts` (nur Auswahl)
  3. stabiler ID-Tie-Break
- Pagination besitzt Fortschrittsprüfung und eine harte 50-Seiten-Grenze.
- Berichtstext wird vor HTML-Darstellung escaped.

### 4.3 Neuer Bericht

- Erzeugung ist immer eine explizite Nutzeraktion.
- Standardzeitraum:
  - `from`: gültiges Berichtsende oder heute minus 90 Kalendertage
  - `to`: aktueller Wiener Kalendertag
- Beide Datumsfelder bleiben editierbar.
- Der inklusive Zeitraum ist auf 400 Tage begrenzt.
- Zukunft, umgekehrte oder ungültige Kalenderdaten werden vor dem Request
  abgelehnt.
- Ein erfolgreicher Write wird nicht durch einen nachfolgenden UI-Refresh als
  fehlgeschlagen dargestellt.

### 4.4 Einzelwerte

- Beim Öffnen laden Blutdruck und Trendpilot. Jeder weitere Tab lädt erst
  bei Auswahl. Scrollen oder „Ältere Einträge“ setzt die Liste fort.
  Beim Tabwechsel bleiben Position und bereits angezeigte Tage erhalten.
  Beim erneuten Öffnen startet eine frische Liste. Bei einer Aktualisierung
  liest Doctor die besuchten Seiten des aktiven Tabs und die Hinweise
  erneut. Inaktive Tabs folgen erst bei Auswahl. Bis zur vollständigen
  Antwort bleibt der letzte Stand sichtbar. Währenddessen zeigt die Liste
  „Wird aktualisiert …“. Bei Fehlern kann Stephan den Abruf wiederholen.
- Blutdruck und Notizen kommen gemeinsam aus health_events. Auch reine
  Notiztage bleiben sichtbar. Die ID je Morgen- und Abendwert bleibt
  vom Schlüssel der Tagesnotiz getrennt. Körper und Labor nutzen ihre Views.
  Der Reader liest bis zu zwölf vollständige Tage absteigend nach Tag und
  UUID. Kurze Antworten allein beenden keine Liste.
- Training verwendet getrennte Wiener Fenster bis heute, höchstens 60 Tage
  pro Abruf. Bei Mengenlimit wird das Fenster bis auf einen Tag verkleinert.
  Quelle und ID unterscheiden V1 und V2. Keine Summen über Teilbestände.
  Trainingsdetails wie Sätze und Gewichte bleiben im Trainingsmodul.
- Trendpilot lädt drei vollständige Gruppen nach Fensterbeginn und ID.
  Die originalen Zeitfenster bleiben sichtbar. Bestätigen und Löschen
  betreffen nur den gewählten Hinweis und führen zum Rücklesen.
- Offline ist der lokale Teilbestand gekennzeichnet. Eine Aktualisierung
  liest die lokalen Einträge erneut aus der IndexedDB. Bei Fehlern bleibt
  der letzte bestätigte Stand mit erneuter Lademöglichkeit erhalten.
  Späte Antworten dürfen geschlossene oder gesperrte Ansichten nicht füllen.

#### Eine Karte korrigieren

1. „Bearbeiten“ oder „Löschen“ öffnet bei mehreren Quellen die Auswahl.
   Morgen, Abend und Tagesnotiz besitzen eigene IDs. Eine einzelne Quelle
   öffnet direkt. Der Dialog nennt Tag und Ziel. Löschen erfordert eine
   eigene Bestätigung, Abbrechen lässt den Bestand unverändert.
2. Der Editor liest die Originalfelder online. Die Karte darf gerundete
   Werte mit ≈ zeigen. Für den Schreibvorgang zählen nur geänderte Felder
   und die gelesene Version. Der [Feldvertrag](<Capture Module Overview.md#korrekturen-in-den-einzelwerten>)
   gilt auch bei fehlenden Zusatzwerten. V1 lässt sich nur löschen.
   „In Training bearbeiten“ führt zur bestehenden V2-Historie.
3. Nach dem Rücklesen bleiben Tab, Position und Fokus bei der Quelle.
   Entfällt sie, folgt der nächste, sonst der vorige Nachbar oder der
   leere Tab. Ein unbekanntes Ergebnis löst keine weitere Mutation aus.
   Konflikt, fehlender Eintrag und unbestätigte Folgedaten sind getrennt
   von einer erfolgreichen Korrektur erkennbar.
4. Die Karte erinnert nach bestätigter Änderung oder Löschung an die
   nötige Neuerstellung eines gespeicherten Berichts. Sie trifft keine
   Aussage darüber, ob der gewählte Berichtszeitraum betroffen ist.

### 4.5 Verlauf

„Verlauf“ und „Export JSON“ bieten je Aktion eine eigene Zeitraumwahl.
Vorgabe ist die gültige Berichtsperiode, sonst heute minus 90 Kalendertage
bis heute in Wien. Erlaubt sind 1 bis 400 Tage einschließlich beider
Grenzen, keine Zukunft. Abbruch bleibt ohne Wirkung. Das bestätigte
Diagramm startet bei Blutdruck und behält seine Auswahl bis zum Schließen.

### 4.6 Health Export V3

Erst die Bestätigung erzeugt midas.health-export.v3. Die V2-Projektion
bleibt ein interner Baustein. Für Training gilt genau ein gemeinsamer
Snapshot für das gesamte Intervall. Die Domänen sind deterministisch
sortiert, ohne user_id oder erfundene BP- und Körpermesszeiten.
Ein Domänenfehler verhindert die Datei. Die Anzahl geladener Karten ist
für den Export unerheblich.

## 5. Zustände und Lifecycle

- Öffnen oder Nutzerwechsel startet einen neuen Lifecycle.
- Logout leert Report- und Detailzustand ohne falschen Ladehinweis.
- Schließen invalidiert laufende Detail- und Chart-Antworten.
- Berichtserzeugung besitzt In-flight-Schutz.
- Responsive Aktionen stapeln sich auf kleinen Viewports und bleiben
  vollständig bedienbar.

## 6. Public API

- `AppModules.doctor.renderDoctor(...)`
- `AppModules.doctor.exportDoctorJson(...)`
- `AppModules.doctor.buildHealthExportV2(...)`
- `AppModules.doctor.beginDoctorPanelLifecycle()`
- `AppModules.doctor.resetDoctorState(...)`
- `AppModules.doctor.openConsumerPeriod(action)` für chart oder export
- `AppModules.doctor.acceptsLocalEntry(row)` für den lokalen Chart-Fallback
- `AppModules.doctor.activityConsumerView` und `AppModules.doctor.healthExportV3`

## 7. Sicherheit und Fehlergrenzen

- Alle Doctor-Einstiege bleiben durch den Unlock geschützt.
- Report-Erzeugung benötigt einen echten User-JWT.
- Service Role ist als Report-Caller nicht erlaubt.
- Interne Edge-/PostgREST-Fehler werden geloggt, aber nicht an den Client
  durchgereicht.
- Diagnoseausgaben begrenzen öffentliche Fehlertexte.
- Der R11-RPC besitzt keinen Ownerparameter, läuft `SECURITY INVOKER` mit
  leerem `search_path` und erlaubt Execute nur für nicht anonyme
  `authenticated`-Aufrufe. Browser- und Edgeadapter geben keine Rohfehler aus.

## 8. QA-Kernpunkte

- Unlock, Logout und fehlende Guard-API.
- Current- und Zero-State.
- Gültige, ungültige, zukünftige und zu lange Zeiträume.
- Lazy Einzelwerte und Latest-request-wins.
- Chart-Snapshot, Fokus und Schließen.
- Health Export V3, Privacy und All-or-error.
- Mobile, Tablet und Desktop ohne Überlappung.
- Create-then-replace mit genau einem `range_report`.
- Vollständige Tagesgruppen, Scrollposition, Offlinegrenzen und Retry nach HCR-038 bis HCR-041.
- Quellbindung, Werttreue, einmaliger Versand, Folgeanzeigen, Training und
  Gerätebedienung nach HCR-042 bis HCR-047 in der [Fachsuite](../qa/health-capture-reports.md).

## 9. Risiken und Zukunft

- Der technische Edge-Name `midas-monthly-report` ist historisch; fachlich
  verarbeitet er ausschließlich Bereichsberichte.
- Eine spätere MCP-Anbindung braucht einen eigenen Auftrag.
- Direkter Labor-PDF-Ingest bleibt ein eigenes zukünftiges Thema.
- R13 besitzt die produktive Aktivierung des R11-Doctor-Drilldowns und Health
  Export V3. Seit R14 erfasst Activity V2 neue Trainings. V1 bleibt lesbar.

## 10. Definition of Done

- Der aktuelle Bericht ist unmittelbar sichtbar.
- Berichterzeugung ist explizit, begrenzt und fehlersicher.
- Einzelwerte, Verlauf und Export bleiben sekundär verfügbar.
- Kein aktiver Monthly-, Inbox- oder Archivpfad ist dokumentiert.
- Ziel bleibt eine in 60 bis 90 Sekunden verständliche Berichtssicht.
