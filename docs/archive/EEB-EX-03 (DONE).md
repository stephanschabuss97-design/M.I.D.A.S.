# EEB-EX-03 · Medizinische Ereignisse

**EXECUTION · DONE · W2 · R3 · gated · 28.12.2026**
[EEB-RW-01](EEB-RW-01%20%28DONE%29.md) · Owner Stephan · Doku und Evidence beim
ausführenden MIDAS-Hauptagenten. **W2 lokal abgeschlossen.**

## Startkarte

Stephan findet „Ereignisse“ am Icon im Karussell oder in der Quickbar.
Nach der vertrauten Entsperrung kann er in einem Panel eine Erkrankung
nachtragen oder mit offenem Ende speichern, später abschließen und prüfen,
was davon für einen künftigen Arztbericht vorgesehen ist.

[AGENTS](../../AGENTS.md) → [Produkt](../../README.md#hinweise-fuer-llms-und-coding-agents)
→ [Gesamtvertrag und Beschlüsse](EEB-RW-01%20%28DONE%29.md#entscheidungen) →
[Planreview](EEB-RW-01%20%28DONE%29.md#planreview) → [Resume](#resume-card) und aktuelle
Belege → `git status --short` und betroffener Diff. Lokale Vorarbeit
`AGENTS.md` und fremde Änderungen schützen.

**BLUEPRINT / 2026-12-26 / Wirkung** nach [Execution][form] und
[gemeinsamer Auftragsbasis][basis] einschließlich NOMOS E01, MIDAS-QA,
ATLAS und PRISM-Planprüfung. Planfreeze 26.12.2026, ausführbarer Freeze
27.12.2026. C0/C1 und [K1–K5, K6 bei Außenwirkung][cap] gelten in ihrer Nachweisgrenze. Volle
Prüftiefe für Sichtschutz, RLS, Zeiträume und Bedienung. Owner-/Clientwahl NOT_OBSERVABLE.
Umfang groß durch eine neue fachliche Quelle, Guard, Oberfläche und
Rückweg. Gleiche Hand für Zugriffs- und Ladegrenzen.

**Startbedingung.** [EX-02](EEB-EX-02%20%28DONE%29.md) S6 und A1 gemäß [EV-POST-02](EEB-Evidence%20%28DONE%29.md#ev-post-02).
G-START durch Stephan am 27.12.2026 im Chat nur für EX-03, reversible lokale Implementierung, isolierte DB und Browser, native Reviews, gedeckte Korrekturen und Doku. G-CR und G-GERÄT für Desktop-A2 am 28.12.2026 erteilt. Abschluss von W2 mit Desktop-A2.
[G-START, Umfang und Endpunkt][g] bleiben an den konkreten Auftrag gebunden.
Keine externe, produktive oder Git-Wirkung aus diesem Plan.

## Ausgangslage und Vertrag

**C4 · FOCUSED_COMPLETE · VALID für die Planung.** 26.12.2026.
[Hub][hub], [Unlock][unlock], [Auth][auth], [Supabase][sb],
[Boot][boot], [CSS][css] und [SQL HOW-TO][sql]. Geprüft sind
Hub-Muster, Sitzungsübergänge und Datenrollen. Änderungen an Auth,
Einbindung, Importreihenfolge und Rechten invalidieren die jeweilige
Aussage. RLS und Geräteverhalten waren zum Planfreeze noch offen.

- **D31.** `app/modules/hub/index.js` verwaltet `CAROUSEL_MODULES`,
  Panelzuordnung und Listener. Die aktive Reihenfolge steht auch in
  `index.html`. Assistant kann ausgeblendet sein. Neues Bild wie die
  vorhandenen `assets/img/`-Motive anlegen. Planposition unmittelbar vor
  Arzt-Ansicht in beiden Listen. „Ereignisse“ bleibt auf beiden erreichbar.
- **D32.** [Guard](../../app/supabase/auth/guard.js) setzt beim Entsperren
  eine ausstehende Aktion fort und fällt ohne Ziel auf Doctor zurück.
  Hub wartet zusätzlich auf den Unlock. Die App behält Panels im DOM.
  Einfaches Verstecken oder nur ein geschützter Button reicht nicht.
- **D33.** [Gesundheitstypen](../../sql/13_Activity_Event.sql) haben
  Tagesverträge. Zwei überlappende Ereignisse sind eigene Einträge.
  `public.medical_events` ist als einzige neue fachliche Tabelle geplant.
  Der technische Name grenzt sie gegen die Push-Logik ab. Keine Kopie in
  `note`, kein `system_comment`, keine Medikations- oder Trainingshistorie.

**Grenze.** Kein fünfter Tab, keine neue PIN, keine zusätzliche App,
Kategorien, Diagnoseschlüssel, Krankenstandsverwaltung oder Erinnerungen.
Kein automatischer Berichtszugriff, Export, KI-Aufruf oder Upload. W3
bleibt für alle Änderungen am Bericht zuständig.

## Phasen und Ausgänge

| Schritt | Status | Nachweis vor dem nächsten Schritt |
| --- | --- | --- |
| S1 | DONE | Entrypoints, Auth- und Tabellenrechte abgrenzen. |
| S2 | DONE | Vier Felder, Liste und Berichtslesevertrag bestätigen. |
| S3 | DONE | Unbefugten Blick, Doppelanlage und Zustandsverlust absichern. |
| S4R | DONE | SQL-Paar, API, Icon, Panel und Belege festlegen. |
| S4 | DONE | Delta und direkte Consumer lokal geprüft, F33–37 korrigiert. |
| S5 | DONE | Lokale Matrix, Full Review, I/V und persönliche Desktop-A2 abgeschlossen. |
| S6 | DONE | Dokumentation, Archiv und EV-POST-03 geprüft. |

### Ausführungsentscheidungen am 27.12.2026

Je Phase nativer Full Contract Review auf [EV-B-03](EEB-Evidence%20%28DONE%29.md#ev-b-03).

- S1 · v36 bestätigt. F33, Guard und Hub konkurrieren. F34, ein später
  Abschluss und die alte Panelanimation können das neue Ziel überholen.
  Beides vor Freischaltung in S4.2 absichern. Weiter S2.
- S2 · D31–33 und R02 bestätigt. 1–120 Unicode-Codepoints nach Trim,
  keine Steuerzeichen oder Zeilenumbrüche. Von heute vorbelegt, Bis leer,
  Relevanz bewusst wählen. Zwei Datumsfelder, eine Fünferreihe, Liste im
  selben Scrollbereich, Bearbeiten im selben Formular. Datum und ID absteigend.
  Leseregel für W3 wie unten, kein Berichtszugriff. Weiter S3.
- S3 · P0 Fehlziel, Identitätswechsel und Lost Update durch einmalige
  Zielübergabe, Lebenszyklusprüfung, RLS und atomare Versionsbedingung
  absichern. P1 doppelte Anlage durch Absichts-ID und Rücklesen absichern.
  Keine fremden Writes, kein Replay. Ohne Schutz kein Einstieg. Weiter S4R.
- S4R · Große Lieferung, drei serielle Blöcke mit isolierter DB, Browser,
  Review und späterer Abnahme. Aufwand bleibt im Schnitt von W2.
  C4 und K1–5 gemäß EV-B-03. Keine offenen Entscheidungsblocker für S4.
  S4.1 SQL32 Medical_Events mit Rollback und sql/tests, API medical-events.js
  und Aggregator. S4.2 Hub, Auth-Guard und Core, Session-/Clientreset,
  HTTP-Kontext, index.html und assets/img/Medical_events.svg. S4.3 Modul,
  app/styles/medical-events.css, app.css und v37-Bindung der geänderten
  ESM-Kette einschließlich Supabase-Barrels/Importern, Android-Webbridge,
  boot-auth, Root-Worker und betroffener aktueller Activity-Prüfungen.
  Sonstige Router, Berichte, APK und externe Systeme bleiben unverändert.
  Blockchecks, Invalidation und Rückwege gemäß S4.1–3 und verlinkter HCR-Suite.
  Vorher je Pfad before.json, nachher nur das neue Delta. Wenn Schutz
  oder Bindung rot, kein nutzbarer Zwischenstand. Weiter S4.1.

**28.12.2026 · Nachprüfung S2/S3/S4R · S4.2/3.** D32 gilt auch für die
Einrichtung im gemeinsamen Sperrdialog. F36 erfordert bei bestehendem
Schutz eine bestätigte Entsperrung vor Änderung. Dasselbe Verfahren und
derselbe Speicher, keine Freigabe durch die Einrichtung selbst. F37 im
realen Browser reproduziert. Ein überholter Intake-Read löste auch bei
gültiger Sitzung den Login aus und verwarf den Ereignisentwurf. Daher
zusätzlich nur den Fehlerzweig von refreshCaptureIntake in
app/modules/intake-stack/intake/index.js und seine HTML-/Workerbindung
einbeziehen. Preimage aus EV-B-03 bytegleich. Keine Intake-Writes ändern.
Gegenproben mit identischer und verlorener Sitzung, HCR-049, CORE-001/003,
008/013/014, betroffene Current-Bindungen. Rückweg gemeinsames v36-Paket.

### S1 bis S3

**S1.** Ab EV-POST-02 die tatsächliche Hubfolge, neue und alte
Entrypoints, Schließen, Sperre, Hintergrund, Konfigwechsel und Logout
verfolgen. `assets/js/{ui-tabs,main}.js`, `app/supabase/auth/{guard,core}.js`,
`app/supabase/core/http.js`, `app/supabase/index.js` und Root-Worker lesen.
Mit SQL16 und bestehender Owner-RLS die minimalen Rechte sowie freie
SQL-Nummern bestimmen. Kein Livezugriff aus diesem Schritt.
Ergebnis ist eine einzige Zuordnung von Nutzerabsicht zu Panel und Datenquelle.

**S2.** Einfache Eingabe oberhalb der Historie. Gemeinsame Schaltflächen
und Fehlermuster aus MIDAS, klare Beschriftungen, kein Einrichtungsdialog.

| Eingabe | Vertrag für Oberfläche und Datenbank |
| --- | --- |
| Erkrankung oder Verletzung | Einzeiliger Freitext, getrimmt, kein Leertext, Länge und Zeichengrenzen identisch prüfen |
| Von | Erster tatsächlicher Wiener Kalendertag, Pflicht, keine Zukunft |
| Bis | Inklusiver letzter Tag, leer bedeutet `null` und „andauernd“, sonst Von ≤ Bis ≤ heute |
| Relevanz | Bewusste Auswahl einer ganzen Zahl 1–5, Text zur Konsequenz, keine klinische Einstufung |

- Bei 4/5 „Für neue Berichte im passenden Zeitraum vorgesehen“,
  bei 1–3 „Wird in neue Berichte nicht übernommen“. Bis EX-04 angeben,
  dass die Übernahme noch aussteht. Beim Bearbeiten und in der bestehenden
  Löschbestätigung vor der Aktion erklären, dass der gespeicherte Bericht
  unverändert bleibt. Dies gilt auch für Text, Zeitraum und Relevanz.
  Weder zusätzlicher Dialog noch Berichtszugriff nötig.
  Ein offenes Ende braucht keinen Schalter. Kein automatischer Abschluss.
  Liste absteigend nach Beginn mit stabiler ID als zweitem Schlüssel.
  Ältere Einträge nachladen. Bearbeitung benutzt dieselben vier Felder,
  Vorbelegung und Abbruch. Löschen erfordert Bestätigung des konkreten
  Ereignisses. Bei Datumsänderung denselben Eintrag neu einsortieren.
- `id` als stabile UUID, `user_id` aus der Sitzung, `title`, `date_from`,
  `date_to`, `relevance` sowie serverseitige Anlage-
  und Änderungsmetadaten. Titel als Text, Beginn und Ende als `date`,
  Relevanz ganzzahlig. Keine Eindeutigkeit pro Tag oder Titel.
  Optimistische Konkurrenzprüfung an der Quelle. Eine Erstellabsicht
  behält ihre UUID bis zum bekannten Ausgang. Bei unklarer Antwort über
  diese ID abgleichen. Kein Upsert über einen fremden oder neueren Stand.
  Offline keine Warteschlange und kein vorgetäuschter Erfolg.
- RLS, ausdrückliche minimale Data-API-Rechte und geprüfte
  `USING`-/`WITH CHECK`-Grenzen. Nur die eigene nicht anonyme Identität.
  Kein vom Client gewählter Owner. Keine pauschalen Rollenrechte, kein
  Browser-Secret. Für EX-04 einen unter Userrechten lesbaren, stabil
  sortierten Ausschnitt vorsehen. `date_from <= Ende` und
  `(date_to IS NULL OR date_to >= Beginn)`, `relevance IN (4,5)`.
  Kein Tagwechsel durch UTC-Konvertierung. Kein vorgezogener Report-Write.
- Vor Panelanzeige, Datenzugriff und Mutation den gültigen geschützten
  Zustand sicherstellen. Bestehende Entsperrgültigkeit respektieren.
  Auch direkter Aufruf von `openPanel` darf keine Sichtbarkeit erzwingen.
  Nur eine Stelle führt den gültigen, einmaligen Zielwechsel aus.
  Beim Schließen sensible Inhalte räumen. Bei Sperre, Nutzerwechsel,
  Timeout oder abgebrochenem Unlock offene Absicht und späte Antworten
  verwerfen. Kein Titel in Logs, URL, Push, lokalem Cache oder Telemetrie.

**S3.** P0 bei Daten vor Unlock, falschem Ziel, fremder Zeile oder
überschriebener Änderung. P1 bei Doppelerstellung, verwirrendem Ende oder
einer App im Panel. HCR-048–052 und CORE-003 belegen die Gegenfälle.
Die vorhandene Gerätesperre schützt die Bedienung. Serverautorisierung
bleibt auch unabhängig von der UI zwingend. Keine Ausweitung des bestehenden
Passkey-/PIN-Verfahrens.

### S4R und S4

S4R friert nach Review und Briefing die konkreten Dateinamen, Textgrenze,
Prüfung der vier Felder, Schutz des offenen Panels, benötigte Rechte,
SQL-Reihenfolge und Rückweg ein. K1–K5 je betroffener Frage verifizieren.
[Backend][be], [BS][bs] und [RB-004][rb] binden den lokalen Teststack.
Keine neuen Secrets. Icon im vorhandenen Stil mit belegbarer lokaler
Renderprüfung. Keine externen Assets voraussetzen.

- **S4.1 · lokal umgesetzt, EV-L-03.** Neue nummerierte SQL-Datei mit expliziten
  Grants, RLS, Änderungsprüfung, Index für Eigentümer und Datum, dazu
  verlustfreier Rückweg und isolierte Tests. API unter `app/supabase/api/`
  in `app/supabase/index.js` genau einmal registrieren. Bestehender
  Sessiontransport, keine neue Authschicht. HCR-048, BS-001/006/007/010,
  bei RPC auch BS-008. Kein erreichbarer Einstieg vor grünem Schutz.
  Bei Fehler isolierte Änderungen zurücknehmen. Enthält eine Tabelle
  später echte Daten, Zugang sperren und erhalten, kein DROP als Rückweg.
- **S4.2 · lokal umgesetzt, EV-L-03.** `index.html`, Hub, Guard, Auth-Reset und
  nur betroffene Routerstellen. Panel und eigenes passendes Icon unter
  `assets/img/`, zugänglicher Name „Ereignisse“, Quickbar mit gleichwertigem
  Eintrag. Bestehende Tokens und Gesten. Aus jedem erlaubten Einstieg
  genau eine geschützte Öffnung, kein kurz aufscheinender Arztbericht.
  HCR-049 zunächst bis zur Panelöffnung, CORE-001/003/008/009.
  Bei fehlerhafter Sperre Einstieg
  zurücknehmen, kein unsicherer Fallback.
- **S4.3 · DONE am 28.12.2026.** Kleines `app/modules/medical-events/index.js`
  mit vorhandener Panelstruktur, nötiges Feature-CSS, `app/app.css`
  und aktive Worker-/Assetkette. Zuerst eine sichtbare Eingabe mit dem
  bestehenden Vitals-Stil vergleichen. Tastatur, Touch und Fehler am
  selben Formular prüfen, danach editieren, löschen und nachladen.
  HCR-049 vollständig, HCR-050–052, CORE-013/014. Bei fehlerhafter
  Wiederaufnahme neue Interaktionen stoppen und letzten konsistenten
  Webstand einsetzen.
  Keinen unklaren Write erneut auslösen.

### S5 · Ereignisse

**28.12.2026 · [Lokaler Abschlussreview](EEB-Evidence%20%28DONE%29.md#ev-l-03-fortsetzung).**
Stephan hat die Fortsetzung ab S4.3 mit unverändertem G-START beauftragt.
Lokale Pflichtanteile grün, F36/37 nachgeprüft. Keine offene lokale
P0/P1-Korrektur. HCR-051 technische Bedienung und Sichtvergleich belegt,
persönlicher Durchgang zu diesem Zeitpunkt offen. HCR-052 NOT_RUN.

**G-CR ausdrücklich erteilt durch Stephan im Chat am 28.12.2026.** Nur die [36 Pfade](EEB-Evidence%20%28DONE%29.md#ev-cr-03)
für CodeRabbit mit technischem Basiscommit der 29 Vorher-Dateien und
sieben Einzelvormerkungen ausschließlich in einer neuen lokalen Kopie
ohne Remote. Bei Drift nicht senden. Kein Commit oder Staging im Projekt.
Erst nach externer Disposition und erforderlichen Retests gesondertes
G-GERÄT und A2 auf Desktop. Keine Livewirkung.

**A2-Entscheidung 28.12.2026.** Stephan hat heute im Chat für W2 ausdrücklich
nur Desktop festgelegt. HCR-052 Android NOT_RUN, aus der Abnahme ausgenommen.
Kein Gerätenachweis für Android, Touch, Systemtastatur oder echte Biometrie.
Eigenständige Entscheidung für EX-03, keine Vorgabe für spätere Aufträge.

**28.12.2026 · [Externer Review](EEB-Evidence%20%28DONE%29.md#ev-cr-03) abgeschlossen.**
I 36/36, V 5/5 der veränderten Dateien. F38–45 lokal behoben.
F44/45 nach V nativ geprüft. Keine weitere fachliche Runde.
[Desktop-A2](EEB-Evidence%20%28DONE%29.md#ev-r-03) mit gesondertem G-GERÄT am 28.12.2026 durch Stephan im Chat ausdrücklich freigegeben.
Freigabe nur für die dort beschriebene lokale Testumgebung und Begleitung
einschließlich technischer Vor- und Nachbereitung. A2 entscheidet Stephan.

**S5 DONE · 28.12.2026.** Stephan hat [Desktop-A2](EEB-Evidence%20%28DONE%29.md#ev-w-03-03)
für den geprüften v37-Stand ausdrücklich abgenommen. Testumgebung geräumt.
HCR-048–051 im vereinbarten Umfang belegt. HCR-052 Android NOT_RUN.
Die fünf [Testdefinitionen](../qa/health-capture-reports.md#medizinische-ereignisse)
liegen ausschließlich in der Fachsuite.

### S6 · Lieferstand W2

[Übergabe](EEB-Evidence%20%28DONE%29.md#ev-post-03) an [EX-04](EEB-EX-04%20%28DONE%29.md) mit
[Modulvertrag](../modules/Medical%20Events%20Module%20Overview.md),
[SQL32](../../sql/HOW_TO.md#medizinische-ereignisse-im-lokalen-webstand-v37)
und [Recoverygrenze](../qa/runbooks/midas-minimal-recovery.md).
Kein Bundle, keine Aktivierung und keine Änderung am Bericht.

## Resume Card

28.12.2026 · S1–S6 einschließlich S4R DONE. Lokaler Webstand v37
nach F44/45, uncommittet auf [v36](EEB-Evidence%20%28DONE%29.md#ev-post-02).
[Pflichtnachweise](EEB-Evidence%20%28DONE%29.md#ev-l-03-fortsetzung), nativer Full Review,
[CodeRabbit](EEB-Evidence%20%28DONE%29.md#ev-cr-03) I/V/R/C 1/1/0/2, Rest 0/0/1/1.
Kein offener Reviewzweck. [Desktop-A2](EEB-Evidence%20%28DONE%29.md#ev-w-03-03)
durch Stephan abgenommen. HCR-052 Android ausdrücklich ausgenommen, NOT_RUN.
[EV-POST-03](EEB-Evidence%20%28DONE%29.md#ev-post-03) bindet das lokale Ergebnis.
Bei unbewiesenem Schutz schließen. Rückweg über das v36-Webpaket samt
Worker, danach Zugriffsrückbau gemäß SQL32 unter eigener Freigabe.
Kein Start von EX-04, keine Freigabe für Produktion, Git oder Geräte.

[form]: ../../../codex-tools/apps/blueprint/EXECUTION_ROADMAP_TEMPLATE.md
[basis]: EEB-RW-01%20%28DONE%29.md#gemeinsame-auftragsbasis
[g]: EEB-RW-01%20%28DONE%29.md#autorität
[cap]: EEB-RW-01%20%28DONE%29.md#capability-receipt
[ev]: EEB-RW-01%20%28DONE%29.md#nachweise-und-abschluss
[qa]: ../qa/README.md#testfallschema
[hcr]: ../qa/health-capture-reports.md
[core]: ../qa/core-runtime.md

[hub]: <../modules/Hub Module Overview.md>
[unlock]: <../modules/Unlock Flow Overview.md>
[auth]: <../modules/Auth Module Overview.md>
[sb]: <../modules/Supabase Core Overview.md>
[boot]: <../modules/bootflow overview.md>
[css]: <../modules/CSS Module Overview.md>
[sql]: ../../sql/HOW_TO.md#explicit-data-api-grants
[be]: ../../backend/README.md
[bs]: ../qa/backend-supabase.md
[rb]: ../qa/runbooks/supabase-sql-cutover.md
