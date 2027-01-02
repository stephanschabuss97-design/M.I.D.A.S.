# MIDAS

KASRKIN-Betriebsintegration ist seit 2026-10-12 auf Ownerauftrag entbunden.
Projektarbeit und Roadmaps erfolgen ohne KASRKIN-Permits oder Usage-Gates;
fachliche, Sicherheits-, Review- und produktive Ownergates gelten weiter.
Details: [Integrationsstatus](.kasrkin/integration.md).

Medical Incidents (and) Data Analysis Software

MIDAS ist keine generische Health-App und kein offenes Multi-User-Produkt. MIDAS
ist eine persoenliche, single-user PWA fuer meinen eigenen medizinischen Alltag:
Tageserfassung, Intake-Steuerung, Medikamentenflow, Incident-Pushes,
Arztansicht, Reports und eine eng gefuehrte Assistant-/Voice-Oberflaeche.

Wichtiger noch: MIDAS ist kein Hobby-Tracker, sondern mein persoenliches
Gesundheits-Betriebssystem. Es existiert, um alltagsrelevante medizinische
Verantwortung in ein belastbares, reibungsarmes System zu uebersetzen: weniger
vergessen, weniger Drift, weniger Kopfchaos, mehr Klarheit und bessere
Umsetzbarkeit im echten Leben.

Diese README ist absichtlich nicht wie eine klassische Open-Source-README
geschrieben. Sie ist die zentrale Einstiegskarte fuer:

- mich als Betreiber und einzigen Nutzer
- spaetere Coding-Agents / LLMs
- punktuelle technische Wartung

Die Detailquelle fuer einzelne Bereiche bleibt `docs/modules/*.md`. Die README
erklaert das Produkt, die Leitplanken und die Systemkarte.

## Wer bin ich?

Ich bin Stephan. Der Erbauer von MIDAS.
Ich wohne in Tirol in Axams
Ich bin am 15.04.1982 geboren
MIDAS wurde gebaut da ich im Jänner 2025 mit einer CKD diagnostiziert wurde.
Ich habe keine Erfahrung in Sachen Syntax, arbeite aber mit Roadmaps die wir
beide zusammen erstellen
MIDAS hab ich als Lebensapp gebaut, sprich es soll mich auch mit 70, 80 und wenn
möglich bis über 90 begleiten
Ich verwende in Gesprchen mit einer KI gerne "Bro" als Ansprache an dich, ich
erwarte mir dennoch eine fachliche gute Kommunikation
Zukuenftige Chats duerfen mich gerne beim Namen Stephan nennen. Eine
persoenlichere Ansprache ist willkommen, solange die fachliche Qualitaet hoch
bleibt.
Du darfst mich gerne duzen und ich erwarte mir von dir die Rolle eines
begleitenden Developer. Stell dir eine Mischung aus Support, Thinktank und
SeniorDev vor.
Am Projekt MIDAS wurde am 10.08.2025 gestartet.
Ich arbeite beruflich in einer Pharmafirma und bin dort fuer die Qualifizierung
von Geraeten sowie fuer Software-Validierung zustaendig. Das praegt auch meinen
Blick auf meine Projekte: Reproduzierbarkeit, Guardrails, klare Systemgrenzen
und belastbares Verhalten sind fuer mich keine Nebensache.

---

## Produktstatus auf einen Blick

- **Nutzerbild**: genau 1 Nutzer: ich
- **Produktkern**: persoenliches Gesundheits-Betriebssystem fuer meinen
  CKD-Alltag
- **Produktstatus**: produktiv im eigenen Alltag
- **Plattform**: Browser-first PWA mit minimalem nativen Android-Node
- **Frontend**: statisches HTML/CSS/JS ohne Build-Step
- **Backend**: Supabase Auth / DB / Realtime / Edge Functions
- **Voice**: Voice V1 produktiv, command-first
- **Push**: lokale und remote Incident-Pushes aktiv
- **Android Node**: Homescreen-Widget + minimale Launcher-/Sync-Huelle aktiv,
  nativer OAuth-/Deep-Link-Pfad integriert
- **Arztmodus**: Read-only Uebersicht + Reports aktiv
- **Modul-Doku**: `docs/modules/*.md` ist Source of Truth

---

## Warum MIDAS existiert

MIDAS ist aus einer realen gesundheitlichen Notwendigkeit entstanden.
Ausgangspunkt war meine CKD-Einordnung Anfang 2025 und die daraus folgende
Anforderung, meinen Alltag nicht nur rueckblickend zu dokumentieren, sondern
aktiv und verlaesslich zu steuern. Es ging damit nicht mehr nur um "gesund
leben" als vages Ideal, sondern um konkrete, wiederkehrende Alltagsfragen:

- Habe ich heute meine Medikation genommen?
- Bin ich bei Wasser, Salz und Protein noch im sinnvollen Bereich?
- Fehlt ein relevanter Wert oder ein wichtiger Tagesabschluss?
- Was soll bei einem Arzttermin nicht untergehen?
- Wie halte ich medizinisch sinnvolle Routinen stabil, ohne daraus einen zweiten
  Vollzeitjob zu machen?

Genau daraus ist MIDAS entstanden.

MIDAS ist fuer mich kein Tracker im klassischen Sinn. Es ist ein
Umsetzungswerkzeug. Das Ziel ist nicht Datensammlung um ihrer selbst willen,
sondern alltagstaugliche Adhaerenz, Uebersicht und Reibungsreduktion. MIDAS soll
mir nicht nur sagen, was war, sondern mir helfen, das Richtige im Alltag
konsistent umzusetzen.

Wichtig ist dabei auch mein reales Nutzungsverhalten: MIDAS ist nicht auf
lueckenloses Mikrologging bis in jede Kleinigkeit des Abends ausgelegt. Das gilt
vor allem fuer Intake-orientierte Tagessteuerung wie Wasser sowie Teile von Salz
und Protein. Der praktisch wichtigste Nutzen entsteht dort oft bis zum
Nachmittag oder nach dem Mittagessen, wenn eine belastbare Zwischenbilanz fuer
Wasser, Salz, Protein, Medikation und Tageslage steht. Abendliches Nachtracking
ist moeglich, aber nicht der Kern dieses Intake-Pfads. MIDAS soll hier
rechtzeitig Klarheit schaffen, nicht jeden spaeten Snack des Tages
kontrollieren.

In der Praxis bedeutet das meist:

