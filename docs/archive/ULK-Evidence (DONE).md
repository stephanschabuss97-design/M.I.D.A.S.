# ULK – Nachweise

28.12.2026, [ULK-EX-01](ULK-EX-01%20%28DONE%29.md). S1–S4R lokal. Unter `%LOCALAPPDATA%\MIDAS-EEB\Unlock-20261228` liegen 14 bytegeprüfte Originale in `pre`. SHA-256 von `pre.txt` ist `44f2125cb2105c0be408cb4eb82d5921d6146d90f378d80fbbe110be75f22d90`. HEAD siehe Execution. Index unverändert.

Vorher in frischem Chromium mit Touch bei 360 × 640, Loopback, synthetischer Sitzung und abgebrochenem WebAuthn-Testdouble ohne PIN. Arztansicht → PIN setzen/ändern. Titel und Fokus unverändert, weiterhin eine einzige automatische Anfrage, nur Hinweis unten. Bild `before360.png`. Keine Aussage über die Schlüssel auf einem realen Gerät.

## S4 und S5 lokal am 28.12.2026

Prüfstand v39 nach `review.txt` mit SHA-256 `cff79828f0d6be5d62953eb901a2106fe1ee25cec386a67953d8db9145de1d8e`. 14 Dateien, neun Webdateien und fünf direkte Test- und Werkzeugbindungen. Die beiden ULK-Dokumente bleiben beim lokalen Prozess. Alle Prüfungen isoliert, ohne produktive Sitzung, echte Schlüssel oder Gesundheitsdaten. Keine Freigabe für Geräte oder Veröffentlichung.

- ULK-01 PASS. HCR-049 Teilpfad Quickbar → Arztansicht, isolierte PWA, `probe-run.cjs` mit und ohne `wide`. 360 × 640 Touch und 1200 × 880 Desktop. PIN einrichten zeigt eigenen Bestätigungsschritt ohne leeres Alt-PIN-Feld. Abbruch und falsche ID gesperrt, passende ID öffnet genau die PIN-Eingabe. Dreistellige Eingabe abgelehnt, vierstellige speicherbar, auch bei auf 320 × 260 reduziertem Sichtbereich. Erst eigene Entsperrung öffnet sichtbare Arztansicht. Bilder `confirm360.png`, `retry360.png`, `new360.png`, `saved360.png`.
- ULK-02 PASS. Dieselben Profile mit leerer Konfiguration, bisheriger PIN, unzugänglichem Passkey und verspätetem Nachweis. Escape, Abbruch und Invalidierung verwerfen die Eingabe. Änderung verlangt bisherigen Nachweis, alte PIN danach unwirksam. Keine Freigabe durch verspätete Antwort. Keine externen Requests oder Seitenfehler im Test.
- ULK-03 PASS. `virtual-run.cjs` mit Chromium und virtuellem CTAP2-Plattformauthentifikator auf localhost. Browser-WebAuthn registriert einen synthetischen Schlüssel. Bestätigung mit diesem Schlüssel zeigt das Formular. Speichern bleibt gesperrt, separater Passkey-Aufruf öffnet die Arztansicht. Kein Beleg für den Android-Anbieter, Hardware, Bildschirmtastatur oder das persönliche Gerät.
- ULK-04 PASS. Sieben ausgewählte Worker-, R8-, R13- und R14-Verträge in `check.txt`. Isolierte Mutation v39 auf v40 zusätzlich mit `ACTIVITY_V2_R13_ISOLATION_WORKER_VERSION` abgewiesen. Vorhandene v38-Ergänzung in backend/README.md hatte die Schutzprüfung blockiert. Gegen HEAD geprüft und per eigenem Hash gebunden, keine pauschale Ausnahme. JS-Syntax und git diff --check bestanden. Git meldet die bestehende CRLF-Arbeitskopie für auth.css.

Natives Full Review über alle 14 Deltas und direkte Consumer. Eine Guard-Instanz über Fassade und Ereignis-API, ein Fokusbereich für Sperre und Formular, Eingaben bei Schrittwechsel geleert, nur ein laufender Nachweis, unveränderte Identitäts- und Ablaufprüfung. Wiederherstellung der Aktionen auch beim nächsten Öffnen nach abgebrochenem Speichern berücksichtigt. Keine automatische Freigabe durch Setup. Verlorener Schlüssel ohne alternative PIN bleibt gesperrt. Kein neues Wiederherstellungsverfahren. Keine offenen lokalen Blocker.


## Externer Review und Abschluss

28.12.2026, Direktauftrag nach gemeinsamer G-CR- und Veröffentlichungsfrage. Versuch 1, I, CodeRabbit CLI 1.20261221.1 unter Ubuntu, Authstatus geprüft, kostenloser CLI-Kanal. Isolierte lokale Kopie mit abgelöstem HEAD auf c69d635, ohne Remote oder Basiscommit. coderabbit review --agent --uncommitted, Exit 0, complete. Soll und reviewedFiles identisch, alle 14 Dateien aus review.txt. Rohergebnis reviewI.ndjson außerhalb Git. Kein fremdes Staging. Verbrauch I/V/R/C 1/0/0/1, Rest 0/1/1/2.

Ein bestätigter Minor-Befund. Bei erneuter Passkey-Einrichtung versprach der Hinweis eine PIN. Durch gemeinsame, korrekte Aufforderung für beide Schritte behoben. Folgeänderung nur Text und zugehöriger Prüfdigest. Kein weiterer externer Lauf erforderlich. Vier unbestätigte Rückfragen lokal geklärt. Das Template enthält Eingabe und Abbruch. Der Fokus wechselt nach Abbruch der automatischen Abfrage in den Dialog. Tab und Umschalt+Tab bleiben in der PIN-Eingabe, nach Escape sind die Aktionen wieder erreichbar. Sowohl Einrichtung als auch Entsperrung waren schon in c69d635 auf 4 bis 10 Stellen begrenzt.

ULK-05 PASS. focus-run.cjs prüfte beide Hinweise, Tastaturfokus, Abbruch und Wechsel zurück, virtuelle WebAuthn-Bestätigung, PIN-Speicherung und separate Entsperrung im finalen Stand. JavaScript-Syntax und verifyWeb bestanden. SHA-256 von final.txt für 14 Dateien a90a372861a94ba5c94ffc083cce343f0beca7f2bb9def65c53552790a01f77f. Persönliches Gerät NOT_RUN. Keine Aussage zur Verfügbarkeit eines konkreten privaten Schlüssels.
