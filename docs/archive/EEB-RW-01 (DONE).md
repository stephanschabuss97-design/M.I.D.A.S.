# MIDAS · Einzelwerte, Ereignisse und Arztbericht

**EEB-RW-01 · ROLLING_WAVE · DONE · 28.12.2026**
Produkt und Abnahme bei Stephan. Dokumentation und Integration beim
ausführenden MIDAS-Hauptagenten. **W1 lokal abgeschlossen. W2 lokal abgeschlossen. W3 abgeschlossen.**

## Startkarte

Stephan will seltene Korrekturen dort erledigen, wo er die Werte schon
heute nachschlägt. Die Arztansicht öffnet weiter zuerst den Bericht.
Unter „Einzelwerte“ kann er bis zur ältesten gespeicherten Messung scrollen,
einen Morgenwert berichtigen und an derselben Stelle weiterlesen. Für eine
Erkrankung gibt es einen eigenen geschützten Einstieg mit vier Angaben.
Die Übernahme vorgemerkter Ereignisse in neu erstellte Arztberichte
ist in W3 umgesetzt.

**Einstieg für einen neuen Chat.** [AGENTS](../../AGENTS.md) und
[Produktvertrag](../../README.md#hinweise-fuer-llms-und-coding-agents) lesen,
dann hier Entscheidungen, [Befunde](#planreview), [Stand](#resume-card),
zugeordneten Auftrag und die dort genannten Fachquellen. Vor Arbeit
`git status --short`, `git diff --stat` und relevanten Diff prüfen.
Kein Desktop-Entwurf, Screenshot oder alter Chat ist zum Start erforderlich.

| Reihenfolge | Ergebnis für Stephan | Auftrag | Voraussetzung | Stand |
| --- | --- | --- | --- | --- |
| W1a | Alle Einzelwerte ohne Datumseingabe | [EX-01](EEB-EX-01%20%28DONE%29.md) | G-START 27.12. | DONE · lokal |
| W1b | Die richtige Messung korrigieren oder löschen | [EX-02](EEB-EX-02%20%28DONE%29.md) | EX-01 S6 | DONE · lokal |
| W2 | Ereignis erfassen, später abschließen | [EX-03](EEB-EX-03%20%28DONE%29.md) | EX-02 S6 und A1 | DONE · lokal |
| W3 | Wichtige Eigenangaben im neuen Bericht | [EX-04](EEB-EX-04%20%28DONE%29.md) | EX-03 S6 und A2 | DONE · lokal |

W1a und W1b bilden zusammen den lokal abgenommenen Stand v36.
W1a allein bleibt ein interner Zwischenstand.
EX-04 besitzt den Integrationsnachweis für W1 bis W3 und A3. Vorläufer
müssen die von ihnen versprochenen Ergebnisse selbst belegen.

## Entscheidungen

D1–D6 verbinden Stephans aktuellen Auftrag mit den weiterhin passenden
Teilen der Vorstudie. Ergänzungen des Autors sind darunter ausgewiesen.
Der aktuelle Auftrag ersetzt widersprechende Ideen der Vorstudie vom 18.11.2026.
Die damals erhobenen Datenbankbefunde sind keine aktuelle Betriebsprüfung.

- **D1 · Kleiner Schnitt.** Die bisherigen Karten, Tabs Blutdruck, Körper,
  Labor und Training, Kommentare, Notizen und Trendpilot bleiben unten in der
  Arztansicht. Die Bezeichnung „Einzelwerte“ bleibt als vertrauter Einstieg.
  Von/Bis entfällt dort ganz. Kein Archiv-Icon, keine zweite Chronologie,
  keine eigene Shell. Der Zugriff auf Bericht, Verlauf und Export bleibt.
- **D2 · Rollen.** Die ärztliche Leseansicht und der gespeicherte Bericht
  bleiben schreibgeschützt. Nur Stephan löst in den entsperrten Einzelwerten
  ausdrücklich eine Korrektur aus. Die fachliche Validierung und Speicherung
  bleiben bei den jeweiligen Modulen und APIs. „Bearbeiten“ neben „Löschen“.
  Beim Blutdruck immer genau einen Kontext wählen. Training V2 führt zur
  vorhandenen Korrektur, V1 behält Lesen und gezielte Löschung. Keine neue
  Rolle, keine fremden Nutzer, keine zweite Eingabe-App.
- **D3 · Ereignisse.** Eigener gleichnamiger Karussell- und Quickbar-Einstieg
  mit eigenem Icon, bestehendem PIN-/Passkey-Schutz und eigener Historie im
  Panel. Erkrankung oder Verletzung als Freitext, Von, optional Bis, Relevanz
  1–5. Nachträglich oder offen erfassbar. Kein fünfter Arzt-Tab, kein
  zusätzlicher Status, kein Zusammenhang mit Push-Incidents.
- **D4 · Arztbericht zuletzt.** Mit Stephan Aufbau und Aussagekraft vor der
  Umsetzung besprechen. Nur überlappende Ereignisse mit Relevanz 4 oder 5
  als Eigenangaben in neu erzeugte Berichte übernehmen. 1–3 werden bei
  Neuerstellung ausgelassen. Ein bereits gespeicherter Bericht kann
  frühere Angaben weiterhin enthalten. Keine medizinische Einstufung.
  Bestehenden Bericht auch bei Korrektur und Löschung nicht still ändern.
  Aktualität sichtbar machen. V3 erhalten, Erweiterung bewusst entscheiden.
- **D5 · Ausgeklammert.** Keine Retention oder automatische Löschung, kein
  Speichermonitor, neues Backupsystem, PDF-Import, KI, MCP, Voice, neuer
  Scheduler, Widget-/APK-Umbau oder allgemeiner Architekturumbau.
  Bestehende Recovery- und Schutzpflichten bleiben wirksam.
- **D6 · Labor bleibt editierbar.** Stephan hat am 26.12.2026 nach dem
  Hinweis zur möglichen Ausgliederung ausdrücklich die vollständige
  Laborkorrektur in W1 gewählt. Die vorhandenen Felder samt Einheit und
  Kommentar erhalten. Einzelwerte sind kein vollständiger Laborbefund.
  Die spätere Rolle des Original-PDFs bleibt separat zu entscheiden.
  Kein Entfernen, kein Upload und kein Auftrag für eine PDF-Auswertung.

**Planentscheidungen des Autors, von Stephan änderbar.** Arbeitsannahmen
sind das Label in D1, die Vorbelegung der unabhängigen Zeiträume in EX-01,
der bestehende Messtag und der V1-Umfang in EX-02, die Ergänzung der
Quickbar, Iconposition und Schemaoption in EX-03 sowie die unten
vorgeschlagene lokale Liefergrenze und Abnahmeform. Datumsänderungen
an Ereignissen sind Pflicht. Die Verlegung einer Messung auf einen anderen
Tag oder in einen anderen Blutdruckkontext braucht eine eigene Entscheidung
wegen Belegung und Zeitbezug. In S2 betroffene Annahmen gegen den Iststand prüfen.
Kleine Darstellungsdetails dürfen im MIDAS-Stil frei gelöst werden.
Eine funktionierende, aber verschachtelte zweite Verwaltung verfehlt das Ziel.

## Lieferungen und Übergaben

### W1 · Einzelwerte

[EX-01](EEB-EX-01%20%28DONE%29.md) löst zuerst Zeitraum und Liste voneinander. Aktive
Berichts-, Chart- und Exportpfade müssen auch bei leerem Bericht funktionieren.
Ein dünn besetzter Bestand über mehrere Jahre, eine Notiz ohne Blutdruck,
zwei Messungen am selben Tag und gemischtes V1/V2-Training sind Pflichtfälle.
[EX-02](EEB-EX-02%20%28DONE%29.md) übernimmt die geprüften Quellidentitäten,
Seitenenden, Zeitraumverbraucher, Lade- und Sperrzustände. Bei unklarer
Identität keine Ausweitung alter Tageslöschungen. Rückweg zum vollständigen
vorigen Webstand einschließlich Worker, keine Änderung an Produktivdaten.

EX-02 schließt W1 mit sicherer gezielter Bearbeitung, Rücklesen und
Abgleich der direkten Consumer. A1 prüft die tatsächliche Kartenbedienung,
den unveränderten Abendwert nach Morgenkorrektur, die Laborkorrektur,
Training und den Rücksprung.
Ein neuer Bericht oder erneute Datumseingabe darf dafür nicht nötig sein.

### W2 · Ereignisse

[EX-03](EEB-EX-03%20%28DONE%29.md) liefert das geschützte Formular samt Liste und
Datenzugriff. A2 prüft Auffindbarkeit, Schutz, schnelle nachträgliche Eingabe,
offene Dauer und späteren Abschluss. Ergebnis für EX-04 sind datierte
Feld-, Lese-, Fehler- und Änderungsverträge. Bis W3 ist der fehlende
Berichtseinschluss ausdrücklich erkennbar. Ein Bericht darf nie die einzige
Möglichkeit sein, ein Ereignis zu kontrollieren.

### W3 · Bericht und Integration

[EX-04](EEB-EX-04%20%28DONE%29.md) beginnt mit der gemeinsamen inhaltlichen Durchsicht.
A3 prüft Bericht und Export am Ergebnis von W1 und W2. Ein geschlossener
Ereignisbereich oder eine nur teilweise geladene Historie darf am Bericht
nichts ändern. Der Verlauf bleibt aufrufbar. Der Bericht hält eigene
Zeitfenster, Eigenangaben und Stand der Erstellung auseinander. Kein zusätzlicher
Abschlussauftrag.

## Autorität

- **G-PLAN erteilt** durch Stephans Chatauftrag vom 26.12.2026 für alle
  Planunterlagen, nativen Vertrags- und Logikreview und deren Korrekturen.
  Planfreeze 26.12.2026 nach Planprüfung. **G-START EX-01 und EX-02 jeweils erteilt** am 27.12.2026 laut jeweiliger Startkarte. `gated` bis zum nächsten echten Entscheidungspunkt.
  Kein S1 aus dem Planauftrag. Ein späterer Auftrag darf mehrere Schritte
  eindeutig abdecken. Erteilte passende Autorität bleibt gültig.
- **A1 am 27.12.2026 und [A2](EEB-Evidence%20%28DONE%29.md#ev-w-03-03) am 28.12.2026 auf Desktop abgenommen. [A3](EEB-Evidence%20%28DONE%29.md#ev-w-04-02) am 28.12.2026 inhaltlich am Desktop abgenommen.**
  Für W1 begrenzte Stephan die Abnahme ausdrücklich auf Desktop.
  [HCR-047](EEB-Evidence%20%28DONE%29.md#ev-w-02-03) bleibt auf Android NOT_RUN.
  Für weitere Abnahmen gilt das persönliche Urteil von Stephan über den jeweiligen
  Stand vor dem nächsten Produktbereich bzw. Gesamtabschluss. Jeweils
  am Ende des zugeordneten S5 mit Datum, Fassung, Gerät und Urteil belegen.
  Desktop und Android-PWA beurteilen, soweit nicht ausdrücklich eingegrenzt.
  Am 28.12.2026 hat Stephan A2 für W2 eigenständig auf Desktop begrenzt.
  HCR-052 Android NOT_RUN. Reale Gerätebeobachtung, simulierte
  Breite und automatische Prüfung getrennt halten. Erforderliche
  Nachbesserung im selben Auftrag vor dessen S6. **G-START EX-04 erteilt** am 28.12.2026 laut [Startkarte](EEB-EX-04%20%28DONE%29.md#startkarte). **G-INHALT erteilt** am 28.12.2026 für die zweite Leseprobe und V3 allein.
- **Gates je Schritt.** Im Auftrag die konkrete Startanweisung und bei
  Außenwirkung vorab Zweck, erlaubte Fassung, Ziel, Umfang, Datum, Herkunft,
  Rückweg und Stopgrenze nachtragen. G-GERÄT ist die Gerätefreigabe zur
  konkreten Beobachtung. G-CR betrifft den gesondert autorisierten externen
  Review in S5. G-LIVE ist je Wirkung einzeln nachzuweisen. Fehlende
  Produktentscheidung oder Autorität sperrt den abhängigen Schritt, keine
  künstliche Pause zwischen gedeckten Phasen. Eigene Arbeit und letzte
  sichere Grenze im Resume festhalten.
- **Liefergrenze** ist zunächst ein vollständig integrierter lokaler Web-,
  SQL- bzw. Edge-Stand mit isolierten Nachweisen und persönlichen Abnahmen.
  Kein Auftrag zur Veröffentlichung. G-GERÄT für EX-02 A1 und EX-03 Desktop-A2,
  G-CR für EX-01 bis EX-04 je Auftrag separat. G-LIVE bleibt offen.
  Je Schritt die konkrete Autorität prüfen. Ein gesondert beauftragter
  produktiver Anteil wird in seinem S4R und S5 verbindlich ergänzt und
  bleibt bis zum Wirkungsnachweis offen. Kein stiller Wechsel zwischen
  lokaler und produktiver Acceptance. Bei späterer Aktivierung aktuelle
  Nachweise, Reihenfolge und Autorität vorab prüfen.
- Gerätezugriff oder echte Authentifizierung, produktive oder sensible
  Lesezugriffe, SQL, Deploy, echte Schreib-/Löschtests, Rückweg und
  GitHub-Aktionen präzise nach Ziel, Daten, Wirkung und Zeitpunkt abgrenzen.
  Kein Gerätetest aus einer Desktopfreigabe. Stephan kann selbst beobachten.
  Keine Live-Testdaten als Voraussetzung für eine lokale Lieferung.
  Kein Commit, Tag, Push, Publish, Setup, Paid Credits oder Delegation.
  KASRKIN bleibt entbunden. Stephans Ergänzung vom 26.12.2026 beauftragt
  [PRISM / 2026-12-26 / V2](../../../codex-tools/apps/prism/README.md)
  als Planning Reviewer einmal am Gesamtpaket nach dem nativen Planreview.
  Kein vorweggenommenes S5R oder externer Review.

## Gemeinsame Auftragsbasis

Alle vier Aufträge übernehmen ausdrücklich **BLUEPRINT / 2026-12-26 / Wirkung**
über [Einstieg][bp], [Kern][kern], [Rolling Wave][rw] und [Execution][ex],
[NOMOS-QA / 2026-10-15 / E01][nomos], [MIDAS-QA][qa] und
[ATLAS / 2026-12-26 / Codex][atlas]. Kein lokales Prozessduplikat.
Stephan bestellt ausdrücklich **alle** Ausführungspläne jetzt. Abweichend
von der üblichen Detailfolge sind daher auch die Nachfolger ausgearbeitet.
EX-01 bis EX-03 sind lokal abgeschlossen. EX-04 bindet seine tatsächlichen
Eingaben an die geprüfte Vorlieferung, nie an ein angenommenes Ergebnis.

R3 für medizinisch sichtbare Verträge, Auth, Korrektur, Löschung und
Bericht. Vier Executions, kein Quick Change und kein eigenes W0.
READY bezeichnet die geprüften Pläne. Offene Pflichtfähigkeiten bleiben
für die davon abhängige Umsetzung eine Readiness-Lücke (GAP).
Risikoanalyse und Reviews mit voller Tiefe für die betroffenen Verträge.
Owner-/Clientwahl, Einstellung NOT_OBSERVABLE. Ein Hauptagent arbeitet
seriell, da dieselben Listener, Sperren, Daten und Testbelege betroffen
sind und keine Delegation vorliegt. Vor großen Umsetzungsblöcken in S4R
kurzes Briefing zu Umfang, Aufwand, Risiko, Rückweg und Nachweisen.

### Quellenstand

- **C0 · 26.12.2026 · VALID für die Planung.** MIDAS `main`,
  `1b5107b12a1f9ff92a138f99c5e9dd6e240440ba`. Vorhandenes lokales
  `AGENTS.md` ist PROTECTED. Dessen aktuelle Arbeitskopie bindet die
  Revisionen. Auch die zentralen Dateien aus dem benachbarten Checkout
  sind Arbeitsfassungen. SHA-256-Anfänge der gelesenen Bytes für den
  Wiedervergleich mit `Get-FileHash`, keine Git-Freigabe.
  AGENTS `40527582E14AA306`, BLUEPRINT-Einstieg `D2566B3000C2B3BA`,
  Kern `2E82C90AB94FC541`, RW `11CA1B451B625F77`, EX `E2E770D5C6EF2D56`,
  NOMOS `10D0A429D2A88364`, ATLAS-Einstieg `966F36C1DE5E7BE7`,
  Katalog `7FA80D5422BCB586`, PRISM-Vertrag `B5F734BAF96572D4`.
  Bei Drift betroffene Klauseln im Original
  klären, keine stille Umstellung auf HEAD oder eine neue Revision.
- **C1 · COMPLETE** für AGENTS, Kern, beide Formen, NOMOS und QA-Einstieg.
  **FOCUSED_COMPLETE** für README, Modulrollen, lokale Betriebsquellen,
  Testabgrenzung und ATLAS-Fragen unten. SUFFICIENT für Zuschnitt und
  Planprüfung. C2–C5 in den Kindern sind lokale Quellbefunde. Installation,
  aktives Datenbankschema, Geräte, Deployment und Nutzerdaten sind dadurch
  nicht verifiziert. Laufbelege **MISSING**. Geänderte Quelle, Consumer,
  Umgebung oder Variante invalidiert die betroffene Aussage.
- Vor produktspezifischen Eingriffen die verlinkten Modulverträge und
  Produktpfade des jeweiligen Auftrags im dann aktuellen Stand abgleichen.
  Historische R11/V2-Absätze in Doctor/Reports und HCR-016 mit R13/V3,
  heutiger API und Tests auflösen. Keine historische Matrix reaktivieren.

### Capability-Receipt

Stand 26.12.2026 nach [ATLAS-Zuständen][zustand]. Jeder Auftrag übernimmt
nur seine genannten K-IDs. Ungeklärte Pflichtfähigkeit sperrt ihren Block.
Erst den betroffenen Nachweis gezielt aktualisieren, kein automatisches Setup.

- **K1 · AVAILABLE_VERIFIED für Plan und lokale Quellen.** [Git][git],
  [Shell][ps], [Suche][rg], [Codex][codex]. Tatsächlicher Host
  PowerShell 7.7.0, `Get-Content -Encoding utf8`, `Get-FileHash`,
  `git --version` 2.56.0.windows.2, `git status --short`,
  `git diff --check`, `rg --version` 15.2.0 und Fundstellen direkt geprüft.
  Der Host unterscheidet sich vom historischen PowerShell-5.1-Nachweis.
- **K2 · AVAILABLE_VERIFIED für lokale JS- und Textprüfungen.** [Node][node]
  mit `node --version` v26.12.0, synthetischer URL-Fall F01. [Deno][deno]
  mit `deno --version` 2.9.7 für lokale Edge-Tests in EX-02 und EX-04.
  Importauflösung und `deno check` am künftigen Handler UNKNOWN. Keine Prüfung von Produktcode ausgeführt.
- **K3 · Webwirkung.** [Playwright][pw] `playwright.cmd` per
  `Get-Command` aufgelöst. ATLAS 17.10.2026 belegt lokale Chromium-Fixture,
  AVAILABLE_VERIFIED für damaligen Werkzeugpfad. Aktueller Browserpayload,
  isolierter Testserver, Auth-Fixtures, Netzsperre, Upgrade und echte
  Android-PWA UNKNOWN bis zum jeweiligen Nachweis. [Android][android]
  nur für den betroffenen Web-/Gerätepfad. Kein APK-Build erforderlich.
- **K4 · Datenprüfung.** [Backend][be], [Docker][docker],
  [PostgreSQL][pg] und [Supabase CLI][supa]. ATLAS 18.10.2026 belegt
  `docker.exe --version`, `wsl -d Ubuntu -- psql --version` und
  `supabase` als Clients. AVAILABLE_VERIFIED für diese Bestandsfragen.
  Laufender Linux-Daemon, Portschutz 54320–54329, isolierter Stack mit
  Workdir `backend`, Seed-Caveat und konkrete SQL-Reihenfolge UNKNOWN.
  BS-010 vor Nutzung. Niemals Produktionszugänge in den Teststack.
- **K5 · [CodeRabbit][crtool].** ATLAS 20.12.2026 AVAILABLE_VERIFIED nur
  für Dateizuordnung des Starters `coderabbit`. CLI-Funktion, Auth und
  Dateiumfang UNKNOWN. Für diesen Plan NOT_REQUIRED, kein Authcheck.
  Für jede codeändernde EX in S5 Pflicht nach [Reviewvertrag][cr].
  S4R grenzt dafür Bedarf und Dateimenge ab. Der tatsächliche Aufruf
  gehört erst zum dafür freigegebenen S5.
- **K6 · Geräte und Produktivzugriff.** Für Plan und rein lokale
  Desktop-Fixtures NOT_REQUIRED. Für A1–A3 ist der isolierte Geräteweg
  mit sicherem Origin und getrennten Testdaten vor dem Test zu belegen.
  Bei konkreter Beauftragung sind aktive Stores, Zielidentität, Zugriff,
  Geräte, Rückfall und Postimages bis zum Nachweis UNKNOWN. [Operator][op],
  [Recovery][rec], [SQL][sqlrb] und [Edge][edge] vor jeweiligem Gebrauch.
  Keine Secretwerte in Logs, Plan oder Evidence. Lokale Fixtures brauchen
  keine produktiven Secrets. Vor einem bestellten Cutover die Namen und
  Consumer gegen [Operator][op] mit lokaler Erforderlichkeit, Store und
  wirksamem Gate abgleichen. Nur nötige Zeilen übernehmen, u. a. für
  EX-04 `SUPABASE_PROJECT_REF` im lokalen Operatorstore für die CLI,
  `MIDAS_OWNER_USER_ID` in Function Env für Edge-Auth und
  `monthly_report_backend` aus `SUPABASE_SECRET_KEYS` für den bestehenden
  Handler. Keine Kopie von Serverkeys in die PWA. Keine Storeänderung.

### Nachweise und Abschluss

**Gemeinsame Grenze der vier Aufträge.** Jede EX übernimmt diese
projektbezogenen Beleg- und Archivziele. Die ID der Execution qualifiziert
Schritt-, Block- und Reviewnummern. S1, S2, S3 und S4R jeweils mit nativem
Full Contract Review, Korrekturen, Ergebnis und aktualisiertem Resume
abschließen. In S4 nur die eingefrorenen Änderungen mit Delta-/Consumerreview.
Die je Auftrag benannten Blöcke sind Planwerte. Ein S4-Testverweis ordnet
die Änderung einem Nachweis zu. Sofort erreichbare Teilpfade pro Block
prüfen, den vollständigen Bedienweg nach Integration in S5 nachweisen.
Kein Vorgriff auf A1–A3 oder den externen Review. S4R friert die konkreten
Dateien, tatsächlich autorisierten Wirkungen, Belege und Rückwege vor jedem
Eingriff ein. [Testauswahl][tests] und [S5-Reihenfolge][reviews] gelten direkt.
S1–S3, S4R und S5 liefern je einen datierten Befund mit Entscheidung,
Findingstatus und nächster erlaubter Aktion. In S4R Aufwand einschließlich
Testdaten, Tools, Fehlersuche, Review und Abschluss sowie Einzelschnitt neu
bewerten. Je Block eigenes Preimage, Inputs und begrenzte Toolzwecke,
tatsächliche Wirkung, Retestauslöser und Rückweg zuordnen. Bei rotem Befund
nur gedeckte Deltas korrigieren, ungültige Nachweise nachziehen. Ungedecktes
P0/P1 stoppt die betroffene Arbeit, Befund mit Owner und Restwirkung sichern.

- **Evidence.** Wegen Konkurrenz, Rückweg und RLS ein gemeinsamer
  Nachweis `docs/EEB-Evidence.md` nach [Kern][ev], anzulegen mit dem
  ersten autorisierten Ausführungsnachweis. Einziger Pflegeowner ist
  der jeweilige Hauptagent, EX-04 schließt die Datei. Keine Laufbehauptung
  jetzt. Je EX die Nummer als Namensraum verwenden, etwa `EV-B-02`
  (Eingangsstand), `EV-L-02/HCR-042` (Lauf, Stand, Methode, Ergebnis,
  Fehler/Fix/Retest), `EV-CR-02`, `EV-R-02` (Wirkung und Abnahme) und
  `EV-POST-02` (gültiger Übergabestand mit Writer, Consumern, Grenzen,
  Identitäten und Invalidation). Bei beauftragter Außenwirkung je Aktion
  `EV-PRE` und `EV-W` mit EX-Nummer und laufender Nummer. Entscheidung und
  Gate bleiben in der zuständigen EX. Keine identifizierbaren Daten,
  Screenshots mit Echtdaten, Authdetails, Rohpayloads oder Secrets.
- **Prüfungen.** Neue HCR-IDs sind geplante Erstdefinitionen für die
  [Fachsuite][hcr]. Vor S4R freie IDs prüfen, bei Kollision neue freie ID
  konsistent zuweisen. In S6 genau einmal in die Suite überführen und die
  Definition in der EX durch einen Verweis ersetzen. Vorhandene IDs erhalten.
  Alte Erwartungen nur mit belegtem Vertragswechsel fortschreiben.
  Keine Laufstatuswerte in Testsuiten. Bestehende CORE-, PT- und BS-Fälle
  gehören ihren jeweiligen Suites. Ein referenzierter Teilfall oder eine
  andere Umgebung belegt niemals den ganzen ursprünglichen Fall.
- **Webstand.** Kleinster Precheck je betroffenem Block vor der Matrix.
  `node --check` je geänderter JS-Datei, bei Edge [Backendchecks][be],
  tatsächliche HTML-Imports, ESM-Versionen, CSS, aktiver Root-Worker und
  wirksame Cache-URLs vergleichen. Frischstart und Update vom Vorgänger.
  [CORE-014][core] und bei geänderter Ladekette `tools/activity-*-isolation*`
  mit aktuellem `--current`-Vertrag einschließlich Negativtests einbeziehen.
  Die heutigen v34-Bindungen vor neuem Soll bewusst prüfen. Nur die
  tatsächlich betroffenen aktuellen Erwartungen anpassen. Historische
  Snapshots und Sperren gegen Test-Assets schützen. Kein neues Root-Paket.
  Testserver nur auf Loopback, bereinigte Testwurzel, keine Env-/Git-Dateien,
  ausgehende Produktivaufrufe und Push sperren. Für Android nur explizit
  freigegebene isolierte Testfläche ohne Aufweitung der lokalen DB-Ports.
  Synthetische Daten und Zeit, getrennte Browserprofile und DB.
  Ausschließlich eigene Testreste entfernen.
- **Abnahme und Belege.** Reale Bedienung auf PC und Android wird als
  geplante Form der gemeinsamen Beurteilung geführt. Stephan kann diese
  Form ausdrücklich eingrenzen. Persönliches Urteil und offener Gerätebeleg
  bleiben dann unterscheidbar. Kein automatischer Login und keine
  Bedienhandlung in seinem Namen. Jeder EX-Start prüft vor Schreibarbeit
  auch die Reichweite der erteilten Autorität für Browser, Stack und Geräte.
- **Review.** Pro EX eigenes Versuchsbuch im zugehörigen EV-CR nach
  [Kern][cr] und [Dateisichtbarkeit][index]. Anfangs je EX null Versuche,
  I/V/R/C Rest 1/1/1/3. Vor G-CR Sollmenge und autorisierten Stand
  abgrenzen, insbesondere fremdes AGENTS und unversionierte Dateien.
  Keine fremden Diffs übertragen. Geschützten Index nicht ungefragt ändern.
  Abschluss, exakte Istmenge, Findings, begründete Fixes, betroffene Retests,
  Verbrauch und Rest belegen. Ohne Pflichtbeleg in S5 bleiben.
- **S6.** Doku und QA je EX laut Auftrag, `CHANGELOG.md` unter
  `Unreleased` nur für tatsächlich bemerkenswerte Änderungen.
  Unbetroffene Quellen einschließlich gemeinsamer Standards und AGENTS
  begründet unberührt lassen. Jede fertige EX nach `docs/archive/` unter
  gleichem Stamm mit ` (DONE).md` archivieren, vorab Zielkollision prüfen,
  alle eingehenden und relativen Links anpassen. Parent und Evidence bis
  EX-04 aktiv lassen. Dann beide ebenso archivieren. Encoding, Anker,
  Pfade, Whitespace auch neuer Dateien, Gitstatus, Diff, letzte Statusänderung
  und integrierte Abnahme prüfen. Erst danach DONE. Kein Releaseauftrag.
  Diese reine Planlieferung ändert keine Nutzung und hat daher keinen
  Changelog-Eintrag.

## Planreview

**26.12.2026 · Nativer Vertrags- und Logikreview im Autorenchat.**
EEB-RW-01 und alle vier EX gegen Auftrag, C0–C5, Modulgrenzen,
Risiko, K1–K6, Gates, Übergaben, Gegenfälle und Rückwege durchgesehen.
Folgende P1-Befunde sind im Plan korrigiert. Für die spätere Prüfung
ist der Hauptagent der genannten EX zuständig.

- **F01 · Zeitraum.** `vitals.js` Zeilen 59–60 übergibt zweimal `day`.
  `api/select.js` Zeile 62 verwendet `set`. Ein synthetischer Node-Vergleich
  ergab nur ein `day` mit `lte`. Die Untergrenze könnte so verloren gehen.
  EX-01 D12, S4.1 und HCR-038 verlangen beide Grenzen am aktiven Transport.
  Stand siehe EX-01.
- **F02 · Abschluss.** Dem ersten Entwurf fehlte EV-POST-04. Die Prüfung
  der Übergabekette schlug an. EX-04 S6 schließt sie nun ausdrücklich,
  der Wiederholungslauf findet alle vier Übergaben.
- **F03 · Beleggrenze.** Ein erfolgreicher Adaptertest allein kann einen
  falsch gebundenen Button übersehen. EX-02 HCR-043 und EX-03 HCR-050
  verfolgen daher die echte Aktion bis zur isolierten Datenbank und zurück.
  Die W1-Sperre der alten Tageslöschung und deren spätere Ablösung sind
  getrennt belegt zu prüfen, siehe EX-01 S4.2 und EX-02 S4.3.
- **F04 · Einheiten.** Die Beschriftungen für eGFR und die Pflichtfelder
  für Labor weichen zwischen Eingabe, Anzeige und SQL13 voneinander ab.
  EX-02 D22 und S1/S2 sperren die betroffene Änderung, bis Einheit und
  zulässige Felder mit verlässlicher Quelle und bei verbleibender
  Fachfrage mit Stephan geklärt sind. HCR-043 und EX-04 S2 übernehmen
  das Ergebnis. Keine fachliche Festlegung durch diesen Plan.

**Lesedurchgang für den Chatwechsel.** Ab jeder Startkarte ohne Rückgriff
auf den Ideentext Startgrenze, Vorgänger, Quellen, nächste Aktion,
Abbruch und Abschluss verfolgt. EX-01 endet intern. EX-02 und EX-03
übergeben nach A1 bzw. A2, EX-04 hält vor S3 für G-INHALT und schließt
erst nach A3. Kein unabhängiger Zweitreview. Ausführung zum damaligen Planstand NOT_STARTED.

**PRISM V2 · 26.12.2026 · Planning Reviewer.** Einmal am gesamten
Planstand nach dem nativen Review im Autorenchat. Bericht im Chat.
Bestehende Karten, Guard und Activity-Historie tragen den Zuschnitt.
Unter G-PLAN hat der Autor folgende Empfehlungen nach Auswirkung
angenommen und in den zuständigen Plänen nachgeprüft.

| ID | Befund und Disposition | Prüfpunkt |
| --- | --- | --- |
| R01 · IMPROVEMENT | Nach Entfernen der letzten Zeile könnte die Orientierung verloren gehen. Fokus über ID, Nachbar oder Tab erhalten. | EX-02 S2 und HCR-043 |
| R02 · MATERIAL | Eine Rückstufung oder Löschung entfernt keinen bereits gespeicherten Berichtstext. Wirkung vorab erklären und bis zum bewussten Ersatz sichtbar halten. | EX-03 S2, HCR-050 und EX-04 HCR-057 |
| R03 · MATERIAL | Schon W1 braucht einen Hinweis zur Neuerstellung. Die heutige Projektion kann Erstanlage oder Periodenanker als Erstellungszeit zeigen. Vergleich und Anzeige trennen. | EX-02 HCR-045 und EX-04 D42, HCR-055 |

**Schlussabgleich.** D6 gegen die Feldmatrix, die Laborkommentare und die
Leser in Profil, Protein, Trendpilot, Export und Bericht geprüft. HCR-043,
045 und 057 verlangen den Korrekturpfad und seine beobachtbaren Folgen.
R01–R03 ändern weder die Reihenfolge noch die Autorität. Kein offener
P0/P1-Planblocker. Zum Zeitpunkt der Planprüfung waren Laufwirkung und A1–A3 offen.

**Nachweis der Planprüfung · 26.12.2026.** Lokaler Abgleich der fünf
Markdown-Dateien mit Node und PowerShell. Verweise und Anker aufgelöst,
S1 bis S6 einschließlich S4R je EX, elf Umsetzungsblöcke, EV-Übergaben
und HCR-038 bis HCR-058 gegen die bestehende Suite geprüft. 21 eindeutige
geplante Fälle mit jeweils allen acht Pflichtfeldern und Cleanup.
Kein Lauf einer Produktprüfung. Die Quellstände aus C0 stimmen überein.

## Resume Card

- 27.12.2026 · [EX-01](EEB-EX-01%20%28DONE%29.md#resume-card) S1–S6 DONE, lokal archiviert.
  Maßgeblich ist [EV-POST-01](EEB-Evidence%20%28DONE%29.md#ev-post-01), lokaler Webstand v35.
- [EX-02](EEB-EX-02%20%28DONE%29.md#resume-card) S6 DONE. [EV-POST-02](EEB-Evidence%20%28DONE%29.md#ev-post-02)
  hält den lokalen Webstand v36, die Writer und die Grenzen der Übergabe fest.
  [I und V](EEB-Evidence%20%28DONE%29.md#ev-cr-02) abgeschlossen, F32 lokal nachgeprüft.
- [Desktop-A1](EEB-Evidence%20%28DONE%29.md#ev-w-02-03) durch Stephan abgenommen.
  HCR-047 Android NOT_RUN nach ausdrücklicher Eingrenzung.
- 28.12.2026 · [EX-03](EEB-EX-03%20%28DONE%29.md#resume-card) S1–S6 DONE, lokal archiviert.
  G-START am 27.12., G-CR und G-GERÄT am 28.12. durch Stephan.
  [Lokale Prüfungen](EEB-Evidence%20%28DONE%29.md#ev-l-03-fortsetzung), nativer Full
  Review und [CodeRabbit I/V](EEB-Evidence%20%28DONE%29.md#ev-cr-03) abgeschlossen.
  [Desktop-A2](EEB-Evidence%20%28DONE%29.md#ev-w-03-03) durch Stephan abgenommen.
  HCR-052 Android ausdrücklich für W2 ausgenommen und NOT_RUN.
- [EV-POST-03](EEB-Evidence%20%28DONE%29.md#ev-post-03) ist der Übergabestand v37
  nach F44/45. [EX-04](EEB-EX-04%20%28DONE%29.md#resume-card) S1–S6 DONE, W3 DONE.
  G-START, G-INHALT und G-CR am 28.12.2026, CodeRabbit I 26/26, F59
  lokal korrigiert und gezielt nachgeprüft. [W1–W3](EEB-Evidence%20%28DONE%29.md#ev-int-04)
  integriert. G-GERÄT ausschließlich Desktop, A3 für den Berichtsinhalt
  abgenommen. HCR-058 Android NOT_RUN. Keine Geräteausnahme übertragen.
- **28.12.2026 · EEB DONE.** [EV-POST-04](EEB-Evidence%20%28DONE%29.md#ev-post-04)
  mit v38 und Rückweg. Stephan autorisierte anschließend Commit und
  GitHub-Push. Separater Branch eeb-v38, keine Freigabe für main/Pages,
  produktive SQL- oder Edge-Änderungen. Darstellung später beurteilen.

[bp]: ../../../codex-tools/apps/blueprint/README.md
[kern]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md
[rw]: ../../../codex-tools/apps/blueprint/ROLLING_WAVE_ROADMAP_TEMPLATE.md
[ex]: ../../../codex-tools/apps/blueprint/EXECUTION_ROADMAP_TEMPLATE.md
[nomos]: ../../../codex-tools/apps/nomos/QA_STANDARDS.md
[atlas]: ../../../codex-tools/apps/atlas/README.md
[zustand]: ../../../codex-tools/apps/atlas/README.md#technische-capabilityzustände
[git]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#git
[ps]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#windows-powershell
[rg]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#ripgrep
[codex]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#codex
[node]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#nodejs-und-npm
[deno]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#deno
[pw]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#playwright
[docker]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#docker-cli
[pg]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#postgresql-client
[supa]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#supabase-cli
[crtool]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#coderabbit
[index]: ../../../codex-tools/apps/atlas/WORKSTATION_CAPABILITIES.md#coderabbit-dateisichtbarkeit-und-indexschutz
[cr]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md#coderabbit-geltung-budget-und-fehlerdisposition
[tests]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md#testauswahl
[reviews]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md#gemeinsame-ausführungs--und-reviewregeln
[ev]: ../../../codex-tools/apps/blueprint/ROADMAP_AUTHORING_CONTRACT.md#technische-evidence-gemeinsame-struktur
[op]: <../reference/supabase/MIDAS Supabase Operator Key and Store Map.md>
[rec]: ../qa/runbooks/midas-minimal-recovery.md
[sqlrb]: ../qa/runbooks/supabase-sql-cutover.md
[edge]: ../qa/runbooks/edge-function-deploy-smoke.md
[be]: ../../backend/README.md
[android]: ../../android/README.md
[qa]: ../qa/README.md#testfallschema
[hcr]: ../qa/health-capture-reports.md
[core]: ../qa/core-runtime.md