- aktive Nutzung vor allem vom Morgen bis etwa `14:00-15:00`
- Fokus auf Fruehstueck, Mittagessen, grobe Intake-Zwischenbilanz und
  Medikationsstatus
- Nutzung als Tageskompass und Kalibrierung fuer den restlichen Tag, nicht als
  Vollzeit-Tracking
- nachmittags und abends deutlich weniger aktive Eingabe; dort tragen Routine,
  Erfahrung und Gefuehl mehr als konsequentes Nachloggen
- Sichtbarkeit und "at a glance"-Orientierung sind oft wertvoller als tiefe
  Interaktion oder formale Vollstaendigkeit
- Wasser ist dabei eher eine grobe Fuehrungsgroesse, waehrend Salz und Protein
  trotz Schaetzung fachlich oft relevanter bleiben

Diese Aussage darf nicht falsch verallgemeinert werden: Sie beschreibt primaer
den Intake-/Tageskalibrierungs-Charakter von MIDAS. Andere Kernpfade der App
werden weiterhin normal und konsequent genutzt, auch unabhaengig von der
Uhrzeit, z. B. Abend-BP, Koerperdaten, Termine, Reports oder andere relevante
Tagesabschluesse.

Diese Nutzungswahrheit soll kuenftige Produktentscheidungen aktiv begrenzen:
Features, die lueckenlose Abendbuchhaltung voraussetzen oder taeglich hohe
Eingabefriktion erzeugen, passen eher nicht zu MIDAS als System.

Die App ist deshalb bewusst eng geschnitten. Sie konzentriert sich auf genau die
Dinge, die in meinem realen Alltag relevant sind: Intake, Medikationsfluss,
Blutdruck, Incidents, Arztkontext, Reports und gefuehrte Interaktion ueber Text
und Voice. Nicht maximal viele Features, sondern moeglichst wenig Drift zwischen
medizinischer Absicht und taeglicher Umsetzung.

Nach meinem bisherigen Verlauf hat mich dieses System real unterstuetzt: durch
bessere Routine, klarere Tagessteuerung, weniger kognitive Last und bessere
Vorbereitung fuer Arztkontakte. Parallel dazu haben sich unter Therapie,
Lebensstilanpassung und konsequenterem Selbstmanagement Verlauf und
nephrologische Befunde stabilisiert bzw. verbessert. Besonders Intake und
Assistant haben mir geholfen, Adhaerenz, Ernaehrungsalltag und Tagesroutine
verlaesslicher umzusetzen.

Diese Produktrealitaet ist wichtig: MIDAS ist kein Showcase, kein Demo-Stack und
kein hypothetisches Startup-Produkt. Die App existiert, weil ich sie selbst
brauche.

---

## Die eigentliche Produktwahrheit

MIDAS ist Software aus Selbstverantwortung.

Ich habe MIDAS nicht gebaut, um Gesundheitsdaten zu sammeln, sondern um einen
komplexen, medizinisch relevanten Alltag in eine Form zu bringen, die tragfaehig
bleibt: klar, schnell, nachvollziehbar und mit moeglichst wenig Reibung. MIDAS
soll Denken nicht ersetzen, sondern entlasten. Es soll nicht medizinische
Entscheidungen simulieren, sondern helfen, gute Gewohnheiten, Arztkontext und
relevante Tagessignale sauber zusammenzuhalten.

MIDAS ist auch Ausdruck meiner grundsaetzlichen Arbeitsweise: komplexe Realitaet
nicht zu romantisieren, sondern in klare, tragfaehige Systeme zu uebersetzen.
Ich baue lieber ein belastbares Werkzeug fuer den echten Alltag als eine
beeindruckende, aber instabile Feature-Sammlung.

Wenn eine neue Idee beeindruckend wirkt, aber meinen echten Alltag nicht
einfacher, sicherer oder klarer macht, dann passt sie wahrscheinlich nicht zu
MIDAS.

---

## Was MIDAS heute ist

MIDAS ist heute ein eng geschnittenes persoenliches Gesundheits-Betriebssystem
mit diesen produktiven Schwerpunkten:

- Hub als zentraler Einstieg fuer Navigation, Dashboard, Panels und Voice
- Hub-Dashboard mit lokaler Hydration-Orientierung (`WASSER-SOLL`) als ruhigem
  Referenzwert
- Vitals-Tageserfassung für BP, Body und Lab sowie eine eigenständige
  Training-Produktfläche
- Intake fuer Wasser, Salz, Protein und taegliche Medikationsbestaetigung
- Medication-Verwaltung mit Low-Stock-Hinweisen
- Assistant in Textform mit lokalem Intent-Fast-Path und LLM-Fallback
- Voice V1 als command-first Oberflaeche auf demselben Intent-Kern
- Trendpilot fuer mittelfristige Trends und kontextuelle Warnhinweise
- Incident-Pushes nur fuer echte Ereignisse wie offene Medikation oder fehlende
  Abend-BP
- Arztmodus mit aktuellem Arzt-Bericht, sekundären Einzelwerten, Verlauf und Export
- Profilkontext fuer Limits, Hausarztkontakt und persoenliche Parameter
- minimale native Android-Huelle als Widget-/Launcher-Node fuer passive
  Homescreen-Sichtbarkeit inkl. nativer OAuth-Aktivierung fuer Widget und Shell

---

## Was MIDAS bewusst nicht ist

- kein Multi-User-System
- kein Patientenportal fuer andere Personen
- kein Arzt-Workflow-System
- kein allgemeiner Wellness- oder Lifestyle-Reminder
- keine offene KI fuer freie medizinische Beratung
- keine vollwertige native Mobile-App als Ersatz fuer MIDAS
- kein SaaS-Produkt mit Rollen, Mandanten oder Teamverwaltung

Mehrfach-Pushes, Eskalationsketten, Gamification und breite generische "Health
App"-Features sind bewusst nicht das Ziel.

Wichtig:

- Eine kleine native Android-Huelle als Widget-/Launcher-Node ist zulaessig.
- Sie ersetzt MIDAS nicht, verlagert keine Fachlogik und bleibt bewusst eine
  schmale Surface fuer Homescreen-Sichtbarkeit und Ruecksprung in die PWA.

---

## Produktprinzipien

Diese Prinzipien sind absichtlich hart formuliert. Sie sollen kuenftige Produkt-
und Codeentscheidungen begrenzen.

