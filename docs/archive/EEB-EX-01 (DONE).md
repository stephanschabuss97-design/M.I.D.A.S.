# EEB-EX-01 · Alle Einzelwerte in der Arztansicht

**EXECUTION · DONE · W1a · R3 · gated · 27.12.2026**
[EEB-RW-01](EEB-RW-01%20%28DONE%29.md) · Owner Stephan · Doku und Evidence beim
ausführenden MIDAS-Hauptagenten. [Ausführungsnachweise](EEB-Evidence%20%28DONE%29.md).

## Startkarte

Stephan öffnet unten die vertrauten Einzelwerte und scrollt ohne
Datumswahl bis zum ältesten gespeicherten Eintrag. Der Bericht bleibt
beim Öffnen im Vordergrund. Verlauf und JSON-Export bleiben auch ohne
gespeicherten Bericht vollständig bedienbar.

[AGENTS](../../AGENTS.md) → [Produkt](../../README.md#hinweise-fuer-llms-und-coding-agents)
→ [Gesamtvertrag und Beschlüsse](EEB-RW-01%20%28DONE%29.md#entscheidungen) →
[Planreview](EEB-RW-01%20%28DONE%29.md#planreview) → [Resume](#resume-card) und aktuelle
Belege → `git status --short` und betroffener Diff. Lokale Vorarbeit
`AGENTS.md` und fremde Änderungen schützen.

**BLUEPRINT / 2026-12-26 / Wirkung** nach [Execution][form] und
[gemeinsamer Auftragsbasis][basis] einschließlich NOMOS E01, MIDAS-QA,
ATLAS und PRISM-Planprüfung. Planfreeze 26.12.2026, ausführbarer Freeze
27.12.2026. C0/C1 und [K1–K3, K5][cap] gelten in ihrer Nachweisgrenze. Volle
Prüftiefe für Zeiträume, Vollständigkeit und Zugriff. Owner-/Clientwahl NOT_OBSERVABLE.
Umfang groß durch vier Leser, zwei Zeitraumverbraucher, PWA und
Regressionen. Serielle Bearbeitung der zusammenhängenden Reader.

**Startbedingung.** G-START am 27.12.2026 durch Stephan im Ausführungschat für lokale reversible Umsetzung, isolierte Prüfungen, Reviews und Doku bis S6 oder zum nächsten echten Gate. G-CR gesondert vor externer Übertragung. Kein Vorgänger.
[G-START, Umfang und Endpunkt][g] bleiben an den konkreten Auftrag gebunden.
Externe Reviews ausschließlich gemäß G-CR. Keine Produktions- oder Git-Freigabe.

## Ausgangslage und Vertrag

**C2 · FOCUSED_COMPLETE · VALID für den lokalen Zuschnitt, 26.12.2026.**
[Doctor View][doctor], [Charts][chart], [Reports][report],
[Activity][act], [Trendpilot][tp], [Router][router] und [Unlock][unlock].
Geprüft sind die Zuordnung der Eingänge, Filter und Ladegrenzen.
Laufzeit und tatsächliche Quellabdeckung erst in S1 belegen. Bei Änderung der
DOM-IDs, API, SW-Version oder Consumer die entsprechende Kette neu lesen.

- **D11.** `doctorDailyWrap` bleibt sekundär. Bisher liest
  [Doctor](../../app/modules/doctor-stack/doctor/index.js) aus `#from/#to`,
  auch für den Berichtsvorschlag, für Trendpilot nach Bestätigung/Löschung
  und für `getActiveConsumerRange`. [Charts](../../app/modules/doctor-stack/charts/index.js)
  hat einen eigenen DOM-Rückgriff. `assets/js/main.js` setzt Startwerte.
  Hub und `app/supabase/auth/guard.js` öffnen über weitere Pfade.
  Vor dem Entfernen die gesamte Kette lösen.
- **D12.** `app/supabase/api/vitals.js` erzeugt pro Bereich zwei
  `day`-Filter. [sbSelect](../../app/supabase/api/select.js) setzt sie
  nacheinander mit `set`. F01 verlangt den Test der echten Request-URL.
  `fetchDailyOverview` bleibt für Tagesprojektion geeignet, die zusammengefügte
  Notiz und `remoteIds` sind keine zuverlässigen Bearbeitungsschlüssel.
- **D13.** [SQL26][sql26] und `activity-consumer-data-access.js` liefern
  V1 und V2 gemeinsam für höchstens 400 inklusive Tage. Die historische
  Reichweite der Einzelwerte darf dadurch keine zeitliche Obergrenze erhalten.
  `api/trendpilot.js` filtert bisher ganze Fenster innerhalb einer Spanne.
  Das ist für verschiedene Seiten übergreifende Hinweise ungeeignet.

**Grenze.** Kein neues Panel, keine Berichtsänderung, kein V4, kein neuer
Writer, kein Umbau der Trainingslogik. W1a ist ein interner Zwischenstand.
Keine Freischaltung der tagesweisen Löschung für zusätzlich sichtbare Daten.
In der neuen Liste bleiben unsichere Löschaktionen bis EX-02 gesperrt.
Bestehende Produktion bleibt unberührt. Keine Veröffentlichung von W1a allein.

## Phasen und Ausgänge

| Schritt | Status | Nachweis vor dem nächsten Schritt |
| --- | --- | --- |
| S1 | DONE | Alle Aufrufer, Identitäten und Seitenenden pro Quelle festhalten. |
| S2 | DONE | Zeiträume und vollständige Lesebeispiele samt Gegenfällen bestätigen. |
| S3 | DONE | Grenzfälle, Sperren und Rückweg den HCR-Fällen zuordnen. |
| S4R | DONE | Reader, Tests, Cachewechsel und reale Berechtigung einfrieren. |
| S4 | DONE | Perioden zuerst lösen, dann Listen und Quellen prüfen. |
| S5 | DONE | Lückenlose Historie und unabhängige Verbraucher belegen. |
| S6 | DONE | Dokumentieren, an EX-02 übergeben und archivieren. |

S2 · 27.12.2026 · Full grün. D11–13 bestätigt. Beispiel 27.12.2026 → 28.09.–27.12. ohne Bericht. Eine reine Notiz hinter 803 Tagen fehlt bei einem leeren Zwischenfenster nicht. Gegenfall bei 390 px siehe EV-B-01. Weiter S3.

S3 · 27.12.2026 · Full grün. P0 F12 und Tageslöschung → synchron invalidieren, keine Bindung, HCR-040. P1 F01/11 und Seitenverlust → Cursor, Fortschritt, Fehler am Anker, HCR-038–041 und CORE-014. Rückweg ganzer Webstand. Weiter S4R.

S4R · 27.12.2026 · Full grün. Groß, Briefing im Chat. S1–3 konsistent, ein Bearbeiter, keine Delegation. Lokale K1–3 bereit, G-CR erst S5. Keine offenen Planblocker. Weiter S4.1.

S1 · 27.12.2026 · Full grün für Discovery, EV-B-01. F01/11/12 in S4 zu beheben.
S4R-Freeze nach Abgleich der QAs und Gegenfälle, je Block Consumerreview.
Gültig für die lokalen Schritte und die nachstehenden Invalidationen.

- S4.1 · index.html, assets/js/main.js, app/modules/hub/index.js,
  Doctor und Charts index.js, app/supabase/auth/guard.js, api/select,
  vitals und trendpilot (.js). Ein Formular für die beiden getrennten
  Aktionen, Reportformular separat. Wiederholte Filter erhalten, paginiert
  bis leer, Intake und Systemkommentare gegenprüfen. Kein UI-Write.
- S4.2 · obige Kette, doctor/activity-consumer-view.js, app/styles/doctor.css,
  app/app.css, service-worker.js, assets/js/boot-auth.js und Versionsimporte
  app/supabase/{index,auth/index,api/intake,api/system-comments}.js.
  Schlüssel Tag/UUID, BP und note gemeinsam, vollständige Gruppen,
  Training durch belegten Tag und SQL26, Trendpilot eigene Fortsetzung.
  Betroffene Prüfdateien tools/activity-{v2-r8-isolation,v2-r13-read-consumer-isolation,current-isolation.contract.test}.mjs,
  gemeinsamer Sollstand tools/activity-current-sources.mjs und v2/{isolation,activity-consumer-final}.contract.test.js.
  S4R-Nachtrag 27.12. vor Testanpassung. doctor/health-export-v3.contract.test.js bindet den exakten bis dahin aktuellen Doctor-Hash (T-ACT-R11-08). Nur diesen Sollwert an die LF-normalisierte v35-Bindung anschließen, keine V3-Erwartung ändern.
  Historische Checks bleiben. Änderungen der Importkette invalidieren
  CORE-014 und beide aktuellen Guards, fachliche Auslöser siehe HCR.
- Preimages und Wegwerfprüfungen in %TEMP%/midas-eeb01-1227.
  Isoliertes Chromium, Loopback-Server nur freigegebene Webassets,
  synthetische Session, PIN, Uhr und abgefangene Requests, keine Geräte.
  Bei Drift eigene Deltas gegen before/ einzeln zurücknehmen.
  S5 G-CR nur für geprüfte Quell- und Testdeltas, keine fremden Diffs.

### S1 bis S3

**S1.** `index.html`, `assets/js/main.js`, `assets/js/ui-tabs.js`,
Hub, Guard, Doctor, Charts und Reports nach jedem Rangezugriff durchsuchen.
Je Tab tatsächliche Datenquelle, Projektion, Sortierung, älteste erreichbare
Zeile, serverseitige Grenzen, Offlinepfad und Sperrung skizzieren.
`app/supabase/api/{select,vitals,system-comments,trendpilot}.js` und
`app/supabase/index.js` samt Importversionen prüfen. Für Training SQL26,
`activity-consumer*.js` und `doctor/activity-consumer-view.js` abgleichen.
Widersprüche mit HCR-007/016/031 auflösen. Unklare Auslassungen sperren S2.

**S2.** An synthetischen Beispielen folgende Zielverträge fixieren.

1. Einzelwerte vollständig ohne Zeitraumfelder. Für **Verlauf** und
   **Export JSON** je Aktion den Zeitraum sichtbar anbieten, editierbar,
   einmalig aus gültiger Berichtsperiode vorbesetzt, sonst heute minus
   90 Kalendertage bis heute in Wien (91 Tage inklusive beider Grenzen).
   Nur gültige Tage,
   höchstens 400, keine Zukunft. Kein stiller Download oder Bericht.
   Ein offenes Diagramm behält sein Intervall. Abbruch tut nichts.
   Der Hub-Shortcut bleibt direkt nutzbar. `Neuer Bericht` behält seine
   eigenen Felder, Vorschlag ab gültigem Berichtsende, sonst gleicher
   Fallback. Bei zu altem Bericht gültige Auswahl verlangen.
2. Erster Seitenabruf beim Öffnen, nur aktiver Tab und benötigte Hinweise.
   Neueste Tage zuerst. Je Tab eigene Position und Fortschritt, nächste
   Seite beim Scrollen und gleichwertige Schaltfläche für Tastatur oder
   fehlende Scrollhöhe. Karten vollständig gruppieren. Erst bestätigtes
   Quellenende beendet die Liste. Lücken, Teilfehler und Offline ausdrücklich
   unterscheiden. Bestehende zulässige lokale Teilsicht als solche markieren.
3. Pro Quelle stabile Ordnung und Fortsetzung mit eindeutigem Tie-Break.
   Tagesgruppen über Seitengrenzen vollständig zusammensetzen. BP und
   Tagesnotizen gemeinsam erreichbar halten, auch reine Notiztage. Für
   jede Zeile Typ, stabile ID und bei BP Kontext getrennt mitführen.
   Stabile Cursor anstelle bloßer Zeilennummern verwenden, gleiche IDs
   nicht doppelt anzeigen. Kleine Antworten allein beweisen kein Ende.
   Fehlender Fortschritt führt zum sichtbaren Fehler statt zur Schleife.
   Bei geänderter Sortierung ab gültigem Anker nachladen. Späte Antworten bei
   Tabwechsel, neuer Anfrage, Schließen, Sperre oder Logout verwerfen.
4. V1/V2 in disjunkten Wiener Fenstern bis heute lesen, per `source + id`
   trennen. Älteste belegte Grenze pro Quelle bzw. nächsten belegten Tag
   sicher bestimmen. Ein leeres Fenster beendet keine ältere Historie.
   Bei bestätigtem Mengenlimit Fenster verkleinern. Ein auch für einen Tag
   nicht auflösbares Limit als Fehler zeigen und vor Abnahme beheben.
   Keine erfundenen Summen über teilweise geladene Fenster.
   Trendpilot je ID einmal mit vollständigem Originalfenster, eigenen Seiten
   und bestehender Bestätigung/Löschung. Keine stillen Lücken am Monatswechsel.

**S3.** P1 bei falscher Untergrenze, fehlenden Tagen, mehrfachen Anfragen
oder Leere statt Fehler. F01 und HCR-038–041 decken den Weg ab.
P0 bei Daten nach Nutzerwechsel oder neu erreichbarer Tageslöschung.
In beiden Fällen blockieren, bis der kleinste sichere Weg feststeht.

### S4R und S4

S4R gleicht S1–S3 gegen den Iststand ab. Liste aller betroffenen
`#from/#to`-Consumer, sichere Quellgrenzen, Schlüssel und API-Limits,
K1–K3 sowie Testisolierung belegen. Bestehende autorisierte Leser bevorzugen.
Falls nur eine neue SQL-Lesefunktion älteste Daten sicher erschließt,
vorher K4, [Backend](../../backend/README.md), [RB-004](../qa/runbooks/supabase-sql-cutover.md),
Dateipaar, Rechte, [BS-006–008/010](../qa/backend-supabase.md), lokalen
Nachweis und Rückweg in S2–S4R und S4.2 nachführen. Keine stillen Grants.
Preimages und Testdateien einschließlich
[aktueller Isolation](../../tools/activity-current-isolation.contract.test.mjs)
festlegen. Erst nach Briefing und datiertem Freeze mit S4.1 beginnen.

- **S4.1 · DONE · 27.12.2026 · Consumerreview, EV-L-01/Period.** Am Iststand aus S1 Datumsverbraucher in Doctor,
  Charts, Guard, Hub, `assets/js/main.js` und `index.html` zuerst umstellen.
  URL-Erzeugung für beide Grenzen der betroffenen Leser reparieren.
  Geteilte Helfer nur mit Prüfung der anderen Filterformen ändern.
  HCR-038 und HCR-006. Bei Abweichung die zusammengehörigen Aufrufer
  zurücknehmen. Erst bei unabhängigen Aktionen die Felder entfernen.
- **S4.2 · DONE · 27.12.2026 · Consumerreview EV-L-01/HCR-039–041 und CORE-014.** Doctor und Leser aus S1, `app/styles/doctor.css`,
  Activity-Ansicht und Ladepfad mit `service-worker.js`. Zuerst eine echte
  BP-Karte im vorhandenen Panel mit dem Ausgangszustand vergleichen,
  dann alle vier Tabs und Trendpilot nach S2. Scrollwurzel ist der tatsächlich
  scrollende Container. Konsistente Position nach Nachladen und Retry.
  Den alten Inline-Zeitraum mitsamt Listenern entfernen. Fallbacks müssen
  unabhängig funktionieren. [T-ACT-R13-03][acttest] bindet noch den alten
  Range-Aufruf und die V1-Tageslöschung. Aktuelle Gegenprobe für den neuen
  Lesepfad und die gesperrte Aktion vorsehen, historische v24-Belege erhalten.
  HCR-039–041 und CORE-003/004/009/014. Bei fehlerhafter Abdeckung keine
  Teilansicht als vollständig markieren. Auf S4.1 zurück, soweit konsistent,
  sonst gesamte W1a-Oberfläche zurücknehmen.

### S5 · Historie und Zeiträume

[Prüfplan und Evidence][ev] mit EV-B-01, EV-L-01, EV-CR-01 und
EV-R-01. HCR-038–041 PASS im isolierten Browser vor F16, siehe [Evidence](EEB-Evidence%20%28DONE%29.md#ev-l-01). Vorhandene [HCR-006/007/016/037][hcr],
[CORE-003/004/009/014][core] und [PT-016](../qa/push-trendpilot.md) im
betroffenen Umfang nach [QA][qa] abgleichen. R13-Export V3 als geltenden
Vertrag gegenüber älteren Testtexten sichern. Native Gesamtprüfung und
CodeRabbit erst nach lokaler Matrix. Pflichtlücke hält S5 offen.

Die kanonischen Testfälle [HCR-038 bis HCR-041](../qa/health-capture-reports.md#hcr-038---verlauf-und-export-sind-von-den-einzelwerten-unabhängig)
stehen in der Fachsuite. Die Ausführungsbelege bleiben in der Evidence.

### S5 · Review und Entscheidung

27.12.2026 · S4.2 Delta- und Consumerreview abgeschlossen. Die bestehende
Training-View reicht aus. Ihr Quelltext und ihr Import bleiben nach dem
Rückbau des Zwischenentwurfs unverändert. Die aktuellen Prüfungen binden
den neuen Reader und die gesperrte Tageslöschung. Kein SQL- oder Grantbedarf
für die geprüften Quellen. Wirkung und Gegenfälle in EV-L-01 und EV-R-01.

27.12.2026 · Nativer Full Review nach lokaler Matrix. D1, D11–13, Guard,
Bericht, Chart, V3, Training, Trendpilot, Ladegraph, Rückweg und abweichende
historische Erwartungen geprüft. F01 und der Sperranteil F03 lokal belegt.
F11–F15 korrigiert und nachgeprüft. Keine offene lokale P0/P1-Regression
im geprüften Umfang. SQL26 bleibt eine harte Grenze. Ein real belegtes
nicht teilbares Tageslimit sperrt die Abnahme und erfordert S2–S4R erneut.
F04 und PRISM R01–03 verbleiben in den vorgesehenen Nachfolgern.

**G-CR erteilt · 27.12.2026 · Owner Stephan im Ausführungschat.** Freigegeben ist der CodeRabbit-Review der
24 Dateien laut EV-CR-01 in einer isolierten lokalen Kopie mit temporärem
Intent-to-add nur für den neuen Prüfhelfer dort. I, bedingtes V nach
begründetem Fix mit Retest im selben Umfang und optionales technisches R
innerhalb der drei CLI-Versuche. Keine Erweiterung auf zusätzliche Dateien.
Übertragung kann nicht lokal rückgängig gemacht werden. Bei nicht sicher
abgrenzbarem Scope kein Versand. Erst nach echter Disposition der
Pflichtprüfung und erforderlichen Retests weiter zu S6.

27.12.2026 · S5 DONE. I und V jeweils 24/24. F16 (Aktualisierung)
und F17 (Offlinebestand) korrigiert, nativ nachgeprüft und zielgerichtet
nachgetestet. [Verifikation und Restgrenzen](EEB-Evidence%20%28DONE%29.md#ev-cr-01--v).
Keine offene Pflichtlücke in EX-01. Keine weitere Reviewrunde.

### S6 · Übergabe

27.12.2026 · README, Doctor, Charts, Reports, Activity, Trendpilot,
Router, Unlock und Supabase Core mit dem lokalen Stand abgeglichen.
HCR-007/016 auf die Rollen und V3 umgestellt, HCR-038–041 in die
[Fachsuite][hcr] übernommen. HCR-031 bleibt historisch. Der bestehende
QA-Index verlinkt weiterhin die Suite. Unveränderte Betriebswege,
Setup, SQL, Backend, Android und gemeinsame Standards benötigen keine
Änderung. AGENTS bleibt geschützt. Kein eigener Changelog-Eintrag für
W1a, der gemeinsame W1-Eintrag gehört zu EX-02.

Finaler Abgleich am 27.12.2026. Modulrollen, Zugriff und Zeitraumgrenzen
stimmen mit dem geprüften Webstand überein. 136 Linkziele einschließlich
Archivverweisen, Pflichtfelder der HCR-Fälle, UTF-8, Whitespace, Status,
Index und Dateiumfang geprüft. Parent und gemeinsame Evidence bleiben aktiv.

## Resume Card

27.12.2026 · S1–S6 einschließlich S4R DONE. Lokaler Abschluss von EX-01.
[EV-POST-01](EEB-Evidence%20%28DONE%29.md#ev-post-01) hält den geprüften Webstand und
die Abnahmegrenzen fest. I und V jeweils vollständig, F16 und F17
nachgeprüft. Kein weiterer Reviewzweck offen. Keine Aktivierung.
[EX-02](EEB-EX-02%20%28DONE%29.md#resume-card) übernimmt diese Vorlieferung.
Rückweg bei Bedarf über den zusammengehörigen Webstand aus EV-B-01
unter Schutz fremder Deltas. Gesamtstatus in [EEB-RW-01](EEB-RW-01%20%28DONE%29.md#resume-card).

[form]: ../../../codex-tools/apps/blueprint/EXECUTION_ROADMAP_TEMPLATE.md
[basis]: EEB-RW-01%20%28DONE%29.md#gemeinsame-auftragsbasis
[g]: EEB-RW-01%20%28DONE%29.md#autorität
[cap]: EEB-RW-01%20%28DONE%29.md#capability-receipt
[ev]: EEB-RW-01%20%28DONE%29.md#nachweise-und-abschluss
[qa]: ../qa/README.md#testfallschema
[hcr]: ../qa/health-capture-reports.md
[core]: ../qa/core-runtime.md

[doctor]: <../modules/Doctor View Module Overview.md>
[chart]: <../modules/Charts Module Overview.md>
[report]: <../modules/Reports Module Overview.md>
[act]: <../modules/Activity Module Overview.md>
[tp]: <../modules/Trendpilot Module Overview.md>
[router]: <../modules/Main Router Flow Overview.md>
[unlock]: <../modules/Unlock Flow Overview.md>
[sql26]: ../../sql/26_Activity_Consumer_Runtime_Activation.sql
[acttest]: ../../app/modules/doctor-stack/doctor/activity-consumer-product.contract.test.js
