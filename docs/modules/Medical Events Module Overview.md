# Medizinische Ereignisse

Seit dem lokalen Webstand v37 öffnet das goldene Pflaster im
[Hub](Hub%20Module%20Overview.md) ein gemeinsames Formular mit Verlauf.
Stephan kann eine Erkrankung oder Verletzung nachtragen und das Ende
später ergänzen. Gleichzeitige Ereignisse bleiben unabhängige Einträge.

## Schneller Einstieg für die Wartung

| Frage | Einstieg |
| --- | --- |
| Wo öffnet sich die Ansicht? | [Hub](../../app/modules/hub/index.js) über `medical-events`, Panel `hubEventsPanel` in [index.html](../../index.html), [Stile](../../app/styles/medical-events.css) |
| Wo werden Formular, Liste und Konflikte gesteuert? | [Modul](../../app/modules/medical-events/index.js) und [API](../../app/supabase/api/medical-events.js) mit `medicalEventError`, `readMedicalEvents` und `writeMedicalEvent` |
| Wo liegt das Original? | [SQL32](../../sql/32_Medical_Events.sql) mit Owner, ID, Titel, Beginn, Ende, persönlicher Relevanz, Version und Zeitstempeln. Keine Diagnose- oder Ursachenspalte. |
| Wo entsteht die Berichtsauswahl? | [SQL33](../../sql/33_Report_Snapshot.sql) nutzt den Zeitraumleser aus SQL32. [Edge](../../backend/supabase/functions/midas-monthly-report/report-sources.ts) validiert, [Reports](Reports%20Module%20Overview.md) stellt dar. |

## Bedienung

| Angabe | Bedeutung |
| --- | --- |
| Erkrankung oder Verletzung | Einzeiliger Klartext, nach dem Trimmen 1 bis 120 Unicode-Codepoints, keine Steuerzeichen oder Zeilenumbrüche |
| Von | Erster Tag, mit heute vorbelegt, auch rückwirkend |
| Bis | Letzter Tag einschließlich, frühestens der Beginn. Leer bedeutet andauernd |
| Persönliche Relevanz | Bewusste Auswahl 1–5. Die Einschätzung stammt von Stephan und hat keine diagnostische Bedeutung |

Beide Daten sind Wiener Kalendertage bis heute. Der Verlauf zeigt den
Zeitraum und die Berichtsvormerkung je Eintrag. „Bearbeiten“ übernimmt
die vier Werte ins Formular. Ein geänderter Beginn bestimmt die neue
Position. Der Löschdialog nennt den ausgewählten Eintrag und erlaubt den
Abbruch. Frühere Angaben können in gespeicherten Berichten erhalten bleiben.
Im lokalen Webstand v38 erklärt das Formular die Wirkung der gewählten Stufe auf neue Berichte.

## Zugriff und Lebensdauer

- Karussell und Quickbar verwenden denselben [PIN-/Passkey-Schutz](Unlock%20Flow%20Overview.md).
  Nur der aktuelle Hub-Auftrag darf nach der Freigabe das Panel öffnen.
  Das [Modul](../../app/modules/medical-events/index.js) prüft den Owner
  erneut. Ohne passende Freigabe erfolgt kein Abruf.
- Schließen bricht die laufende Anfrage ab und räumt Formular, Dialog,
  Verlauf und Listener. Die aktive Ansicht verliert ihre Freigabe auch
  beim Verbergen der Seite. Späte Antworten dürfen keine Ansicht befüllen.
  Bei Sperre, Identitätswechsel und Logout entfällt auch die Abgleich-ID.
- Die [API](../../app/supabase/api/medical-events.js) bindet POST-Aufrufe
  an die bestehende Sitzung. Ereignisse gehören weder in URLs, Logs,
  Telemetrie oder Push noch in lokale Caches oder eine Offlinewarteschlange.
  Die lokale Entsperrung schützt die Oberfläche. Die Datenbank prüft
  unabhängig davon den angemeldeten Eigentümer.

## Schreiben und Rücklesen