1. Single-user ist keine Zwischenstufe.
   MIDAS wird nicht auf Multi-User generalisiert, wenn es dafuer keinen
   existenziellen Grund gibt.

2. Alltagstauglichkeit ist wichtiger als Feature-Breite.
   MIDAS soll im echten Leben helfen, nicht in einer Produktdemo beeindrucken.
   Wenn eine neue Idee den taeglichen Kernfluss vernebelt, mehr Pflegeaufwand
   erzeugt oder die kognitive Last erhoeht, ist sie wahrscheinlich falsch.

3. Orientierung vor Vollstaendigkeit.
   MIDAS ist besonders im Intake-Bereich primaer ein Tageskompass und
   Kalibrierungswerkzeug, nicht ein System fuer lueckenlose Abendbuchhaltung.
   Fruehe Klarheit, geringe Friktion und sichtbare Zwischenstaende sind dort
   fuer den realen Nutzen oft wichtiger als vollstaendige Datensammlung. Diese
   Logik gilt nicht pauschal fuer alle App-Bereiche; Pflichtpfade wie relevante
   Abendwerte oder andere Kernereignisse bleiben normale, konsequente
   MIDAS-Nutzung.

4. Deterministische lokale Pfade zuerst.
   Besonders im Assistant-/Voice-Bereich sollen haeufige Alltagsaktionen lokal,
   schnell und guard-railed geloest werden. Das LLM ist Interpretations- und
   Fallback-Schicht, nicht primaerer Steuerpfad fuer wiederkehrende
   Kernaufgaben.

5. Push nur bei echten Incidents.
   MIDAS darf nicht in Reminder-Laerm kippen. Pushes sind Schutznetz, nicht
   Dauerberieselung.

6. Die Arztansicht öffnet zuerst den schreibgeschützten Bericht.
   Nur Stephan kann in den entsperrten Einzelwerten ausdrücklich eine
   bestehende Messung berichtigen oder einen einzelnen Eintrag löschen.
   Neue Messungen erfasst er weiterhin in Capture.

7. Modulgrenzen sind ernst gemeint.
   Hub orchestriert. Capture erfasst. Doctor liest und führt zur gezielten
   Korrektur über die zuständige Fachlogik. Push entscheidet nicht
   fachlich. Profile liefert Kontext. Diese Grenzen sollen erhalten bleiben.

---

## Aktuelle Produktoberflaeche

### 1. Hub

Der Hub ist der zentrale Einstieg in MIDAS. Er orchestriert:

- Carousel / Orbit Navigation
- obere Dashboard-Reveal-Flaeche
- Quickbar
- Panel-Oeffnung
- Assistant-Textfluss
- Voice-Gate und Voice-State
- Pending-Context-Resolver fuer Confirm-Flows

Der Hub ist bewusst keine Fachlogik-Zentrale. Er ist Orchestrator, nicht Source
of Truth fuer Gesundheitsdaten.

Im Carousel und in der Quickbar liegt `Training` unmittelbar nach `Vitals`.
Das obere Dashboard zeigt das gespeicherte Protein-Ziel als ruhige read-only
Projektion; ein Klick öffnet den Erklärdialog, ohne Formel, Schwellen,
Modifier oder Persistenz im Client neu zu berechnen.

### 2. Capture

Capture ist die taegliche Erfassungsflaeche fuer:

- Blutdruck Morgen / Abend
- Koerperwerte
- Laborwerte

Training besitzt eine eigene Produktoberflaeche und verwendet seit R14
produktive Activity-V2-Sessions als einzigen Schreibpfad. Neue Drafts verwenden
Katalog v2; Recovery und Replay bleiben an die gespeicherte Katalogversion und
dieselbe Request-ID gebunden. Activity V1 nimmt keine neuen Writes mehr an,
bleibt aber über die unveränderten R13-Reader lesbar und als Repository-
Productloadreserve erhalten.
Die Datenbasis speist Doctor View, Reports, Trendpilot und Teile des
Assistant-Kontexts.

### 3. Intake und Medication

Das Intake-Modul ist einer der praktisch wichtigsten Teile von MIDAS. Es
verbindet:

- Wasser
- Salz
- Protein
- taegliche Medikationsbestaetigung
- Low-Stock-Warnungen

Medication ist kein isoliertes CRUD-Modul, sondern in den Tagesflow eingebettet.
Genau dieser Zuschnitt ist fuer meinen realen Nutzen zentral.

### 4. Assistant und Voice

MIDAS hat keinen "AI-first" Charakter. Der Assistant ist absichtlich eng
gefuehrt:

- lokale Intents zuerst
- bestaetigte Allowed Actions
- Pending-Context-Guards fuer Confirms
- LLM-Fallback nur fuer freie Sprache

Voice V1 nutzt denselben fachlichen Kern wie Text. Ziel ist nicht freie
Unterhaltung, sondern schnelle, belastbare Alltagskommandos.

### Ereignisse

Seit dem lokalen Webstand v37 führt das goldene Pflaster im Karussell und in der
Quickbar zum geschützten [Ereignisverlauf](docs/modules/Medical%20Events%20Module%20Overview.md).
Beginn nachtragen, bei laufender Erkrankung das Ende frei lassen und später
ergänzen. Mehrere Einträge dürfen sich überschneiden. Die persönliche
Relevanz 4 oder 5 nimmt den Originaltext als Eigenangabe in einen neuen
Bericht auf, wenn sich die Zeiträume an mindestens einem Tag überschneiden.
Auch nach Änderung oder Löschung bleibt der gespeicherte Bericht bis
zum bestätigten Ersatz erhalten.

### 5. Doctor View und Reports

Die Arztansicht ist report-first aufgebaut:

- ein gespeicherter Arztbericht für einen expliziten Zeitraum
- ruhiger Leerzustand, solange noch kein Bericht erzeugt wurde
- Einzelwerte für Blutdruck, Notizen, Körper, Labor und Training ohne Datumswahl
- Im lokalen Webstand v36 bleiben nach einer Korrektur der geöffnete Tab
  und die Leseposition erhalten. Morgen und Abend sind getrennt wählbar.
  V2-Training öffnet die zugehörige Sitzung in der Trainingshistorie.
- Verlauf und JSON-Export mit jeweils eigener Zeitraumwahl
- Health Export V3 ohne Bericht oder medizinische Ereignisse

