# ULK-EX-01 – PIN am Mobilgerät einrichten

## Auftrag und Startkarte

28.12.2026, Stephan beauftragt die lokale Korrektur des fehlenden Bestätigungsschritts. R3 wegen Zugriffsschutz. BLUEPRINT / 2026-12-26 / Wirkung, NOMOS-QA / 2026-10-15 / E01, ATLAS / 2026-12-26 / Codex. Eigener Auftrag nach EEB. [Nachweise](ULK-Evidence%20%28DONE%29.md).

## S1 – Bestand und Wirkung

Main c69d635f622d290fce173b894fddfa2b992dd98f, sauber. AGENTS, README, Unlock Flow, Auth, Hub, Supabase Core, Medical Events, Boot und QA ausgewertet. Lokales Chromium, Node und isolierte PWA verfügbar. Der Hub wartet auf den Guard. Nach automatischem Abbruch führt der Button nur zum bisherigen PIN-Feld, sogar bei reinem Passkey. Der neue PIN-Dialog folgt erst nach Nachweis. Android-Anbieter und Verfügbarkeit des konkreten Schlüssels bleiben unbekannt.

## S2 – Ziel und Abnahme

Eigenständiger Bestätigungsschritt, nur vorhandene Methoden, ausdrückliche Passkey-Aktion und verständlicher Abbruch. Keine Passwortabfrage für das Google-Konto. Nach erfolgreicher Bestätigung erreichbare PIN-Eingabe im selben Dialog, Speichern öffnet keine Daten. Bei leerer Konfiguration bleibt die Ersteinrichtung möglich. Kein Austausch ohne Nachweis, kein Reset, keine Änderung an Backend, Geräteprofil, Anmeldedaten oder medizinischer Logik.

## S3 und S4R – Native Vertragsprüfung und Freeze

Risikopfade sind konkurrierende Anfragen, Abbruch, Fokus, verlorener Schlüssel und zwei Guard-Instanzen. Aktuelle Anfrage, 60 Sekunden, Owner, Generation, gespeicherte ID, Benutzerbestätigung und Serialisierung bleiben bindend. Eingaben beim Wechsel leeren. Keine parallelen Fokusfallen. Guard und Ereignis-API müssen denselben Import laden. Umfang laut Preimage in Evidence, dazu diese zwei Dokumente. Freigabe lokal aus Direktauftrag. Externes Review, Gerät, Veröffentlichung und Git-Schreibaktionen bleiben getrennt.

## S4–S6 – Abschluss am 28.12.2026

S4 inklusive Webstand v39 abgeschlossen. S5 lokaler Wirkungsnachweis, natives Full Review und CodeRabbit mit einem korrigierten Hinweis abgeschlossen. S6 Modulverträge, HCR-049 und Unreleased synchronisiert. Auftrag für Commit und Push unmittelbar auf main. Kein weiterer Branch, keine Backendänderung.

Stephan hat nach der Review- und Veröffentlichungsfrage den direkten Abschluss beauftragt. Die persönliche Prüfung am Android-Gerät bleibt offen. Sie ist keine behauptete Abnahme. Nach der Veröffentlichung den Pages-Build und die statischen v39-Assets prüfen. Falls nötig den vorherigen Sperrdialog mit neu versionierten Assets wieder ausliefern. Lokale Schlüssel und PIN-Konfiguration erhalten.