[SQL32](../../sql/HOW_TO.md#medizinische-ereignisse-im-lokalen-webstand-v37)
bindet `public.medical_events` an `(user_id, id)`. Die einzige schreibende
RPC `write_medical_event` ermittelt den nicht anonymen Owner selbst.
Bei Anlage erhält die Absicht eine UUID und übergibt keine Version.
Ändern und Löschen verlangen exakt die gelesene Version. Bei Änderungen
bleibt die ID erhalten und die Version wechselt. Ein Konflikt (409)
verlangt einen neuen Vergleich. Es gibt kein blindes Überschreiben.

Nach dem Schreiben liest das Panel die ID und den Verlauf erneut.
Bei ungewissem Ausgang fragt „Speicherstand prüfen“ nur lesend nach.
Schließen kann einen bereits gesendeten Auftrag nicht zurückholen.
Bis zur Klärung einer Anlage bleibt innerhalb derselben Freigabe allein
ihre UUID über das Schließen hinaus im RAM. Nach Sperre oder Neustart
vor einer neuerlichen Eingabe den Verlauf prüfen.

## Lesen für einen Zeitraum

`read_medical_events` läuft mit Nutzerrechten und Owner-RLS.
Ohne Zeitraum liefert sie den Verlauf aller Stufen. Die Einzelabfrage
mit `p_id` ist getrennt von Zeitraum und Seitencursor.

- Für Berichtskandidaten `p_from` und `p_to` gemeinsam als Datum setzen.
  Es gelten Relevanz 4 oder 5, `date_from <= p_to` und
  `date_to IS NULL OR date_to >= p_from`. Ein gemeinsamer Randtag genügt.
  Originaldaten einschließlich offenem Ende erhalten.
- `items` enthält höchstens 20 Zeilen nach `date_from DESC, id DESC`.
  Solange `more` wahr ist, dieselben Grenzen und aus der letzten Zeile
  `date_from` als `p_before` und `id` als `p_cursor` übergeben.
  Abbruch, Fehler oder fehlender Fortschritt belegen keine leere Auswahl.
- Einzelne RPC-Aufrufe teilen keine gemeinsame Datenbanksicht. Eine einzelne
  Version oder `updated_at` belegt weder Löschungen noch die Aktualität
  eines Berichts. Die Browser-API bedient hier nur Verlauf und Einzelabruf.

## Übergabe an den Arztbericht

Ein Ereignis vom 6. bis 9. November gehört zu einem Bericht ab 9. November,
wenn die persönliche Relevanz 4 oder 5 beträgt. Das Dokument zeigt den
6. November als Beginn. Bei fehlendem Ende bleibt der Eintrag als offen
erkennbar. Titel bleiben wörtliche Eigenangaben, auch bei Sonderzeichen.
Die Anzeige leitet weder Ursachen noch medizinische Zusammenhänge ab.

SQL33 liest alle Seiten in einer stabilen Sicht und prüft die Gesamtzahl.
Die geöffnete Liste, ihr Scrollstand und ein geschlossenes Panel spielen
keine Rolle. Stufen 1 bis 3 fehlen auch in Metadaten, Zählung und
Vergleich. Ein Wechsel 3↔4, eine Verschiebung über den Rand oder eine
Löschung kann den geprüften Stand ändern. Eine Änderung 1→2 bleibt ohne
Wirkung. Erst der bestätigte Ersatz ändert den gespeicherten Bericht.
Health Export V3 enthält keine Ereignisse.

## Fehlersuche und Rückweg

- Fehlt ein Eintrag im Verlauf, zuerst Freigabe, Owner, Cursor und bei
  unklarem Write die ID prüfen. Niemals einen fehlenden Read als leeren
  Bestand behandeln oder eine Anlage ohne Abgleich wiederholen.
- Fehlt er nur im Bericht, Datumsgrenzen, Relevanz, Erstellungszeit,
  Standprüfung und SQL33-Seitenfolge prüfen. Kein Titel in Diagnosen.
- [Aktivierung und Rückbau](../../sql/HOW_TO.md#arztbericht-im-lokalen-webstand-v38)
  berücksichtigen die Abhängigkeit SQL33 → SQL32. Ein Bericht ersetzt
  keine [Sicherung der Ereignistabelle](../qa/runbooks/midas-minimal-recovery.md).
- [HCR-048–052](../qa/health-capture-reports.md#medizinische-ereignisse)
  decken die Verwaltung ab, [HCR-053–058](../qa/health-capture-reports.md#arztbericht-und-integration)
  die Übergabe, Standprüfung, Abgrenzung des Exports und Bedienwirkung.
