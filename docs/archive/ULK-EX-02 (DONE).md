# ULK-EX-02 – Erste PIN ohne verfügbaren Passkey

28.12.2026, Fortsetzung des direkten Auftrags zur Android-Sperre, BLUEPRINT / 2026-12-26 / Wirkung, NOMOS-QA / 2026-10-15 / E01, ATLAS / 2026-12-26 / Codex. R3. Ausgangspunkt sauberes main 4b29584. [Evidence](ULK-02-Evidence%20%28DONE%29.md).

S1–S4R nativ geprüft. F36 schützt den Austausch einer vorhandenen PIN. v39 hilft ohne passenden Schlüssel nicht. Einmalige Wiederanmeldung über den bestehenden Google-Weblogin für dasselbe Konto, nur bei hinterlegtem Passkey ohne PIN. Neue verifizierte OAuth-Sitzung, kein Session-Refresh. Keine automatische Freigabe, kein Löschen des Passkeys, keine Änderungen an Backend oder nativer Hülle. Sperrzustand unmittelbar vor dem Schreiben prüfen. Rückweg über v39 mit neuem Worker, lokale Daten erhalten. S4 lokal, S5 fokussierte Browser- und Bindungsprüfung sowie Review vor Auslieferung. S6 Verträge und Abschluss.

S4–S6 am 28.12.2026 abgeschlossen. Direkter Auftrag für main. Mobile Eigenprüfung nach Veröffentlichung offen. Unreleased, Auth, Unlock und HCR-049 aktualisiert.
