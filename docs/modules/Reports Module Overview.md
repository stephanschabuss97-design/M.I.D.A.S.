# Reports Module - Functional Overview

## Arztbericht im lokalen Webstand v38

Stephan liest in der [Arztansicht](Doctor%20View%20Module%20Overview.md)
den zuletzt gespeicherten Bericht. Die drei Zeitangaben haben verschiedene
Aufgaben. Die Periode bestimmt die Auswahl, die Erstellungszeit datiert
das Dokument und die Vergleichszeit bezeichnet die letzte erfolgreiche
Prüfung der Eingaben. Nur `generated_at` belegt die Erstellung.
Ein Altbericht bleibt lesbar, auch wenn Erstellungszeit oder Aktualität
unbekannt sind. Kein automatischer Ersatz und keine nachträgliche Ergänzung.

| Abschnitt | Grundlage und Aussage |
| --- | --- |
| Patient und Datengrundlage | Profil und Zahl der dokumentierten Einträge je Bereich. Fehlende Messungen werden nicht ergänzt. |
| Labor und Nierenfunktion | Die letzten zwei Kontrollen im Zeitraum, soweit verfügbar. eGFR in ml/min/1,73 m², Kreatinin, Kalium, LDL und HbA1c mit Datum und Einheit. Strich bei fehlendem Wert. CKD nur laut letztem Eintrag, keine automatisch abgeleitete Einstufung. |
| Erkrankungen und Verletzungen | [Eigenangaben](Medical%20Events%20Module%20Overview.md#übergabe-an-den-arztbericht) mit tatsächlichem Zeitraum, unverändertem Wortlaut und Herkunft. |
| Blutdruck | Gewählter Bereich sowie 30 und 180 Tage bis einschließlich Endtag. Gleiche Fenster nur einmal. Messungen, Tage, Morgen und Abend, Mittel, Spannen, MAP und Pulsdruck. Überlappende Fenster sind keine unabhängigen Vergleichsperioden. |
| Medikation | Aktive Präparate und gültige Slots am Wiener Erstellungstag. Der Plan belegt keine Einnahme. |
| Körperwerte und Aktivität | Körpermessungen mit Bezugstagen, Veränderung nur mit Vergleichswert. Kompakte Trainingsübersicht gemäß SQL26. |
| Trendpilot | Gespeicherte Warnungen und kritische Hinweise mit überlappendem Originalfenster. Keine neue Analyse. |

Der [Datenvertrag](../../sql/HOW_TO.md#arztbericht-im-lokalen-webstand-v38)
verbindet SQL33, Edge und Web. Der gespeicherte Text bleibt für ältere
Leser erhalten. Version 1 unter `meta.document` liefert die strukturierte
Darstellung, den Wiener Stichtag, die Auftrags-ID und den Vergleichswert.
Freitext wird als Text dargestellt. Aufeinanderfolgende Sterne werden nur im
Kompatibilitätstext gegen die alte Hervorhebungslogik getrennt.
Health Export V3 liest seine eigene Periode frisch und enthält weder
Bericht noch Ereignisse. Laborkommentare bleiben dort als `doctor_comment`.
Die folgenden Produktionsangaben beschreiben frühere Freigabestände.

## Supabase-Modernisierungsvertrag — D32 technisch ausgerollt

Der folgende Vertrag ist mit Monthlyversion 66 unter D32 ausgerollt.
Echter Owner-JWT und der benannte interne Mapstore sind runtimegeprüft.
D33: Stephan bestätigt neue Berichte nach Deploy ohne Fehler auf Live Server/PC
und Android. Der bereitgestellte Health Export V3 bestand den vorhandenen
Sourcevalidator; er enthält Daten, keinen Berichtstext. Render-/Berichterfolg
ist Owneracceptance; keine zusätzliche APK-/Store-/Widgetmigration behauptet.
Lokale Fixtures ersetzen keine Live-Acceptance. Android/APK, aktive Signingrotation und
Legacyabschaltung benötigen ihre eigenen Gates. Keine zusätzliche Modulrolle.

- Range-Reportcaller verwendet raw public `apikey` plus aktuellen User-Bearer.
  Backend verlangt verifizierten nicht-anonymen festen MIDAS-Owner.
- Activitysnapshot bleibt über authentifizierten Userclient/RLS-RPC; interner
  Reportclient wählt ausschließlich `monthly_report_backend`. Ein vorhandener
  ungültiger moderner Store darf nicht auf Legacy oder Schedulernamen ausweichen.
- Zeitraum, singleton create-then-replace, sanitisiertes Fehlerverhalten und
  report-first/read-back/Render/Unlock-Lifecycle bleiben erhalten. Kein Monthly-
  Scheduler entsteht. Der benannte Mapstore wurde im D32-G3-Fenster verifiziert.


## R13-Produktionsstand (2026-08-26)

Neue Range-Arztberichte verwenden produktiv genau einen requestgebundenen
SQL26-Snapshot für Activity V1 und V2. Berechnung und vollständige
Contractvalidierung erfolgen vor dem atomaren Ersatz des einen
Report-Singletons. Bestehende Altberichte wurden nicht migriert. Der Bericht
bleibt kompakt und enthält keine Übungs-, Satz-, Gewichts- oder
Coachingdetails.

## Einordnung

- Zweck: Einen aktuellen Arzt-Bericht für einen expliziten Zeitraum erzeugen,
  speichern und darstellen.
- Produktmodell: `0..1` ersetzbarer Bereichsbericht für das persönliche
  Single-User-MIDAS.
- Nicht Teil des Moduls: Monatsberichte, Scheduler, Report-Archiv, Diagnosen
  oder Therapieentscheidungen.

Related docs:

- [Doctor View Module Overview](Doctor View Module Overview.md)
- [Medication Module Overview](Medication Module Overview.md)
- [Health Capture and Reports QA](../qa/health-capture-reports.md)
- [Activity V2 R11 Roadmap](<../archive/MIDAS Activity V2 R11 Doctor View and Report Integration Roadmap (DONE).md>)
- [Activity V2 R11 Evidence](<../archive/MIDAS Activity V2 R11 Doctor View and Report Integration Evidence (DONE).md>)

---

## 1. Kernkomponenten

<!-- markdownlint-disable MD013 -->

| Datei | Verantwortung |
| --- | --- |
| `app/modules/doctor-stack/reports/index.js` | Clientvalidierung, Current-Read, Darstellung und Erzeugungsflow |
| `app/modules/doctor-stack/doctor/index.js` | Permanente Reportfläche und Zeitraumkontext |
| `app/supabase/api/reports.js` | Erzeugung und Standprüfung |
| `app/supabase/api/system-comments.js` | Geschützter Berichtread innerhalb derselben Sitzung |
| `sql/33_Report_Snapshot.sql` | Quellprojektion, Vergleich und geschützter Ersatz |
| `backend/supabase/functions/midas-monthly-report/report-sources.ts` | Validiert die Quellen vor der Berechnung |
| `backend/supabase/functions/midas-monthly-report/index.ts` | Datenaggregation und Repository-Adapter |
| `backend/supabase/functions/midas-monthly-report/request-contract.ts` | Auth-, JSON- und Zeitraumvertrag |
| `backend/supabase/functions/midas-monthly-report/report-lifecycle.ts` | Build-before-write und Singleton-Replacement |
| `sql/19_Report_Lifecycle.sql` | Fresh-Setup-Singleton-Index |
| `app/styles/doctor.css` | Berichtsdarstellung und Erzeugungsformular |
| `backend/supabase/functions/midas-monthly-report/activity-consumer.ts` | Bestehender Activity-Vertrag, Quelle ab v38 in SQL33 |
| `backend/supabase/functions/midas-monthly-report/activity-report.ts` | Produktiver kompakter Activity-Untervertrag für neu erzeugte Berichte |
| `sql/25_Activity_Consumer_Compatibility.sql` | Produktiv installierter read-only V1-/V2-Snapshot-RPC; keine Report-DML |

<!-- markdownlint-enable MD013 -->

## 2. Datenmodell

- Tabelle: `public.health_events`
- `type = 'system_comment'`
- `payload.subtype = 'range_report'`
- Wichtige Payload-Felder:
  - `period.from`
  - `period.to`
  - `report_type = 'range_report'`
  - `text`
  - `summary`
  - `meta`
  - `generated_at`
  - `created_at`
  - BP-, Body-, Lab- und Activity-Serien

Bestehende Berichte werden beim Versionswechsel nicht verändert.

Der partielle Unique-Index `uq_events_range_report_per_user` erzwingt
höchstens einen `range_report` je technischer `user_id`. MIDAS bleibt
fachlich eine Single-User-App; `user_id` ist die bestehende
Authentifizierungs- und Ownership-Grenze.

## 3. Zeitvertrag

- Request und Payload verwenden ISO-Tage `YYYY-MM-DD`.
- `to` darf nicht nach dem aktuellen Kalendertag in `Europe/Vienna` liegen.
- `from <= to`.
- Der inklusive Zeitraum ist auf 400 Tage begrenzt.
- `health_events.ts` wird auf UTC-Mittag des `period.to` gesetzt.
- Die Generated Column `health_events.day` muss dadurch `period.to`
  entsprechen.
- `created_at` bleibt beim Replacement stabil.
- `generated_at` beschreibt die aktuelle erfolgreiche Neuberechnung.

## 4. Auth- und Request-Vertrag

- Erlaubt ist ausschließlich ein User-Bearer-Token.
- Service Role ist als Caller explizit abgelehnt.
- Der Body muss ein JSON-Objekt enthalten. v38 sendet zusätzlich
  `request_id` und `previous` mit ID und bisherigem Generationswert oder
  null für die Erstanlage. Ein Konflikt liefert 409.
- `report_type` muss explizit `range_report` sein.
- `month` wird auch als `null` abgelehnt.
- Leerer Body, ungültiges JSON, ungültige Kalenderdaten, Zukunft und zu lange
  Zeiträume liefern einen Requestfehler.
- Nur Requestfehler werden als öffentliche `4xx`-Details zurückgegeben.
- Interne Datenbank-, Build- und Lifecycle-Fehler liefern eine generische
  `500`-Meldung. Gesundheitsdaten und Rohfehler nicht protokollieren.

## 5. Datenquellen

Die Edge Function aggregiert:

- `v_events_bp`
- `v_events_body`
- `v_events_lab`
- `activity_consumer_snapshot` aus SQL26
- `read_medical_events` aus SQL32
- `user_profile`
- `health_medications`
- `health_medication_schedule_slots`
- `trendpilot_events_range`

Der Handler liest die Quellen mit dem Userclient über
`read_report_sources`. SQL33 bindet alle Ereignisseiten und den
V1-/V2-Snapshot in dieselbe Datenbanksicht. `buildActivityReportPayload`
validiert den Aktivitätsblock und ersetzt die Platzhalter.
Die im Arztpanel geladenen Einzelseiten begrenzen den Bericht nicht.
Eine Aktualisierung der Karten ersetzt keinen gespeicherten Bericht.

Medication- und Slot-Reads sind explizit auf den authentifizierten Nutzer
begrenzt. Ein fehlgeschlagener Domain-Read verhindert den Report-Write.

### 5.1 R11-Activity-Untervertrag

- Report-first bleibt unverändert: Der aktuelle Arztbericht ist der primäre
  Inhalt und in 60-90 Sekunden erfassbar.
- Die Trainingszusammenfassung beschränkt sich auf letzte Aktivität, aktive Tage pro
  Woche sowie Gesamt- und Durchschnittsdauer. Frequenzwerte besitzen höchstens
  eine Dezimalstelle.
- Keine Übungen, Sätze, Reps, Gewichte, Volumen oder Empfehlungen gelangen in
  den Bericht. Der vollständige R10-Coaching-Export bleibt getrennt.
- Der Snapshot wird vollständig validiert und vor jedem künftigen Write gebaut.
  Read-, Contract- oder Buildfehler verhindern den Report-Write atomar.

## 6. Persistenz und Replacement

1. Auth und Request werden vollständig validiert.
2. Der interne Client liest die bisherige Identität im Ownerbereich.
   Mehr als ein Bericht oder eine Abweichung vom erwarteten Stand verhindert den Write.
3. Der Userclient liest die Quellen gemeinsam über SQL33.
4. Der Handler validiert die Eingaben und baut das vollständige Dokument.
5. Unter Nutzerrechten sperrt `replace_range_report` konkurrierende
   Erzeugungen je Owner, prüft die bisherige Berichtsversion und vergleicht Eingaben und
   Wiener Stichtag erneut. Konflikt bedeutet neu lesen, kein zweiter POST.
6. Einfügen oder Update derselben ID mit Erhalt der Erstanlage.
   Tag und gespeicherter Payload werden noch in der Transaktion geprüft.

Damit bleibt der bisherige gültige Bericht bei Read-, Build-, Insert- oder
Updatefehlern erhalten.

## 7. Client-Read und Darstellung

- Die Doctor View lädt den aktuellen Bereichsbericht additiv paginiert.
- Ungültige, zukünftige oder leere Kandidaten werden verworfen.
- Auswahlreihenfolge:
  1. größtes `period.to`
  2. Sortierzeit aus `generated_at`, ersatzweise `created_at` oder `ts`
  3. deterministischer ID-Tie-Break
- Eine wiederholte Seite ohne Fortschritt oder mehr als 50 Seiten führt
  fail-closed zum Fehlerzustand.
- Ein einzelner unlesbarer Bericht mit eindeutiger ID und verwendbarem
  Generationswert darf nach vollständigem Read bewusst ersetzt werden.
  Nur sein Vergleichsschlüssel bleibt verfügbar. Ohne eindeutige Identität
  oder bei Lesefehler bleibt die Erzeugung gesperrt.
- Berichtstext wird vor HTML-Darstellung escaped.
- Es existieren weder Inbox-Filter noch Archivaktionen.

## 8. Erzeugungsflow

- Einstieg: `Neuer Bericht` in der Doctor View.
- Ab Webstand v35 schlägt das separate Formular das gültige Berichtsende bis heute in Wien vor, sonst die letzten 91 Tage einschließlich heute. Liegt der Beginn zu weit zurück, ist eine gültige Auswahl erforderlich. Einzelwerte, Export und Verlauf setzen diese Felder nicht.
- Der Nutzer bestätigt oder ändert `from` und `to`.
- Der Client validiert denselben 400-Tage-Vertrag wie die Edge Function.
- Der Write erfolgt explizit.
- Nach erfolgreichem Write wird die Current-Fläche aktualisiert.
- Ein Fehler des nachgelagerten UI-Refreshs ändert einen erfolgreichen
  Persistenzstatus nicht in einen Generierungsfehler.

## 9. Recovery und Betrieb

- Reports sind abgeleitete Arbeitsdokumente; Gesundheits-Rohdaten bleiben die
  Source of Truth.
- Ein Restore darf ohne Report starten. Der nächste explizite Create-Flow
  rekonstruiert den aktuellen Bericht.
- Es gibt keinen Monatslauf. Der interne Zugriff bleibt an `monthly_report_backend` gebunden.
- Der technische Function-Name `midas-monthly-report` bleibt aus
  Kompatibilitätsgründen bestehen.

## 10. QA-Kernpunkte

- Auth-, JSON-, `month`- und Range-Grenzen.
- Wiener Tagesgrenze.
- Inklusive 400-Tage-Grenze.
- Build-before-write.
- Zero-State, Replacement und stabile ID/`created_at`.
- Konflikte bei Erstanlage und Ersatz, keine blinde Wiederholung.
- Interne `500`-Details bleiben aus dem Client.
- Genau ein produktiver `range_report`.
- Kein aktiver Monthly-, Scheduler-, Inbox- oder Archivpfad.
- R11: V1-/V2-/Mixed-/Empty-Reportcopy, JS-/TS-Parität, Fehlersanitization,
  Build-before-write und Legacy-Payloads. Keine Activity-/Report-DML im Test
  und kein Productimport vor R13.

## 11. Definition of Done

- Die Edge akzeptiert ausschließlich explizite Bereichsberichte.
- Ein neuer Bericht ersetzt den bisherigen Bericht sicher in-place.
- Doctor View zeigt Current oder einen verifizierten Zero-State.
- Runtime, SQL, QA und Recovery beschreiben denselben Singleton-Vertrag.
- Der Bericht verwendet den gemeinsamen Trainingsstand seit R13. Die
  Einzelwertansicht hat keinen eigenen Berichtsschreibpfad.