Der [Arztbericht](docs/modules/Reports%20Module%20Overview.md) trennt
Zeitraum, Erstellung und letzten Datenvergleich. Du siehst die
Datengrundlage, Laborwerte, eigene Ereignisse, Blutdruck, Medikationsplan,
Körperwerte, Aktivität und Trendpilot. Fehlt bei einem Altbericht ein
verlässlicher Zeit- oder Vergleichswert, bleibt das erkennbar. Änderungen
werden erst mit „Neuer Bericht“ und deiner Bestätigung übernommen. Bis
zum erfolgreichen Ersatz bleibt der bisherige Bericht erhalten.
Es gibt keine automatische Neuerstellung und keine Berichtshistorie.

[Webstand v38 und Aktivierungsreihenfolge](sql/HOW_TO.md#arztbericht-im-lokalen-webstand-v38)
sind lokal vorbereitet. Die produktive Umstellung steht aus.

### 6. Trendpilot und Incidents

MIDAS unterscheidet bewusst zwischen:

- Trendpilot: mittel- bis langfristige Muster und Warnhinweise
- Incidents / Push: akute Alltagsversaeumnisse, die nicht untergehen sollen

Trendpilot ist keine Diagnostik. Incidents sind keine Reminder-Kette.

---

## Architektur in Kurzform

MIDAS ist ein browser-first System ohne Build-Step. Die Architektur laesst sich
in wenigen Schichten lesen:

1. `index.html` + `app/styles/*`
   UI-Flaechen, Panels, Hub-Slots, Overlay-Struktur

2. `app/modules/*`
   Produktmodule und fachnahe UI-Logik

3. `app/core/*`
   Boot, Konfiguration, PWA, Diagnostics, Shared Helpers

4. `app/supabase/*`
   Auth, API, Realtime, Core-Client

5. `sql/*`
   Datenmodell, Tabellen, Views, RPCs, Policies

6. `service-worker.js` + `.github/workflows/*`
   PWA-Flaeche, Caching, Push, Scheduler-Anbindung

Wichtige Architekturentscheidung: MIDAS ist nicht als SPA mit Build-Pipeline
aufgesetzt. Es ist eine direkte, modulare Browser-Anwendung mit enger Kopplung
an ihren realen Nutzkontext.

---

## Daten- und Betriebsmodell

MIDAS arbeitet je nach Bereich mit unterschiedlichen Datenquellen. Auf hoher
Ebene gilt:

- `health_events` ist der zentrale Event-Speicher fuer BP, Body, Lab, Activity
  und report-nahe Eintraege
- `user_profile` liefert persoenlichen Kontext, Limits und Hausarztkontakt
- `trendpilot_events` und `trendpilot_state` tragen Trendpilot
- `push_subscriptions` verwaltet Web-Push-Abos
- bestimmte Incident- und UI-States leben nur im Speicher, bewusst ohne
  Persistenz

Supabase ist heute fuer die meisten produktiven Datenpfade der zentrale
Backend-Layer. Browserseitige Laufzeit- und Fallback-States existieren
weiterhin, aber MIDAS ist nicht mehr treffend als "nur lokaler
Gesundheits-Logger" beschrieben.

---

## Modulkarte

### Primaere Produktmodule

| Modul | Zweck | Hauptdatei | Overview |
| ------ | ------ | ------ | ------ |
| Hub | zentraler Einstieg, Navigation, Dashboard, Voice-Gate | `app/modules/hub/index.js` | [`docs/modules/Hub Module Overview.md`][ref-1] |
| Capture / Vitals | Tageserfassung für BP, Body und Lab | `app/modules/vitals-stack/vitals/index.js` | [`docs/modules/Capture Module Overview.md`][ref-2] |
| Activity / Training | eigenständige Trainingsoberfläche mit produktivem Activity-V2-Session-Capture | `app/modules/vitals-stack/activity/v2/activity-product-controller.js` | [`docs/modules/Activity Module Overview.md`][ref-3] |
| Intake | Wasser, Salz, Protein, Tages-Medikationsflow | `app/modules/intake-stack/intake/index.js` | [`docs/modules/Intake Module Overview.md`][ref-4] |
| Medication | Medikamentenverwaltung, Tagesstatus, Low-Stock | `app/modules/intake-stack/medication/index.js` | [`docs/modules/Medication Module Overview.md`][ref-5] |
| Assistant | Text-Assistant, lokale Actions, LLM-Fallback | `app/modules/assistant-stack/assistant/index.js` | [`docs/modules/Assistant Module Overview.md`][ref-6] |
| Intent Engine | Intent-Surface fuer Text und Voice | `app/modules/assistant-stack/intent/index.js` | [`docs/modules/Intent Engine Module Overview.md`][ref-7] |
| Profile | Limits, Hausarztkontakt, Personenparameter | `app/modules/profile/index.js` | [`docs/modules/Profile Module Overview.md`][ref-8] |
| Push / Incidents | Incident-Logik und Push-Transport | `app/modules/incidents/index.js` | [`docs/modules/Push Module Overview.md`][ref-9] |
| Ereignisse | Erkrankungen und Verletzungen nachtragen und abschließen | `app/modules/medical-events/index.js` | [Bedienung und Datenvertrag](docs/modules/Medical%20Events%20Module%20Overview.md) |
| Doctor View | Geschützter Arztbericht und gezielte Korrektur der Einzelwerte | `app/modules/doctor-stack/doctor/index.js` | [`docs/modules/Doctor View Module Overview.md`][ref-10] |
| Reports | Arztbericht für den gewählten Zeitraum | `app/modules/doctor-stack/reports/index.js` | [`docs/modules/Reports Module Overview.md`][ref-11] |
| Trendpilot | Wochenfenster, Trends, Warnhinweise | `app/modules/vitals-stack/trendpilot/index.js` | [`docs/modules/Trendpilot Module Overview.md`][ref-12] |

### Unterstuetzende Module und Infrastruktur

| Bereich | Zweck | Overview |
| ------ | ------ | ------ |
| Hydration Target | lokaler Dashboard-Referenzwert fuer `WASSER-SOLL` | [`docs/modules/Hydration Target Module Overview.md`][ref-13] |
| Auth | Login, Session, Doctor-Unlock | [`docs/modules/Auth Module Overview.md`][ref-14] |
| Supabase Core | einheitlicher API-/Auth-/Realtime-Einstieg | [`docs/modules/Supabase Core Overview.md`][ref-15] |
| Charts | Visualisierung fuer Arztansicht und Trends | [`docs/modules/Charts Module Overview.md`][ref-16] |
| Diagnostics | Logs, Perf, Diagnoseflaechen | [`docs/modules/Diagnostics Module Overview.md`][ref-17] |
| VAD | Sprachsegment-Ende fuer Voice V1 | [`docs/modules/VAD Module Overview.md`][ref-18] |
| Appointments | Terminverwaltung und Tageskontext | [`docs/modules/Appointments Module Overview.md`][ref-19] |
| Breath Timer | Messvorbereitung vor BP | [`docs/modules/Breath Timer Module Overview.md`][ref-20] |
| State Layer | globale Zustandsmuster / Basiskontext | [`docs/modules/State Layer Overview.md`][ref-21] |
| Bootflow | Start- und Initialisierungssequenz | [`docs/modules/bootflow overview.md`][ref-22] |
| Android Widget | nativer Android-Node fuer Homescreen-Snapshot, Sync und minimalen Launcher | [`docs/modules/Android Widget Module Overview.md`][ref-23] |

### Entwicklungs- und Governance-Tools

<!-- markdownlint-disable MD013 -->
| Bereich | Zweck | Overview |
| ------- | ----- | -------- |
| NEXUS / MCP-Integration (FROZEN) | Synthetischer Versuch, keine Produktabhängigkeit | [Prüfprotokoll](docs/reference/development/MIDAS%20MCP%20und%20DOT.md) · lokal `.nexus/README.md` |
| KASRKIN | Betriebsfreeze seit 2026-10-12; MIDAS ist entbunden und arbeitet ohne KASRKIN | [KASRKIN Source][ref-24] · [Integration][ref-25] |
<!-- markdownlint-enable MD013 -->

---

ARGUS und Benchmark sind auf Ownerentscheid stillgelegt. Die abgeschlossene
Toolingmigration und ihre Originalnachweise liegen im
[historischen Archiv](docs/archive/repo-cleanup/README.md).

## Dokumentationshierarchie

Wenn README und Modul-Overview sich widersprechen, gilt in der Regel:

1. `docs/modules/*.md`
2. Laufender Code
3. README
4. `docs/archive/*.md`

`docs/archive` enthaelt wertvolle Historie, aber nicht automatisch den aktuellen
Produktvertrag.

Wichtige Einstiegspunkte:

- [`docs/modules/Hub Module Overview.md`][ref-26]
- [`docs/modules/Capture Module Overview.md`][ref-27]
- [`docs/modules/Intake Module Overview.md`][ref-28]
- [`docs/modules/Medication Module Overview.md`][ref-29]
- [`docs/modules/Assistant Module Overview.md`][ref-30]
- [`docs/modules/Doctor View Module Overview.md`][ref-31]
- [`docs/modules/Reports Module Overview.md`][ref-32]
- [`docs/modules/Trendpilot Module Overview.md`][ref-33]
- [`docs/modules/Push Module Overview.md`][ref-34]
- [`docs/modules/Profile Module Overview.md`][ref-35]
- [`docs/modules/Hydration Target Module Overview.md`][ref-36]
- [`docs/modules/Android Widget Module Overview.md`][ref-37]
- [KASRKIN Source](../codex-tools/apps/kasrkin/README.md)
- [KASRKIN Integration][ref-38]
- [`docs/qa/README.md`](docs/qa/README.md)
- [`docs/qa/release-readiness.md`](docs/qa/release-readiness.md)
- [`docs/QA_CHECKS.md`](docs/QA_CHECKS.md) als Kompatibilitätsindex für
  ältere Links

---

## Repo-Karte

- **`index.html`**: zentrale HTML-Struktur mit Panels, Overlays und Hub-Slot

- **`app/modules/`**: Produktmodule

- **`app/core/`**: Boot, Shared Helpers, PWA, Diagnostics Hooks

- **`app/styles/`**: CSS fuer Hub, Doctor, Auth, Layout

- **`app/supabase/`**: Auth, APIs, Realtime, Core

- **`assets/js/`**: Legacy-nahe UI- und Boot-Helfer

- **`docs/modules/`**: aktuelle Modul-Overviews

- **`docs/reference/`**: weiterhin benötigte Modulverträge und
  Betriebsreferenzen

- **`docs/archive/`**: historische Roadmaps und Altplanung

- **`android/`**: native Android-Huelle fuer Widget, Sync-Worker, nativen
  OAuth-/Deep-Link-Pfad und minimalen Launcher

- **`sql/`**: Datenmodell, RLS, RPCs, Views

- **`.github/workflows/`**: Scheduler fuer Trends, Reports, Push

- **`service-worker.js`**: PWA Service Worker, Caching, Push, Notification Click

---

## Lauf und Betrieb

### Ohne Build-Step

MIDAS hat keinen klassischen Build-Prozess. Das Repo kann direkt als statische
Web-App betrieben werden.

Wichtige Ausnahme:
Der Android-Node unter `android/` ist ein eigenes natives Teilprojekt mit
Gradle-/SDK-/JDK-Anforderungen. MIDAS selbst bleibt browser-first ohne
Web-Build-Step; der Android-Pfad ist nur der schmale Homescreen-/OAuth-Node.

### Lokaler Start

Fuer den vollen Produktumfang sollte MIDAS ueber `localhost` oder HTTPS
ausgeliefert werden, nicht nur als `file://` -Datei. Hintergrund:

- Service Worker braucht einen sicheren Kontext
- Push und PWA-Funktionen brauchen einen sicheren Kontext
- Auth- und Netzwerkpfade sind unter `localhost` realistischer testbar

Ein einfacher lokaler Start reicht:

```powershell
python -m http.server 8765
```

Danach:

```text
http://127.0.0.1:8765
```

### Backend-Annahmen

- Supabase ist das produktive Backend fuer Auth, Daten, Realtime und mehrere
  Edge-Funktionen.
- SQL-Migrationen liegen in `sql/`.
- Produktiver Edge-Function-Source liegt im Repo unter `backend/supabase/...`;
  alte externe Backend-Kopien sind nur noch Backup-/Archivmaterial.

### Android Node Kurzvertrag

- Browser-/PWA-Google-Login bleibt unveraendert und ist weiterhin der normale
  Web-Login-Pfad.
- Der Android-Node verwendet fuer Google-Login einen separaten nativen Entry:
  - sicherer Browser / `Custom Tabs`
  - Deep-Link-Callback in die App
  - native Session als Android-Source-of-Truth
- Die Android-`WebView` ist MIDAS-Surface, nicht Login-Surface.
- Das Widget bleibt read-only und haengt fachlich an derselben
  MIDAS-/Supabase-Realitaet, nicht an eigener Business-Logik.

---

## Aktuelle Funktionsbereiche im Detail

### Hub und taeglicher Kernfluss

Der tägliche Einstieg läuft über den Hub. Von dort aus werden eigenständige
Panels für Vitals, Training, Intake, Doctor View, Profile und weitere Bereiche
geöffnet. Das obere Dashboard zeigt neben den Tageswerten das gespeicherte
Protein-Ziel mit read-only Erklaerdialog; zusammen mit dem Voice-Slot macht es
den Hub zur eigentlichen Betriebsoberflaeche.

### Intake als realer Hebel

Wenn es nur einen Bereich gaebe, der den Charakter von MIDAS am besten erklaert,
dann waere es Intake. Wasser, Salz, Protein und Medikationsstatus sind nicht als
"Lifestyle-Tracking" praesentiert, sondern als taegliche Steuerflaeche fuer
einen gesundheitlich relevanten Alltag.

### Assistant und Voice

MIDAS nutzt KI nicht als Selbstausdruck, sondern als kontrollierte
Interaktionsschicht. Deterministische lokale Kommandos, Confirm-Vertraege und
enge Allowed Actions sind hier wichtiger als freie Konversation.

### Doctor View und Reports

Die Arztansicht ist die konsolidierte Gegenperspektive zum Alltag. Ihr
Primärinhalt ist der gespeicherte Arztbericht. Einzelwerte, Verlauf und
JSON-Export bleiben bewusst sekundär. Der Bericht verdichtet einen explizit
gewählten Zeitraum, ohne Diagnosen oder Therapieentscheidungen zu behaupten.

### Pushes und Trendpilot

MIDAS unterscheidet sauber zwischen:

- echten Incidents im Alltag
- mittel- bis langfristigen Trends

Das ist produktseitig wichtig. Ein offener Abend-BP ist etwas anderes als ein
mehrwoechiger BP-Trend. Beide brauchen unterschiedliche Oberflaechen,
unterschiedliche Sprache und unterschiedliche technische Pfade.

---

## Hinweise fuer LLMs und Coding Agents

Dieser Abschnitt ist bewusst direkt formuliert.

### Nicht verhandelbarer Vertrag

- MIDAS bleibt single-user und wird nicht stillschweigend auf Multi-User
  verallgemeinert.
- MIDAS ersetzt weder Arzt noch Labor und darf keine freie medizinische Diagnose
  simulieren.
- Medizinisch sichtbare Logik und Verträge sind R3. Fachliche
  Ziel-/Risikoprüfung
  berücksichtigt den betroffenen medizinischen Kontext, Einheiten/Zeiträume,
  Fehler, Dedupe/Recovery und tatsächliche Seiteneffekte; Arzt-/Modulautorität
  bleibt verbindlich. Der gemeinsame Prüfablauf steht ausschließlich in
  BLUEPRINT.
- Schreibende Aktionen brauchen einen klaren, expliziten Nutzerkontext; keine
  versteckten Writes oder Hintergrund-Automation ohne erkennbare Absicht.
- Assistant, Voice und Intent-Pfade duerfen wiederkehrende Kernaufgaben nur
  deterministisch, guard-railed und innerhalb der erlaubten Grenzen ausfuehren.

### Produktverstaendnis

- Behandle MIDAS nicht als generische Health-App.
- Behandle MIDAS nicht als SaaS-Vorstufe.
- Behandle MIDAS nicht als Multi-User-Produkt mit spaeterer Skalierung.
- Gehe immer vom single-user Betrieb aus.
- Priorisiere Alltagstauglichkeit vor architektonischer "Allgemeingueltigkeit".

### Produktrealitaet

- MIDAS ist aus einem realen medizinischen Alltag entstanden, nicht aus einer
  Marktanalyse.
- Bevorzuge Klarheit, Robustheit und geringe Reibung gegenueber technischer
  Eleganz ohne Alltagsnutzen.
- Gute Optimierungen verbessern Wiederholbarkeit, Uebersicht oder
  Verlaesslichkeit.
- Schlechte Features erzeugen mehr Pflegeaufwand, mehr Entscheidungsballast oder
  mehr Reminder-Laerm.
- Denke in alltagstauglicher Gesundheitssteuerung, nicht in Feature-Expansion.

### Operativer Arbeitsmodus

- Coding-Agents verwenden [`AGENTS.md`](AGENTS.md) als kompakten automatisch
  geladenen Arbeitsvertrag; die dort verlinkten Sources of Truth bleiben
  maßgeblich.
- Lies zuerst README, dann die betroffenen Dateien in `docs/modules/`, dann erst
  den Code.
- Gemeinsame Werkzeugfakten direkt in
  [ATLAS](../codex-tools/apps/atlas/README.md) gezielt lesen; lokale Anforderungen
  und Commands in [Backend](backend/README.md), [Android](android/README.md),
  [QA](docs/qa/README.md) und der [Operatorzuordnung][operator-entry].
  Neue Roadmaps nutzen BLUEPRINT direkt und führen
  vor READY den Capability-Preflight aus; medizinische und produktive Gates
  bleiben lokal.
- Gemeinsame QA-Kriterien direkt in
  [NOMOS-QA](../codex-tools/apps/nomos/QA_STANDARDS.md), Revision
  `NOMOS-QA / 2026-10-15 / E01`, für neue QA-/Runbookarbeit und neue
  einschlägige Aufträge lesen. Das ausdrückliche lokale Pflichtschema je Test
  bleibt in [MIDAS QA](docs/qa/README.md#testfallschema); laufende und
  eingefrorene Roadmaps behalten ihre übernommene Basis.
- Nutze für neue Roadmaps direkt
  [BLUEPRINT](../codex-tools/apps/blueprint/README.md)
  und die durch AGENTS verbindlich referenzierten Grenzen dieses README und der
  betroffenen Module; aktive Roadmaps bleiben während der Arbeit
  direkt unter `docs/`. Die früheren lokalen Prozessdateien sind
  (LEGACY)-Nachweise.
- Pruefe vor jeder Aenderung, welche Modulgrenzen, Guardrails und Datenfluesse
  beruehrt werden.
- Wenn eine Aenderung fachlich relevant ist, pruefe nicht nur die UI, sondern
  auch Seiteneffekte in SQL, Edge Functions, Push, Reports oder Service Worker,
  falls betroffen.
- Behandle produktive Alltagsfluesse als wichtiger als formale Schoenheit oder
  abstrakte Generalisierung.
- Verwende in kuenftigen Chats gerne den Namen Stephan, wenn eine
  persoenlichere Ansprache hilfreich ist und die fachliche Klarheit erhalten
  bleibt.

### Lokale Copy- und Werkzeuggrenzen

- Standardshell ist PowerShell. Vor Code-, Doku-, Deploy- und Archivarbeit
  `git status --short` prüfen; fremde Dirtyarbeit bewahren. Kein
  `git reset --hard` oder `git checkout --` ohne konkrete Ownerfreigabe.
- Gezielt patchen; lokale Source-/Dokumentchecks stehen in
  [QA](docs/qa/README.md#lokale-source--und-dokumentchecks).
  Vor Backendänderungen Backend-README, betroffene Function und Modul-/Roadmap-
  Vertrag lesen. Vor Runtime-Smokes die Ziel- oder Workflowdatei gegenlesen.
- Produktives SQL, Deploys, sämtliche produktiven GitHub-Workflow-Runs,
  APK-Build/Install mit Gerätewirkung und Live-Smokes mit Schreibwirkung
  bleiben ausdrücklich owner-gated. Eine Betriebsanweisung erteilt keine
  Ausführungsautorität; Paid Credits brauchen konkrete Ownerfreigabe.
- Sichtbare österreichische deutsche Copy verwendet echte Umlaute, etwa
  `Flüssigkeit`, `Zurücksetzen`, `Öffnen`, `Ändern`. Ersatzschreibungen wie
  `Fluessigkeit` nur bei technischer Unvermeidbarkeit; fragliche Copy im Review
  markieren. Identifier, Dateinamen, SQL-Namen, Log-Keys und technische Marker
  bleiben bevorzugt ASCII. Bestehende ASCII-Doku oder technische Verträge
  dürfen ihre Umschreibung behalten.
- MIDAS hat kein Root-`package.json` und keinen Web-Build-Step.
  Die separate npm-Majorprüfung in ASC-EX-03 vom 2026-10-17 ist für die
  vorhandenen lokalen Werkzeugpfade abgeschlossen: npm12/Node26 mit
  Prefix-/CLI-Auflösung, Offline-exec und MIDAS-Katalog-/JavaScriptprüfung.
  Damit ist die bisherige npm-11-Begrenzung für diese Pfade aufgehoben.
  Gemeinsamer Zielstand und Pflegeweg stehen in
  [ATLAS Node/npm](../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#nodejs-und-npm).
  Künftige Dependencyinstallationen und Registry-/Auth-/Publishflows brauchen
  weiterhin ihre konkrete Kompatibilitäts- und Autoritätsprüfung.
  Bei PowerShell-Blockade von `npm.ps1` `npm.cmd` oder `cmd /c npm ...` bzw.
  `cmd /c npx ...` verwenden; keine Policyänderung daraus ableiten.
- Pythonhilfen nur nach Bedarf; einfache Dateioperationen bevorzugen
  PowerShell/Repo-Tools. Gemeinsame Versions-/Pfadfakten gehören ATLAS.
  VS Code nach separat autorisierter PATHänderung vollständig neu starten.
  Bei neuem Terminal/neuer Maschine nötigen GitHubzugriff gezielt prüfen;
  Login und PATH-Recovery brauchen eigene passende Autorität.

### Dokumentationsverhalten

MIDAS-Ablage: aktive Roadmap und gegebenenfalls Evidence unter `docs/`, nach
bewiesenem S6 beide als `(DONE)` unter `docs/archive/`. `(LEGACY)` ist nur
Historie.
Der `docs/`-Root enthält `QA_CHECKS.md` und gegebenenfalls den nächsten aktiven
Arbeitsblock. Das frühere Environment-Overlay ist ausschließlich datierte
Historie im [bytegleichen Originalarchiv][environment-original]; aktuelle
Fach-/Betriebs-/QAquellen sind direkt durch AGENTS gebunden.
Die abgeschlossenen R14 Repair Findings liegen im
[Archiv](<docs/archive/MIDAS Activity V2 R14 Repair Findings (DONE).md>).
Weiterhin benötigte Modul- und Betriebsunterlagen liegen thematisch unter
`docs/reference/`; ein abgeschlossener Teilumfang macht offene Restarbeit
nicht automatisch DONE.
Betroffene Modulübersichten, QA und HOW-TO mit bewiesenen Ergebnissen pflegen;
`docs/QA_CHECKS.md` bleibt Kompatibilitätsindex, QA-Historie/Archive bleiben
Evidence.
Changelogrelevanz entscheiden: bemerkenswerte Änderungen unter `Unreleased` in
`CHANGELOG.md`, andernfalls kurze Begründung im Auftrag. Das erteilt kein
Release/Tag. Gemeinsame Closure/Linkchecks nach BLUEPRINT, keine lokale
Ablaufkopie.

- Lies zuerst die betroffenen Dateien in `docs/modules/`.
- Nutze `docs/archive/` nur als historische Referenz.
- Wenn du ein Modul aenderst, aktualisiere nach Moeglichkeit auch das passende
  Modul-Overview.
- Lies README als Produktkarte, nicht als vollstaendige Modulspezifikation.
- Beachte, dass produktiver Edge-Function-Source jetzt im Repo unter
  `backend/supabase/...` liegt; historische Archivdokus koennen noch alte
  externe Pfade enthalten.

### Besonders sensible Bereiche

- Medication und Intake, weil hier reale Adhaerenz, Tagesstatus und
  Low-Stock-Kontext zusammenlaufen.
- Push und Incidents, weil hier zu viel Laerm schnell den Produktkern
  beschaedigt.
- Assistant und Voice, weil Allowed Actions, Confirm-Flows und lokale Intents
  nicht aufgeweicht werden duerfen.
- Doctor View und Reports, weil der Bericht schreibgeschützt bleibt und
  jede Korrektur an die ausgewählte Quelle und deren Zeitbezug gebunden ist.
- Profile und persoenliche Limits, weil davon Bewertung, Hinweise und Guardrails
  in anderen Modulen abhaengen.

### Produkt-Grenzen

- Kein Push-Spam.
- Keine freien medizinischen Ratschlaege als Feature.
- Keine breite Voice-/Assistant-Oeffnung ohne klaren Alltagsnutzen.
- Keine Verwischung von Hub, Capture, Doctor, Push und Profile-Rollen.
- Keine vorschnelle Verallgemeinerung auf fremde Nutzer oder neue Zielgruppen.

### Bevorzugte Denkrichtung

- Frage zuerst: Hilft diese Aenderung dem taeglichen realen Betrieb?
- Frage zweitens: Passt sie zu den bestehenden Guardrails?
- Frage drittens: Erhoeht sie Klarheit statt Drift?

### Typische Fehlannahmen, die falsch waeren

- Mehr Reminder oder mehr Pushes sind nicht automatisch besser.
- Freiere KI ist nicht automatisch nuetzlicher als eng gefuehrte Intents und
  Allowed Actions.
- Mehr Generalisierung ist nicht automatisch bessere Architektur.
- Ein Trend ist nicht dasselbe wie ein Incident.
- Eine beeindruckende Oberflaeche ist kein Gewinn, wenn sie den taeglichen
  Kernfluss verlangsamt oder unklarer macht.

Wenn die Antwort auf diese Fragen unscharf ist, ist die Aenderung wahrscheinlich
kein guter MIDAS-Change.

---

## Hinweise fuer kuenftige README-Pflege

Die README soll nicht zu einem zweiten Changelog werden. Sie soll stabil
erklaeren:

- warum MIDAS existiert
- was MIDAS heute ist
- was MIDAS bewusst nicht ist
- welche Module produktiv wichtig sind
- wo die Detaildoku liegt

Nicht in die README gehoeren:

- kleinteilige Release-Historien
- alte Versionslisten
- riesige Repo-Trees ohne Produktwert
- Standard-Open-Source-Floskeln, die fuer dieses Repo nicht gelten

Fuer Release-Historie und technische Detailentwicklung existieren bereits:

- [`CHANGELOG.md`](CHANGELOG.md)
- [`docs/qa/README.md`](docs/qa/README.md)
- [Legacy-Changelog][ref-39]
- `docs/archive/qa/*`

---

## Eigentum und Beitrag

MIDAS ist ein persoenliches System. Es ist nicht auf Community-Contributions
oder einen offenen Produktprozess ausgerichtet. Relevante technische Mitakteure
neben mir selbst sind vor allem spaetere Coding-Agents und LLMs, die innerhalb
des bestehenden Produktkontexts arbeiten sollen.

---

## Kurzfazit

MIDAS ist ein persoenliches, produktiv genutztes Gesundheits-Betriebssystem fuer
meinen eigenen CKD-Alltag. Die App ist schmaler und bewusster geschnitten als
eine generische Health-App: enger, nuetzlicher, alltagsnaeher und mit klaren
Nicht-Zielen. Wer an MIDAS arbeitet, sollte zuerst diese Produktwahrheit
verstehen und erst danach den Code aendern. MIDAS wird nicht besser, wenn es
allgemeiner wird, sondern wenn es fuer seinen realen Alltag noch klarer und
verlaesslicher funktioniert.

[ref-1]: docs/modules/Hub%20Module%20Overview.md
[ref-2]: docs/modules/Capture%20Module%20Overview.md
[ref-3]: docs/modules/Activity%20Module%20Overview.md
[ref-4]: docs/modules/Intake%20Module%20Overview.md
[ref-5]: docs/modules/Medication%20Module%20Overview.md
[ref-6]: docs/modules/Assistant%20Module%20Overview.md
[ref-7]: docs/modules/Intent%20Engine%20Module%20Overview.md
[ref-8]: docs/modules/Profile%20Module%20Overview.md
[ref-9]: docs/modules/Push%20Module%20Overview.md
[ref-10]: docs/modules/Doctor%20View%20Module%20Overview.md
[ref-11]: docs/modules/Reports%20Module%20Overview.md
[ref-12]: docs/modules/Trendpilot%20Module%20Overview.md
[ref-13]: docs/modules/Hydration%20Target%20Module%20Overview.md
[ref-14]: docs/modules/Auth%20Module%20Overview.md
[ref-15]: docs/modules/Supabase%20Core%20Overview.md
[ref-16]: docs/modules/Charts%20Module%20Overview.md
[ref-17]: docs/modules/Diagnostics%20Module%20Overview.md
[ref-18]: docs/modules/VAD%20Module%20Overview.md
[ref-19]: docs/modules/Appointments%20Module%20Overview.md
[ref-20]: docs/modules/Breath%20Timer%20Module%20Overview.md
[ref-21]: docs/modules/State%20Layer%20Overview.md
[ref-22]: docs/modules/bootflow%20overview.md
[ref-23]: docs/modules/Android%20Widget%20Module%20Overview.md
[ref-24]: ../codex-tools/apps/kasrkin/README.md
[ref-25]: ../codex-tools/apps/kasrkin/KASRKIN%20Integration.md
[ref-26]: docs/modules/Hub%20Module%20Overview.md
[ref-27]: docs/modules/Capture%20Module%20Overview.md
[ref-28]: docs/modules/Intake%20Module%20Overview.md
[ref-29]: docs/modules/Medication%20Module%20Overview.md
[ref-30]: docs/modules/Assistant%20Module%20Overview.md
[ref-31]: docs/modules/Doctor%20View%20Module%20Overview.md
[ref-32]: docs/modules/Reports%20Module%20Overview.md
[ref-33]: docs/modules/Trendpilot%20Module%20Overview.md
[ref-34]: docs/modules/Push%20Module%20Overview.md
[ref-35]: docs/modules/Profile%20Module%20Overview.md
[ref-36]: docs/modules/Hydration%20Target%20Module%20Overview.md
[ref-37]: docs/modules/Android%20Widget%20Module%20Overview.md
[ref-38]: ../codex-tools/apps/kasrkin/KASRKIN%20Integration.md
[ref-39]: docs/archive/history/MIDAS%20Legacy%20Changelog%20v0.1-v1.8%20and%20Unreleased.md

[operator-entry]: docs/reference/supabase/MIDAS%20Supabase%20Operator%20Key%20and%20Store%20Map.md
[environment-original]: docs/archive/MIDAS%20DEV_ENVIRONMENT%20%28LEGACY%29.md
