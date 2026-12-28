# EEB-EX-04 · Arztbericht und gemeinsamer Abschluss

**EXECUTION · DONE · W3 · R3 · gated · 28.12.2026**
[EEB-RW-01](EEB-RW-01%20%28DONE%29.md) · Owner Stephan · Doku und Evidence beim
ausführenden MIDAS-Hauptagenten. **S1–S6 DONE · A3 Desktop abgenommen**.

## Startkarte

Stephan kann beim Arzttermin den Zeitraum, Stand und die selbst
dokumentierten wichtigen Ereignisse auf einen Blick auseinanderhalten.
Ein neuer Bericht entsteht nur auf seine ausdrückliche Bestätigung.
Dieser Auftrag belegt auch den zusammenhängenden Nutzen von W1 bis W3.

[AGENTS](../../AGENTS.md) → [Produkt](../../README.md#hinweise-fuer-llms-und-coding-agents)
→ [Gesamtvertrag und Beschlüsse](EEB-RW-01%20%28DONE%29.md#entscheidungen) →
[Planreview](EEB-RW-01%20%28DONE%29.md#planreview) → [Resume](#resume-card) und aktuelle
Belege → `git status --short` und betroffener Diff. Lokale Vorarbeit
`AGENTS.md` und fremde Änderungen schützen.

**BLUEPRINT / 2026-12-26 / Wirkung** nach [Execution][form] und
[gemeinsamer Auftragsbasis][basis] einschließlich NOMOS E01, MIDAS-QA,
ATLAS und PRISM-Planprüfung. Planfreeze 26.12.2026, ausführbarer Freeze
vom 28.12.2026. C0/C1 und [K1–K5, K6 bei Außenwirkung][cap] gelten in ihrer Nachweisgrenze. Volle
Prüftiefe für Berichtsinhalt, Aktualität und Integration. Owner-/Clientwahl NOT_OBSERVABLE.
Umfang groß durch DB-Leser, Edge, Darstellung, Export und Gesamtprüfung.
Keine zweite Report-Engine, kein paralleler Entscheidungsweg.

**G-START erteilt** durch Stephan im Auftrag vom 28.12.2026.
[EX-03 S6](EEB-EX-03%20%28DONE%29.md#resume-card), [EV-POST-03](EEB-Evidence%20%28DONE%29.md#ev-post-03)
und A2 erfüllt. Reversible lokale Umsetzung, synthetische isolierte Prüfungen,
native Reviews, Korrekturen und Dokumentation bis zum jeweiligen echten Gate.
**G-INHALT erteilt** durch Stephan am 28.12.2026 für die zweite Leseprobe ohne „Nierenfunktion reduziert“, ausschließlich V3. G-CR für I am 28.12.2026 erteilt. G-GERÄT am 28.12.2026 durch Stephan auf Desktop beschränkt.
A3 als inhaltliche Desktop-Abnahme. Eigene Entscheidung für EX-04.
[Grenzen][g] bleiben wirksam. Kein G-LIVE, kein neuer PRISM-Auftrag.

## Ausgangslage und Vertrag

**C5 · FOCUSED_COMPLETE · VALID für die Planung.** 26.12.2026.
[Reports][rep], [Doctor][doc], [Activity][act], [Medication][med],
[Trendpilot][tp], [Supabase][sb], [Backend][be]. Gelesen für Datenfluss,
Zeiten, Persistenz und Anzeige. Änderungen am Quellumfang, Berichtsformat,
Auth, Renderer oder an EV-POST-01 bis 03 verlangen gezielten Neuabgleich.
SQL33 und HCR-053–058 lokal zugeordnet. Produktives Schema vor einem Rollout prüfen.

- **D41.** Im Ordner [midas-monthly-report][edge] liest `index.ts` die
  Bereichsdaten und ausgehend vom Berichtsende eigene BP-Fenster von 30
  und 180 Tagen. Medikation bezieht sich auf den Wiener Erstellungstag.
  Profil und Trendpilot haben eigene Regeln. `request-contract.ts`
  begrenzt auf 400 inklusive Tage. `report-lifecycle.ts` baut vor dem
  Speichern und ersetzt den vorhandenen `range_report`. [SQL19][sql19]
  schützt die Eindeutigkeit. Keine neue Migration alter Berichte.
- **D42.** `activity-report.ts` prüft exakte Hauptschlüssel und erkennt
  bestimmte Textblöcke einschließlich „Datengrundlage“ und „Aktivität“.
  [Web-Renderer][web] interpretiert Hervorhebungen und Listen.
  Eigenangaben müssen auch mit Sonderzeichen als Nutzereingabe lesbar
  bleiben. `health-export-v3.js` akzeptiert nur die bekannten Schlüssel.
  [System-Comments][comments] füllt `reportGeneratedAt` ersatzweise aus
  der Erstanlage oder `ts`. Im Web dient die Zeit sowohl der Anzeige
  als auch der Sortierung alter Kandidaten.
- **D43.** [Edge-Auth][ea] prüft den nicht anonymen festen Owner.
  [reports.js][api] übergibt den Zeitraum mit User-Bearer. Bestehende
  Handler-, Owner- und Mapstoregrenzen bewahren. Events über den
  authentifizierten Userclient unter RLS lesen. Kein neuer privilegierter
  Client. [Konfiguration][cfg] und tatsächliche Laufzeit getrennt prüfen.

**Grenze.** Einzelwerte bleiben wie in W1 erhalten. Keine Umstellung auf
eine reine Berichts-App, kein eigener Berichtsspeicher, keine Monatsberichte,
keine Hintergrundgenerierung, keine ärztliche Einstufung durch MIDAS.
Keine geänderten Formeln oder Empfehlungen durch den neuen Abschnitt.

## Phasen und Ausgänge

| Schritt | Status | Nachweis vor dem nächsten Schritt |
| --- | --- | --- |
| S1 | DONE | [EV-B-04](EEB-Evidence%20%28DONE%29.md#ev-b-04) und synthetischer Istbericht, F46–F50. |
| S2 | DONE | Mit Stephan Inhalt, Aktualitätsanzeige und Exportumfang entscheiden. |
| S3 | DONE | Auslassung, veraltete Aussage und Ersatzfehler gezielt absichern. |
| S4R | DONE | G-INHALT und die exakten Daten- und Kompatibilitätsgrenzen einfrieren. |
| S4 | DONE | Lesen, Erzeugen, Anzeigen und Export verbinden. |
| S5 | DONE | Vollständigen W1–W3-Ablauf und A3 nachweisen. |
| S6 | DONE | Integration schließen und aktive Dokumente kontrolliert archivieren. |

### S1 und S2

**S1.** EV-POST-01/02/03 und aktuelle Handler, Tests, Validatoren,
`app/modules/doctor-stack/{reports,doctor}/index.js`, `app/supabase/api/`,
`backend/supabase/functions/_shared/edge-auth.ts`, SQL19/26 und geliefertes
Ereignisschema vergleichen. Für jede tatsächlich genutzte Quelle Zeitbezug,
Änderungsnachweis, Recht, Fehler und Empfänger ermitteln. Die derzeitige
Gliederung mit synthetischen Beispielen darstellen. Keine privaten
Berichtsinhalte aus einem Livezugriff voraussetzen.

**28.12.2026 · S1 · Nativer Full Contract Review.** C0/C1/C5 und
[Vorlieferungen, Datenweg und offene Befunde](EEB-Evidence%20%28DONE%29.md#ev-b-04)
gegen die Arbeitskopie geprüft. D41–43 gelten mit den dort dokumentierten
Präzisierungen. Überholte Startbedingung berichtigt. F46–48 zur Entscheidung
in S2, F49–50 als Pflichtgrenzen für S3/S4R. Kein offener Blocker für
die Durchsicht. Produktstand v37 geschützt.

**S2 · G-INHALT.** Stephan einen kompakten Vorher-/Nachher-Vorschlag
für Aufbau, Reihenfolge, Informationsdichte und Aussagekraft vorlegen.
Zeitbezug, Eigenangaben und Kennzeichnung veralteter Daten zeigen.
Die bestehenden Einheiten einschließlich der eGFR-Klärung aus W1 und den
Aktivitätsblock beibehalten. Mit Stephan vor S3 festhalten, welche
inhaltlichen Änderungen er will und ob zusätzlich strukturierte Ereignisse
im Export gebraucht werden. Bei fehlender Entscheidung in S2 parken.
Keine Verpflichtung zu einem weitergehenden Neuentwurf.

1. **Auswahl.** Manuell gewähltes Intervall [a,b] als Wiener Kalendertage.
   Genau eigene `relevance IN (4,5)` mit `date_from <= b` und
   `(date_to IS NULL OR date_to >= a)`, beide Grenzen inklusiv.
   Beginn und tatsächliches Ende unverändert, offenes Ende „andauernd“
   mit Bezug zum Erstellungsstand. Nach Beginn und stabiler ID sortieren.
   Keine Rückschlüsse auf Diagnose, Ursache, Notfall oder Behandlung.
   Titel als unverfälschter Klartext. Keine interne ID im sichtbaren Text.
   Keine Informationen zu 1–3 im Bericht, auch keine Zähler oder Metadaten.
2. **Berichtsblock.** Vorschlag „Erkrankungen und Verletzungen · Eigenangaben“.
   Synthetisches Beispiel „27.12.2025–02.01.2026 · Eigener Text“.
   Bei erfolgreicher Leere „Keine für den Bericht ausgewählten
   Ereignisse dokumentiert.“ Alte Berichte ohne Block bleiben lesbar.
   Lesefehler, unklare Vollständigkeit, ungültige Zeile oder Verlust an
   Seitengrenzen verhindern den Ersatz. Kein Abschneiden langer Listen.
3. **Aktualität.** Zeitraum und tatsächliche Erstellungszeit getrennt
   zeigen. Nur gültiges `generated_at` des gespeicherten Stands oder seine
   belegte Projektion als Erstellung in Wien anzeigen. Beim alten Stand
   ohne diese Angabe „Erstellungszeit unbekannt“. Den bisherigen Fallback
   in `pickReportGeneratedAtRaw` und der Projektion aus D42 trennen.
   Die bisherige Auswahl zwischen Altkandidaten muss stabil bleiben.
   `created_at` bezeichnet die Erstanlage, `ts` den Periodenanker.
   Keiner dieser Werte belegt den letzten Ersatz.
   Für neue Berichte eine belastbare Vergleichsbasis der
   tatsächlich verwendeten Quellen vorsehen. Bevorzugt minimale serverseitige
   Revisionsinformation oder Vergleich normalisierter relevanter Eingaben
   mit dem Erstellungsstand. Vergleich nur lesend, an Owner, Berichts-ID
   und `generated_at` binden. Bei Wechsel des Berichts eine späte Antwort
   verwerfen. Keine Kopie kompletter Quellen oder zweite
   Berichtsberechnung im Client. Erfassen müssen sich auch Löschung, Änderung
   von 4 auf 3 und umgekehrt, Datumsverschiebung aus dem Fenster, BP außerhalb
   der Wahlperiode innerhalb der Vergleichsfenster sowie geänderte aktuelle
   Medikation. Keine alleinige Ableitung aus `created_at`, größtem
   `updated_at`, Seiteninhalt oder lokalem Flag.
   Bei belegtem Unterschied „Daten seit der Erstellung geändert“ mit
   bewusstem Weg zu „Neuer Bericht“. Der Hinweis aus EX-02 und der
   Ereignistext aus EX-03 bleiben auch beim Entfernen einer Eigenangabe
   wahr. Der gespeicherte Wortlaut kann bis zum Ersatz sichtbar bleiben.
   Bei Altbericht, Fehler oder fehlender Vergleichsbasis
   „Aktualität nicht geprüft“. Kein grünes Versprechen bei
   Unsicherheit. Ungeprüft als Dauerzustand neuer Berichte verfehlt das Ziel.
4. **Export.** V3 bleibt exakt verfügbar und hat keine Ereignisse.
   Ohne vereinbarten zusätzlichen Bedarf V3 beibehalten und dessen Umfang
   klar benennen. Nur bei ausdrücklicher Wahl in G-INHALT zusätzlich V4
   mit eigener Versionskennung, DTO, Filter, Datumsüberlappung, Leere,
   Zählern und Validator. Standardvorschlag nur Stufen 4/5. Kein
   stiller Einschluss privater Angaben. Keine internen Nutzer- oder
   Zugangsdaten. Download vollständig oder gar nicht.

### Durchsicht am 28.12.2026

**G-INHALT erteilt am 28.12.2026.** [Lokale Leseprobe](EEB-Evidence%20%28DONE%29.md#ev-l-04-leseprobe)
zuerst v37, dann Entwurf mit denselben synthetischen Daten. Ziel bleibt
ein in 60 bis 90 Sekunden erfassbarer Bericht. Der Arzt soll die Grundlage
jeder Zahl direkt dort finden, wo er sie liest. Eine pauschale Messzahl
neben drei unterschiedlichen Zeitfenstern würde dieses Ziel verfehlen.

1. **Lesereihenfolge.** Zeitraum, Profildaten und Erstellungsstand einmal
   im Kopf. Alter am Endtag, Profil beim Erzeugen. Labor und Eigenangaben
   nebeneinander, schmal untereinander. Dann Blutdruck, Medikation,
   Körperwerte, Aktivität und Trendpilot. Vollständige Ereigniszeiträume,
   Beginn aufsteigend mit ID als stabilem Zweitschlüssel, kein sichtbarer
   Relevanzwert. Offene Dauer „bei Erstellung andauernd“. Keine vermutete
   Verbindung mit Messwerten. Bei langen Listen muss die Orientierung zu
   den übrigen Abschnitten ohne Abschneiden erhalten bleiben.
2. **Abdeckung und Vergleich.** Pro Bereich Anzahl und Bezug vor Ort.
   Beim Blutdruck Berichtszeitraum zusätzlich zu 30/180 Tagen, deckungsgleiche
   Fenster nur einmal mit beiden Bezeichnungen. Gültige Messpaare, Messtage,
   Morgen/Abend, Mittel, getrennte Spannen, MAP und Pulsdruck. Keine
   Trendrichtung aus überlappenden Fenstern. Letzte zwei Laborkontrollen
   der Wahlperiode mit Datum, eGFR in ml/min/1,73 m² gemäß W1, Kreatinin,
   Kalium, LDL und HbA1c soweit erfasst. Kein Fortschreiben fehlender
   Werte. CKD nur wie eingetragen mit Bezugstag. Keine freien Kommentare
   aus Einzelwerten in den Bericht. Den automatischen Hinweis
   „Nierenfunktion reduziert“ auf Wunsch von Stephan weglassen. Übrige
   Hinweise bei der Quelle kennzeichnen, keine neue Einordnung. Fehlende Angaben
   konkret benennen. Eine einzelne Messung erlaubt keine Differenz.
3. **Kontext.** Medikationsplan mit Datum des Wiener Erstellungstags,
   keine Aussage über tatsächliche Einnahmen. Bei der Prüfung den erneut
   gültigen Plan vergleichen, kein Alarm durch Tageswechsel allein.
   Aktivitätsblock mit SQL26, vorhandener Rundung, Dauer, letzter Aktivität,
   Einheiten und Aktivtagen. Keine Trainingsdetails. Trendpilot nur
   gespeicherte Warnungen und kritische Hinweise mit inklusiver
   Überschneidung, ursprünglichem Fenster und lesbarem Typ. Keine
   Neuberechnung. Das ist eine bewusste Einschränkung gegenüber v37.
4. **Stand.** Nur belegte Erstellungszeit in Wiener Zeit. Lesender Vergleich
   beim geschützten Öffnen und bei relevanten Änderungen. „Keine Änderung
   festgestellt“ nur mit Prüfzeit und vollständiger Übereinstimmung.
   Abweichung und unbekannter Stand wie unter S2. Alttext bewahren,
   fehlende Blöcke weder nachtragen noch als leere Quelle deuten.
   Kein automatischer Ersatz. Ein bestätigter Write mit fehlendem Rücklesen
   braucht eine eigene Meldung und einen reinen Leseweg.
5. **Export.** Empfehlung V3 allein. Die Datei enthält frische strukturierte
   Daten für den unabhängig gewählten Zeitraum. Eine optionale zusätzliche
   V4 wäre für Weiterverarbeitung der ausgewählten Originaltexte und
   Zeiträume sinnvoll. Sie vergrößert den sensiblen Dateiinhalt und
   benötigt eine eigene Auswahl, vollständigen Leser und Validator.
   Ohne ausdrückliche V4-Wahl kein Ereigniszugriff beim Export.

**Rückmeldung vom 28.12.2026.** Stephan gefällt die Leseprobe mit der
oben genannten Ausnahme. Laborwerte, Einheiten und eingetragene CKD-Stufe
bleiben sichtbar. Die Darstellung in v37 und der gespeicherte Wortlaut
von Altberichten bleiben unverändert. Anschließend G-INHALT für diese Fassung. Keine V4.

**28.12.2026 · S2 · Nativer Full Contract Review.** F46–48 entschieden
gemäß obiger Durchsicht und zweiter Leseprobe. R02/03 und W1/W2 gelten.
Aktivitätsprojektion und V3 erhalten, ausschließlich expliziter Ersatz.
Kein offener Inhaltsblocker. S3 freigegeben.

### S3

P0 bei fremden oder ungewollt veröffentlichten Angaben, Verlust
des Altberichts durch unvollständiges Lesen oder fälschlicher Aktualität.
P1 bei unklarer Zuordnung, falschem Datum oder Exportdrift.
Konkurrenz zwischen Änderung und Erzeugung sowie zwei gleichzeitige
Generatoren getrennt bewerten. Vollständigen, zusammengehörigen Stand
oder klaren Konflikt liefern. Keine nachträgliche Erfolgsmeldung für einen
anderen Bericht. Bestehendes Singleton allein belegt keine Serialisierung.

**28.12.2026 · S3 · Nativer Full Contract Review.** F49/50 und
R02/03 sind lokale Pflichtkorrekturen. P0 bei unkontrolliertem Lesen,
Zeit- oder Identitätsdrift und Mischstand. P1 bei missverständlichen
Zeitangaben und Reload. Maßnahmen und Orakel in [EV-B-04 Freeze](EEB-Evidence%20%28DONE%29.md#ev-b-04-freeze).
Keine neue Privilegierung. Kein offener Blocker für S4R.

### S4R und S4

**28.12.2026 · S4R · Nativer Full Contract Review.** D41–43, G-INHALT,
S1–S3, Übergaben, Gegenfälle, lokale Readiness und Rückweg konsistent.
Ausführbarer Freeze wie EV-B-04 Freeze. Großer Block mit DB-Konkurrenz,
isoliertem Handler, Browserintegration und eigenem Reviewbudget. Umsetzung
lokal bis zum gesonderten G-CR nach den Prüfungen. A3-Form bleibt offen.

Freigegebene Textfassung, Exportzweig, Vergleichsbasis, zulässige
Titelbehandlung, vollständige Seiten, alte und neue Clients, Überschneidungen
und tatsächliche Consumer samt Tests einfrieren. Bei notwendiger DB-Ergänzung
konkretes SQL-Paar mit [RB-004][sqlrb] und BS-006–008/010 vor Umsetzung
festlegen. Keine neuen Secretstores. Große Lieferung samt K1–K5, autorisiertem
Umfang, Postimages und sicheren Grenzen vor S4 kurz vorstellen.

- **S4.1 · DONE.** Aus D41–43 am bestehenden Edge-Handler Ereignisse
  unabhängig vom offenen Panel vollständig laden und validieren. Eigene
  begrenzte Abfrage mit stabilem Fortschritt, kein stilles REST-Limit.
  Text und kompatible versionierte Metadaten vor Persistenz bauen. Keine
  ungeprüften Hauptschlüssel. Activity-Validator und unveränderte
  Abschnitte mitprüfen. Standvergleiche an dieselben Quellregeln binden.
  `deno check backend/supabase/functions/midas-monthly-report/index.ts`
  und betroffene `*_test.ts` isoliert, HCR-010/053/054. Keine Änderung
  am aktiven Endpoint. Bei Fehler letzten konsistenten Handler behalten.
  Bei später beauftragtem Cutover zuerst Quelle, RLS und kompatiblen
  Reader, dann den vollständigen Generator und zuletzt die Anzeige der
  Berichtsübernahme aktivieren. Vor Freischaltung Alt-/Neu-Kombinationen
  prüfen. Beim Rückweg keine falsche Übernahmezusage im alten Client.
- **S4.2 · DONE.** Report- und Doctor-Module, API, Anzeige im
  Ereignisformular, nötige Styles und Worker. Aktuellen Stand beim
  geschützten Öffnen und nach relevanten Änderungen verlässlich prüfen.
  Explizite Erzeugung mit In-flight-Schutz, `report_type=range_report`.
  ID und `created_at` bei Ersatz erhalten, `generated_at` erneuern,
  Anker auf UTC-Mittag des Endtags. Positives Rücklesen getrennt prüfen.
  Bei verlorenem Ergebnis erst abgleichen, kein blinder neuer POST.
  Bekannter erfolgreicher Write mit Refreshfehler bleibt ein erfolgreicher
  Write. Altbericht bei Fehler vor dem Write unverändert. HCR-037/055.
- **S4.3 · DONE.** Vereinbarten Exportzweig im vorhandenen
  Exportfluss und erforderliche Verträge umsetzen. Eigenständige V3-
  Validierung erhalten, bei V4 klare Auswahl und getrennte Parser.
  HCR-056–058 und EV-INT-04. Bei Vertragsbruch abhängigen Stand nicht
  aktivieren. Vorigen kompatiblen Web-/Worker- und Handlerstand sichern.
  Kein Löschen oder Rückschreiben des Berichts als vermeintlicher Codefix.

### S5 · Bericht und Integration

[Evidence][ev] EV-B-04, EV-L-04, EV-CR-04, EV-R-04 und EV-INT-04/A3.
HCR-053–057 lokal PASS im nachgewiesenen Umfang. HCR-058 Android NOT_RUN.
Zielstand und Worker v38 lokal geprüft.
[HCR-010/037][hcr], [CORE-003/013–015][core], [BS-003–005/015][bs]
nach Auswirkung, HCR-009/015 nur mit tatsächlicher Produktionsfreigabe
in ihrer Originalvariante. [QA][qa] und G-CR beachten. Kein produktives
Überschreiben zum bloßen Testen. Bei später bestelltem Deploy [RB-003][rb]
und [Operatorstore][op] mit eigener Freigabe und Rückweg vorab binden.

**28.12.2026 · Owner-Pause aufgehoben.** S4 blockweise Delta- und
Consumerreviews und S5 nativer Full Review abgeschlossen. [Lokale Matrix
und Korrekturen](EEB-Evidence%20%28DONE%29.md#ev-l-04-fortsetzung) F51–58 erledigt,
kein offener P0/P1. R02 und R03 am [gemeinsamen Bedienweg](EEB-Evidence%20%28DONE%29.md#ev-int-04)
und an Altberichten nachgeprüft. [Tablet](EEB-Evidence%20%28DONE%29.md#ev-r-04)
in beiden Ausrichtungen simuliert. Persönliches Urteil ausständig.

**G-CR erteilt am 28.12.2026 durch Stephan im Chat.** Initialer externer
CodeRabbit-Review des [v38-Deltas](EEB-Evidence%20%28DONE%29.md#ev-cr-04) mit Kontext
der 26 Dateien. Ein technischer Basiscommit der 21 Vorstände und fünf
Intent-to-add nur in der isolierten Kopie. Originalindex schützen.
Bei Scopeabweichung vor dem Versand stoppen. Keine Rückholung möglich.
S4-Belege übernehmen, nur bei konkreter Invalidierung nachprüfen.

**28.12.2026 · [CodeRabbit I](EEB-Evidence%20%28DONE%29.md#ev-cr-04) abgeschlossen.**
26/26, ein Major F59 im Ersatzweg lokal korrigiert und gezielt geprüft.
Acht unbestätigte Hinweise disponiert. Keine Wiederholung der S4-Matrix.
[Desktop-A3](EEB-Evidence%20%28DONE%29.md#ev-w-04-02) am 28.12.2026 durch Stephan
inhaltlich abgenommen. Health Export V3 über HCR-056 und den gemeinsamen
Bedienweg belegt. HCR-058 Android auf ausdrückliche Eingrenzung NOT_RUN.
Die spätere Beurteilung der Darstellung bleibt getrennt.

Die sechs Definitionen stehen in der [HCR-Suite](../qa/health-capture-reports.md#arztbericht-und-integration).
[EV-INT-04](EEB-Evidence%20%28DONE%29.md#ev-int-04) verbindet W1–W3, A1–A3 und F59.

### S6 · Gesamtabschluss

28.12.2026 · README, betroffene Modulverträge, Backend, SQL, Recovery,
QA und Unreleased synchronisiert. Gemeinsame Evidence, Auftrag und
Roadmap kontrolliert archiviert. [EV-POST-04](EEB-Evidence%20%28DONE%29.md#ev-post-04)
enthält den integrierten Stand und die Betriebsgrenzen.

## Resume Card

**DONE · W3 und EEB abgeschlossen.** Lokaler Webstand v38 nach F59.
Stephan hat Commit und GitHub-Push nach S6 im Chat freigegeben.
Ziel ist der separate Branch eeb-v38. Kein G-LIVE. Vor einer späteren
[Aktivierung](../../sql/HOW_TO.md#arztbericht-im-lokalen-webstand-v38)
den konkreten Commit und den Iststand abgleichen.

[form]: ../../../codex-tools/apps/blueprint/EXECUTION_ROADMAP_TEMPLATE.md
[basis]: EEB-RW-01%20%28DONE%29.md#gemeinsame-auftragsbasis
[g]: EEB-RW-01%20%28DONE%29.md#autorität
[cap]: EEB-RW-01%20%28DONE%29.md#capability-receipt
[ev]: EEB-RW-01%20%28DONE%29.md#nachweise-und-abschluss
[qa]: ../qa/README.md#testfallschema
[hcr]: ../qa/health-capture-reports.md
[core]: ../qa/core-runtime.md

[rep]: <../modules/Reports Module Overview.md>
[doc]: <../modules/Doctor View Module Overview.md>
[act]: <../modules/Activity Module Overview.md>
[med]: <../modules/Medication Module Overview.md>
[tp]: <../modules/Trendpilot Module Overview.md>
[sb]: <../modules/Supabase Core Overview.md>
[be]: ../../backend/README.md
[edge]: ../../backend/supabase/functions/midas-monthly-report/
[ea]: ../../backend/supabase/functions/_shared/edge-auth.ts
[cfg]: ../../backend/supabase/config.toml
[sql19]: ../../sql/19_Report_Lifecycle.sql
[web]: ../../app/modules/doctor-stack/reports/index.js
[api]: ../../app/supabase/api/reports.js
[comments]: ../../app/supabase/api/system-comments.js
[bs]: ../qa/backend-supabase.md
[rb]: ../qa/runbooks/edge-function-deploy-smoke.md
[op]: <../reference/supabase/MIDAS Supabase Operator Key and Store Map.md>
[sqlrb]: ../qa/runbooks/supabase-sql-cutover.md
