# EEB-EX-02 · Einzelne Werte sicher korrigieren

**EXECUTION · DONE · W1b · R3 · gated · 27.12.2026**
[EEB-RW-01](EEB-RW-01%20%28DONE%29.md) · Owner Stephan · Doku und Evidence beim
ausführenden MIDAS-Hauptagenten. **W1 lokal abgeschlossen** · keine Auslieferung.

## Startkarte

Direkt an der Tageskarte bearbeitet Stephan die gewählte Messung. Nach
Speichern oder Abbrechen bleibt er an derselben Stelle. Beim Löschen ist
vor der Bestätigung klar, welche Messung verschwindet. Die restliche Karte,
der bisherige Bericht und fremde Felder bleiben erhalten.

[AGENTS](../../AGENTS.md) → [Produkt](../../README.md#hinweise-fuer-llms-und-coding-agents)
→ [Gesamtvertrag und Beschlüsse](EEB-RW-01%20%28DONE%29.md#entscheidungen) →
[Planreview](EEB-RW-01%20%28DONE%29.md#planreview) → [Resume](#resume-card) und aktuelle
Belege → `git status --short` und betroffener Diff. Lokale Vorarbeit
`AGENTS.md` und fremde Änderungen schützen.

**BLUEPRINT / 2026-12-26 / Wirkung** nach [Execution][form] und
[gemeinsamer Auftragsbasis][basis] einschließlich NOMOS E01, MIDAS-QA,
ATLAS und PRISM-Planprüfung. Planfreeze 26.12.2026, ausführbarer Freeze
27.12.2026. C0/C1 und [K1–K5, K6 nur bei Bedarf][cap] gelten in ihrer Nachweisgrenze. Volle
Prüftiefe für Werttreue, Nebenwirkungen, Konkurrenz und Rückweg.
Owner-/Clientwahl NOT_OBSERVABLE.
Umfang groß durch DB, lokale Kopien und bestehende V2-Historie.
Ein Bearbeiter hält die zusammenhängenden Schreibverträge konsistent.

**Startbedingung.** [EX-01](EEB-EX-01%20%28DONE%29.md) und [EV-POST-01](EEB-Evidence%20%28DONE%29.md#ev-post-01) sind die Vorlieferung.
G-START von Stephan im Chat 27.12.2026 für EX-02, reversible lokale Implementierung, isolierte DB, Browser, native Reviews und Doku. G-CR abgeschlossen, G-GERÄT für A1 erteilt. Desktop-A1 abgenommen. G-LIVE offen.
[G-START, Umfang und Endpunkt][g] bleiben an den konkreten Auftrag gebunden.
Keine externe, produktive oder Git-Wirkung aus diesem Plan.

## Ausgangslage und Vertrag

**C3 · FOCUSED_COMPLETE · VALID für die Planung.** Stand 26.12.2026
vor EX-01. [Capture][capture], [Doctor][doctor], [Activity][act],
[Profil][profile], [Protein][protein], [Trendpilot][tp], [Push][push],
[Supabase][sb].
Schlüssel, Validierungsunterschiede und Folgeverbraucher lokal geprüft.
Nach EX-01 die tatsächlich gelieferten IDs, Leser und die nun aktive
Löschbindung neu belegen. Konsistenz lokaler Kopien, Datenbankstand und
Laufzeit nicht bewiesen.

- **D21.** [SQL01][schema] bildet `day` aus `ts` in `Europe/Vienna`.
  [notes.js](../../app/supabase/api/notes.js) löscht bisher nach Typ und
  UTC-Tagesfenster. Auch `deleteRemote(id)` beweist mit HTTP-Erfolg allein
  keine betroffene Zeile. [format.js](../../assets/js/format.js) kann mehrere
  Events erzeugen, `syncWebhook` vermerkt nur die erste Remote-ID.
- **D22.** [SQL13][types] kennt `bp`, `body`, `lab_event` und `note`.
  Nicht die beschreibenden Namen in älteren Übersichten verwenden.
  `vitals/lab.js` erlaubt in der Eingabe Lücken, der SQL-Trigger verlangt
  eGFR und Kreatinin. Bei Body stehen UI-Pflichtfelder neben zulässigen
  Teilmessungen. Eingabe und Doctor-Karte beschriften eGFR unterschiedlich.
  Vor dem Editieren Einheiten, historische Datensätze, notwendige Felder
  und tatsächlich geltenden Stand klären. Keine erfundene Ergänzung oder
  automatische Umrechnung. D6 verlangt eine funktionierende Laborkorrektur
  innerhalb von W1. Eine spätere Ausgliederung ist keine Ausweichlösung.
- **D23.** `app/modules/incidents/index.js` liest heutige Einträge lokal.
  `vitals/body.js` stößt beim Anlegen Protein an. `profile/index.js`
  liest den jüngsten Laborstand. `midas-protein-targets` verwendet dessen
  CKD-Stufe mit eigenem Fallback. `midas-trendpilot` nutzt eGFR und
  Kreatinin. Der bestehende V3-Export liefert auch den Laborkommentar.
  `assets/js/main.js` kapselt den
  Activity-Controller. Dessen `openHistory()` hat bisher kein ID-Ziel,
  [die Historie][hist] kennt `openDetail(sessionId)`.
- **Grenze.** Änderung vorhandener Werte und Kommentare am bestehenden
  Tag. Keine Erfassung über den Editor, keine Tageslöschung, kein V1-Edit,
  keine Reaktivierung alter Writer. Kein stiller Report-Write,
  keine Änderung an Grenzwerten, Proteinformel, Dosierung oder Zeitjobs.

## Phasen und Ausgänge

| Schritt | Status | Nachweis vor dem nächsten Schritt |
| --- | --- | --- |
| S1 | DONE | IDs, Feldrechte und Nebenwirkungen je Datentyp nachweisen. |
| S2 | DONE | Werttreue und Konfliktvertrag mit hartem Gegenbeispiel festlegen. |
| S3 | DONE | Verlust- und Fehlerrisiken samt Rückweg prüfen. |
| S4R | DONE | Erlaubte Writes, Preimages, Isolation und Folgetests einfrieren. |
| S4 | DONE | EV-L-02/HCR-042 und EV-L-02 Fortsetzung. |
| S5 | DONE | Desktop-A1 und ausdrückliche Eingrenzung, EV-W-02-03. |
| S6 | DONE | W1 synchronisiert, EV-POST-02 und Archiv geprüft. |

### Ausführungsentscheidungen am 27.12.2026

- S1 · Nativer Full Review, EV-B-02. Vorlieferung bestätigt, Risiken F21–23
  beim Hauptagenten. Korrektur schreibender Verträge erforderlich. Weiter S2.
- S2 · Nativer Full Review. D22/F04 fachlich im Quellvertrag gelöst,
  siehe EV-B-02. Wie im Originalformular indexierte eGFR. SQL-Pflichtpaar,
  Teilkörper möglich. Bewusstes Leeren entfernt nur das optionale Feld.
  Keine Umschreibung von Altbeständen. Unbekannte Form bleibt geschützt.
  Ein ruhiges Aktionspaar pro Karte, bei mehreren Quellen explizite Wahl.
  Direkte Korrektur im Kontext. Test gegen Wegspringen nach langem Scrollen,
  Rundung und ungewollte Änderung des Abends, Vergleich v35/neu in Chromium
  und später A1. R01 und R03 wie unten. Weiter S3.
- S3 · Nativer Full Review. P0 Ziel und Konkurrenz F21 → HCR-042/043,
  P0 lokaler Altstand F22 → HCR-044/045, P1 Recovery/Fokus F23 →
  HCR-043/046. Keine Wiederholung unklarer Writes. Lesefehler separat.
  Stop bei ungesicherter Mutation, keine Datenrücksetzung. Weiter S4R.
- S4R · Nativer Full Review. S1–3 konsistent, groß wegen Kopplung von
  Persistenz, UI, Last Mile, Abnahme, Reviews und Doku. Briefing im Chat.
  Ein Bearbeiter. Keine offene Grundsatzfrage für S4.1. K1–4 lokal
  gemäß EV-B-02, K5 nur Vorbeleg, K6 gesondert. Weiter S4.1.

**Freeze** zusätzlich zu den Blockverträgen unten. Je Block Preimages in
%LOCALAPPDATA%/MIDAS-EEB/EX02-20261227/before aus der Arbeitskopie.
Nur eigenes Delta nach Vergleich zurücknehmen. Neue Dateien separat
entfernen. Vor Freigabe keine Übermittlung. G-CR-Soll ist ausschließlich
das vor S5 abgeglichene Implementierungs- und Testdelta dieser Blöcke.

1. SQL 31_Single_Event.sql und 31_Single_Event_Rollback.sql, tests/31_Single_Event.sql
   unter sql, nach SQL01/04/11/13 und betroffenen Rechten SQL16.
   Nur neue Invoker-Funktion unter RLS, Rollenprüfung, gesperrter Vergleich,
   Feldliste, Rückgabe und separater Read. RB-004 ausschließlich lokal.
   app/supabase/api/vitals.js und vitals-stack/vitals/{bp,body,lab}.js.
   Keine UI-Bindung vor HCR-042. Änderung an ACL, Parser oder CAS invalidiert.
2. Doctor index.js und corrections.js unter app/modules/doctor-stack/doctor,
   app/styles/doctor.css, assets/js/{main,data-local}.js, app/modules/{hub,
   incidents,profile,vitals-stack/protein}/index.js soweit betroffen,
   app/supabase/api/notes.js für ungenutzte Tageslöschung. HCR-043–045 bei
   geänderter Feld-, Session-, Offline- oder Consumerwirkung. Erst BP in
   echter PWA an PostgREST, dann restliche Varianten. Keine Änderung der
   Berichtsberechnung, Edge-Formeln, Push- oder Zeitjobs.
3. Training wie unten, zusätzlich activity-product-controller.js im v2-Ordner.
   HCR-046 bei Änderungen an Identität, Rückweg und Writer. V2 nutzt SQL23.
   Gemeinsam v36 in index.html, service-worker.js, app/app.css,
   assets/js/boot-auth.js, app/supabase/index.js. Bei geändertem Load
   CORE-014, aktuelle Guards und zugehörige Vertragsprüfungen wie EV-CR-01
   sowie direkte Controller-Tests. Historische Bindungen bleiben.

**S4R-Nachtrag 27.12. · F24.** S2/S3 und Freeze nativ nachgeprüft.
Beim Wiederverbinden greift app/supabase/api/push.js ebenfalls auf
getAllEntries zu. Diese direkte Schreibfolge gehört zu S4.2. Ausgeblendete
Anteile weder erneut anlegen noch als erledigt markieren. Unabhängige
ausstehende Einträge erhalten. HCR-044 zählt Korrektur und Reconnect
getrennt. Fehlende Körper- und MAP/PP-Werte im Kartenpfad vor fmtNum
schützen. Keine Änderung der globalen Formatierung.

**S4R-Nachtrag 27.12. · F25/F26.** G-START bestätigt. S2 Full Review
zum direkten R9-Vertrag. Eingabe synchron übernehmen, Klickziel erhalten,
Tag zeigen, Änderungen bis zur Bestätigung schützen. Auch Replace und
Delete nur einmal senden. R9-Abgleich und bewusste Wiederholung erhalten.
S3 Full Review gegen tatsächlichen HTTP-Transport und Detailzustand.
Klickverlust, Wiederholung nach 503 bzw. 401 und Dirty-Flag trotz
Bestätigung betreffen denselben Weg. S4R Full Review, freigegeben lokal
zusätzlich v2/{session-history-shell,session-history,data-access}.js,
zugehörige Vertragstests und exakte v36-Bindungen. HCR-046 gegen
Klickfolge, Fehler, Rückweg und Recovery, CORE-014 bei Load-Änderung.
K1–4 und before verifiziert, Rückweg als Paar wie S4.3. Kein neuer Writer.

### S1 bis S3

**S1.** EV-POST-01 gegen aktuelle Karten, Leser und Identitäten prüfen.
`assets/js/{format,data-local,main}.js`,
`app/supabase/{index,api/notes,api/vitals,core/http}.js`,
`app/modules/vitals-stack/vitals/{entry,bp,body,lab}.js` sowie SQL01,
04, 11, 13, 16 auf Eingabe, Präzision, Leerwerte, Projektion, RLS und
Schreibrechte abgleichen. Je Quellart die Kette vom Klick bis zum
Rücklesen und lokalem State festhalten. Bei Activity zusätzlich
`activity-product-controller.js`, `session-history.js`, `session-correction.js`,
`session-recovery.js`, SQL23 und produktive Mount-/Rücksprungpfade lesen.
Die Laborkette von `lab_comment` über `payload.comment` bis
`doctor_comment` (SQL11 und V3) prüfen. Die beiden genannten Reader unter
`backend/supabase/functions/` und ihren jeweiligen Zeitbezug abgleichen.
Offene medizinische Bedeutung mit Stephan vor Abschluss von S2 klären.

**S2.** Kompakte vorbefüllte Bearbeitung im bestehenden Kartenstil.
Benannte Aktionen „Bearbeiten“ und „Löschen“ nebeneinander, klarer Fokus,
„Speichern“ und „Abbrechen“. Bei mehreren Quellen explizit auswählen,
eine eindeutige Quelle direkt mit sichtbarem Kontext öffnen. Nach Abbruch
oder Rücklesen Tab, Position und Fokus über die Quell-ID halten. Entfällt
die Zeile, Fokus zum nächsten Eintrag, sonst zum vorigen, bei leerer Liste
zum Tab. Kein Rücksprung an den Anfang nach langem Scrollen.
Unveränderte Eingabe und Abbruch ohne Write. Offene Eingabe vor unbeabsichtigtem
Verlassen schützen, bei Logout sofort verwerfen. Keine Änderung der aktuellen
Vitals-Formulare oder eines offenen Trainingsentwurfs durch Vorbelegung.

| Quelle | Editierbar | Unveränderliche Grenze |
| --- | --- | --- |
| BP | Sys/Dia in mmHg, Puls/min, zugehöriger Kommentar | Morgen oder Abend einzeln, MAP und PP nur abgeleitet |
| Körper | Gewicht in kg, Bauchumfang in cm, Fett und Muskel in % | kg-Ableitungen aus bestehender Projektion |
| Labor | eGFR, Kreatinin, HbA1c, LDL, Kalium, CKD-Stufe, Kommentar | bestätigte Einheit je Feld, keine Stufenableitung |
| Tagesnotiz | Originaltext der Notiz | kein zusammengesetzter BP-Kommentar |
| Training V1 | gezielt löschen nach Bestätigung | sonst nur lesen |
| Training V2 | „In Training bearbeiten“ | Änderung und Löschung ausschließlich in Activity V2 |

eGFR vorab gegen `ml/min/1,73 m²` im Vitals-Formular und `ml/min` in
der bisherigen Anzeige klären. Kreatinin und LDL in mg/dl, HbA1c in %,
Kalium in mmol/l. Deutsche Dezimaltrennung, fehlend versus null und
ungeschnittene Originalpräzision erhalten. Unveränderte Werte niemals aus
gerundetem Anzeigetext erzeugen. BP-Reihenfolge, Kommentarpflicht und
fachliche Plausibilität aus den bestehenden Regeln teilen. Altdaten dürfen
lesbar bleiben, auch wenn ein verlustfreies Update zunächst gesperrt ist.
Ungeklärter Pflichtfall ist eine Lücke, keine vollständige Abnahme.

**Atomare Grenze.** Pro bewusster Aktion genau eine autorisierte Quelle.
ID, Owner aus der aktuellen Session, Typ, Tag, Kontext und erwarteten
Originalstand serverseitig in derselben Mutation prüfen. Bevorzugt eine enge
parameterisierte Funktion im bestehenden API-/SQL-Muster, falls der
REST-Vertrag keinen sicheren bedingten Write mit Rückgabe ermöglicht.
Keine Rohwerte in URLs. S1 prüft ausdrücklich die fehlende allgemeine
Änderungsspalte im Basisschema. Vorherigen Originalinhalt gegebenenfalls
im autorisierten Funktionsaufruf als Vergleichswert übergeben und unter
derselben Zeilensperre vergleichen. Kein separater Vorab-GET als Ersatz.
Keine offene generische Payloadmutation.
Keine Änderung von `ts`, ID oder Owner. Teiländerungen erhalten alle anderen
Felder. RLS und explizite Rechte, kein Client-Admin. Ein Erfolg verlangt
genau einen Treffer und geprüftes Ergebnis. Bei Nulltreffer, Konflikt oder
unklarem Netzresultat denselben Datensatz neu lesen. Keine automatische
Wiederholung, kein stilles Überschreiben und keine Ersatzanlage. Späte
Antworten nach Kontextwechsel berechtigen keine Folgeaktion.

**S3.** P0 falsche Zeile, veralteter Write oder falsche aktuelle
Gesundheitsdaten. P1 verlorene Notiz, alte lokale Anzeige, Fokusverlust
oder Abbruch eines laufenden Trainings. Für jeden Fall Gegenprobe unten
zuordnen. Rückfall nach bestätigtem Write ist Nachsynchronisieren. Eine
Code-Rücknahme stellt keine gelöschten Daten wieder her.

### S4R und S4

Vor Umsetzung Datenschnitt, Feldmatrix, lokale Invalidierung, V2-Übergang,
K1–K5 je Block, [DB-Isolation][backend] und Endzustand verbindlich klären.
Bleibt ein RPC nötig, in S4R konkrete nächste freie SQL-Datei, Vorwärts-
und Rückweg, betroffene Rechte und [RB-004][sqlrb] festlegen. Nur eigene
neue Objekte zurücknehmen. Kein Daten-Reset. Aufwand und Abnahmepunkte
kurz vorstellen, nach grünem Freeze datiert zu S4.1.

- **S4.1 · DONE · EV-L-02/HCR-042.** Aus D21/D22 gemeinsame Validierung in den
  Vitals-Modulen extrahieren, gezielte Operation in `app/supabase/api/`
  über die vorhandene API einbinden. Wenn nötig enges SQL-Paar mit Tests
  unter `sql/`. Native Prüfung der Mutation und aller direkten Capture-
  Consumer, HCR-042 sowie BS-006–008/010 bei SQL. Bis zur bewiesenen
  Zielbindung keine aktive UI-Mutation. Bei Fehler Adapter und eigene
  isolierte DB-Änderung zurücknehmen.
- **S4.2 · DONE · EV-L-02 Fortsetzung.** Karten im Doctor-Modul, `app/styles/doctor.css`,
  `assets/js/data-local.js`, `assets/js/main.js` und nur direkt betroffene
  Consumer. Früh eine BP-Karte über echte Gesten prüfen, dann alle
  Quellen. Alte Tagesaktion entfernen. Lokale Zuordnung nur bei Nachweis,
  sonst betroffene Sicht bis zum Neuabgleich als unvollständig markieren.
  Ein mehrteiliger lokaler Eintrag verliert keine anderen Daten.
  Bei heutigem BP den tatsächlichen Restbestand auswerten, kein blindes
  `bp:changed` beim Löschen. Keine Pushs aus Retrospektive.
  Historisches Gewicht nie als heutigen Input einspeisen. Bei Änderung
  oder Wegfall der jüngsten Quelle aktuellen Profil-/Lab-/Gewichtsstand
  neu lesen und den gültigen Proteinpfad samt Doctor-Lock, Fallback und
  Cooldown beachten. Bei fehlender Grundlage keine erfundene Neuberechnung.
  Detail, Chart, Profil und Export nach Geltungsbereich aktualisieren.
  Bestehende Trendpilot-Hinweise bleiben datierte Auswertungen. Beim
  nächsten regulären Lesen muss die korrigierte Quelle gelten. Keine
  historischen Hinweise umschreiben und keinen Zeitjob anstoßen.
  Bei bestätigter Änderung oder Löschung direkt an den Einzelwerten
  kurz erklären, dass ein gespeicherter Bericht erst bei Neuerstellung
  aktualisiert wird. Kein zusätzlicher Dialog und keine Aussage, ob die
  Änderung den Bericht betrifft. Der Vergleich folgt in EX-04.
  Folgefehler getrennt vom erfolgreichen Write melden. HCR-043–045.
  Bei Verletzung der Zielbindung die Mutation sofort sperren. Lokale
  UI und API auf das letzte geprüfte Paar zurückführen. W1a bleibt intern.
- **S4.3 · DONE · EV-L-02 Fortsetzung.** `doctor/activity-consumer-view.js` und
  `doctor/index.js` mit schmalem Übergang über Hub und `assets/js/main.js`
  in den vorhandenen Activity-Controller verbinden. Seine exakte
  öffentliche Schnittstelle und Vertragsprüfungen bewusst anpassen.
  `source + id` validieren, Freigabe und Recovery respektieren. Bei
  blockierter Sitzung keine Verwerfung. Nach Rückkehr dieselbe Position
  oder nächsten Nachbarn laden. V1-Löschung auf ID umstellen. Den Übergang
  von der Sperre in EX-01 zur gezielten Aktion durch einen ID-Test absichern.
  Den historischen v24-Test nicht als heutigen Produktnachweis führen.
  HCR-046/047, Worker- und Produktladeprüfung. Bei Fehler den Übergang
  sperren und den letzten konsistenten Webstand wiederherstellen.

### S5 · Sicherheit der Änderungen

[Lokale Matrix](EEB-Evidence%20%28DONE%29.md#ev-l-02-fortsetzung) mit HCR-042–046
und den betroffenen Anteilen von [HCR-012/027/036][hcr], [CORE-013/014][core],
[PT-003/012–013](../qa/push-trendpilot.md) und [BS][bs]. Die [Fachsuite][hcr]
besitzt die sechs Testdefinitionen HCR-042–047 gemäß [QA][qa].

**27.12.2026 · Nativer Full Review vor G-CR.** Hauptagent,
v35 → v36 gemäß [Prüfumfang](EEB-Evidence%20%28DONE%29.md#ev-cr-02). SQL31
mit Invoker, Rollen, RLS, Identität, Versionsvergleich unter Sperre,
Feldrechten und Rücklesen geprüft. SQL13, Einheiten und Originalpräzision
gegen Dialog und Writer abgeglichen. Sitzungswechsel, späte Antworten,
lokale Kopien, Reconnect, Folgeaufrufe und Ladepfade einschließlich Worker
gegen die direkten Consumer geprüft. F21–26 lokal behandelt. Beim
Rückweg konnte eine zweite Aktualisierung die neue Karte verdrängen.
F27 im Doctor korrigiert und mit überlappenden Abrufen nachgeprüft.
Im geprüften Umfang kein offener P0/P1. [Wirkung](EEB-Evidence%20%28DONE%29.md#ev-r-02)
lokal belegt.

**G-CR erteilt · 27.12.2026 · Stephan im Chat.** CodeRabbit für das
[EX-02-Delta](EEB-Evidence%20%28DONE%29.md#ev-cr-02) auf v35, exakt 37 Pfade v36
einschließlich Kontext. Ein technischer Basiscommit und vier temporäre
Intent-to-add-Einträge nur in der isolierten Wegwerfkopie ohne Remote.
I, ggf. V nach begründetem Fix und Retest, ggf. technischer R, maximal
drei Reviewaufrufe ohne bezahlte Credits. Bei fremdem Inhalt, Secrets
oder ungeklärter Drift vor Versand stoppen. Externe Übermittlung nicht
rückholbar. Eigene Einträge entfernen und Kopie nach Abgleich auflösen.

**S5 · Abschlussentscheidung am 27.12.2026.** [I und V](EEB-Evidence%20%28DONE%29.md#ev-cr-02)
abgeschlossen, F28–32 im zulässigen Rahmen korrigiert und gezielt geprüft.
Die separate Kopie cr36 bleibt nach blockierter Entfernung ohne Remote
und ohne Vormerkungen lokal. Der Originalindex blieb unverändert.
G-GERÄT von Stephan am 27.12.2026 für Desktop und Android mit getrennten
Testprofilen, synthetischen Daten und ausschließlich lokalem Transport.
[Desktop-Bedienweg](EEB-Evidence%20%28DONE%29.md#ev-w-02-03) einschließlich Leseposition,
Abbruch, Labor und Training durch Stephan abgenommen. Er begrenzte A1
ausdrücklich auf Desktop und beauftragte den Abschluss von W1. Android
HCR-047 NOT_RUN, kein Urteil zur echten Touch- und Tastaturbedienung.
Kein offener P0/P1. S5 DONE im vereinbarten Umfang.

### S6 · Lieferstand W1

[EV-POST-02](EEB-Evidence%20%28DONE%29.md#ev-post-02) dokumentiert Writer, direkte
Consumer, lokale Kopien und Grenzen des Änderungsnachweises. README,
Modulverträge, SQL-Hilfe, Fachsuite und gemeinsamer W1-Eintrag unter
Unreleased abgeglichen. Der QA-Index verweist bereits auf die Suite.
Setup, produktive Betriebswege, Android-Anwendung und Edge-Handler sind
unverändert. Kein Änderungsbedarf an AGENTS oder gemeinsamen Standards.
Parent und Evidence bleiben aktiv. Bei benachbarten Aufträgen nur
Übergabeverweise nachgeführt. Die isolierte A1-Umgebung ist abgebaut.

**27.12.2026 · S6 DONE.** Finaler Abgleich der betroffenen Verträge
einschließlich Archiv, eingehender Verweise, Testfallschema, Encoding,
Whitespace und Gitstatus. R8 liest den geänderten Activity-Vertrag,
deshalb gezielter Aufruf mit `--current` erfolgreich. Alle 37 Pfade
unverändert zum abgenommenen Stand. Kein erneuter Produktlauf.

## Resume Card

27.12.2026 · S1–S6 einschließlich S4R DONE. Lokaler Stand v36 nach F32,
[Vorlieferung v35](EEB-Evidence%20%28DONE%29.md#ev-post-01) und fremde Änderungen geschützt.
[Desktop-A1](EEB-Evidence%20%28DONE%29.md#ev-w-02-03) genügt laut Stephan für W1.
Android HCR-047 NOT_RUN. I/V/R/C 1/1/0/2. Kein weiterer Reviewzweck.
[Übergabe](EEB-Evidence%20%28DONE%29.md#ev-post-02) für [EX-03](EEB-EX-03%20%28DONE%29.md)
und [EX-04](EEB-EX-04%20%28DONE%29.md) ohne Startfreigabe. Keine Aktivierung.
Bei Datenrisiko betroffene Bedienung schließen und [Recovery][rec] beachten.

[form]: ../../../codex-tools/apps/blueprint/EXECUTION_ROADMAP_TEMPLATE.md
[basis]: EEB-RW-01%20%28DONE%29.md#gemeinsame-auftragsbasis
[g]: EEB-RW-01%20%28DONE%29.md#autorität
[cap]: EEB-RW-01%20%28DONE%29.md#capability-receipt
[ev]: EEB-RW-01%20%28DONE%29.md#nachweise-und-abschluss
[qa]: ../qa/README.md#testfallschema
[hcr]: ../qa/health-capture-reports.md
[core]: ../qa/core-runtime.md

[capture]: <../modules/Capture Module Overview.md>
[doctor]: <../modules/Doctor View Module Overview.md>
[act]: <../modules/Activity Module Overview.md>
[profile]: <../modules/Profile Module Overview.md>
[protein]: <../modules/Protein Module Overview.md>
[push]: <../modules/Push Module Overview.md>
[tp]: <../modules/Trendpilot Module Overview.md>
[sb]: <../modules/Supabase Core Overview.md>
[schema]: <../../sql/01_Health Schema.sql>
[types]: ../../sql/13_Activity_Event.sql
[hist]: ../../app/modules/vitals-stack/activity/v2/session-history.js
[backend]: ../../backend/README.md#lokaler-supabase-stack
[sqlrb]: ../qa/runbooks/supabase-sql-cutover.md
[rec]: ../qa/runbooks/midas-minimal-recovery.md
[bs]: ../qa/backend-supabase.md
