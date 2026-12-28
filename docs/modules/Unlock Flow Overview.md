# Unlock Flow - Functional Overview

Kurze Einordnung:
- Zweck: Schutz sensibler Bereiche via Passkey/PIN (Arztansicht, Charts und Ereignisse).
- Rolle innerhalb von MIDAS: Guard-Workflow fuer Doctor/Chart, Pending-Actions nach Unlock.
- Abgrenzung: kein Login/Session-Handling (liegt im Auth-Modul).

Related docs:
- [Bootflow Overview](bootflow overview.md)

---

## 1. Zielsetzung

- Problem: sensible Views nur nach Entsperrung anzeigen.
- Nutzer: Patient (entsperrt) und System (Guard-Status).
- Nicht Ziel: Benutzerverwaltung oder Auth-Login.

---

## 2. Kernkomponenten & Dateien

| Datei | Zweck |
|------|------|
| `app/supabase/auth/guard.js` | Guard-Flow: `requireDoctorUnlock`, `lockUi`, Passkey/PIN |
| `assets/js/main.js` | Pending-Action Handling (`setAuthPendingAfterUnlock`) |
| `app/modules/hub/index.js` | Hub-Ziele für Arztansicht, Verlauf und Ereignisse |
| `assets/js/ui-tabs.js` | Legacy Doctor-Tab Guard |
| `index.html` | Lock-Overlay (`#appLock`) |
| `app/styles/auth.css` | Lock-Overlay Styling |

---

## 3. Datenmodell / Storage

- `authGuardState` (Runtime): `doctorUnlocked`, `pendingAfterUnlock`.
- Kein persistenter Speicher.

---

## 4. Ablauf / Logikfluss

### 4.1 Initialisierung
- Guard registriert Button-Handler im Lock-Overlay.
- `authGuardState` wird bereitgestellt.

### 4.2 User-Trigger
- Doctor/Chart-Button -> `requireDoctorUnlock()`.
- Unlock-Overlay zeigt Passkey/PIN Buttons.

### 4.3 Verarbeitung
- Passkey/PIN Flow setzt `doctorUnlocked`.
- `lockUi(true/false)` sperrt UI waehrend Unlock.
- Nach dem Entsperren öffnet die vorgemerkte Aktion für Verlauf oder Export ab Webstand v35 die Zeitraumwahl. Erst Bestätigen zeichnet oder lädt herunter. Sperren leert den Doctor-Zustand und verwirft ausstehende Anzeigen.
- Im lokalen Webstand v36 schließt auch ein sichtbarer Login bei offener Arztansicht die geschützte Bearbeitung samt Trainingshistorie. Ein modaler Dialog darf die Anmeldung nicht verdecken. Späte Ergebnisse einer früheren Sitzung bleiben gesperrt.

### Hub-Ziele ab dem lokalen Webstand v37

`requireDoctorUnlock({ hub: true, target })` verwirft ein altes Ziel und
liefert die Entscheidung an den wartenden Hub. Das bisherige
`resumeAfterUnlock` bleibt den separaten Altpfaden vorbehalten. Für
[Ereignisse](Medical%20Events%20Module%20Overview.md) öffnet sich so direkt
das eigene Panel. Eine neue Anfrage ersetzt die vorherige. Abbruch,
60 Sekunden Wartezeit oder Identitätsverlust entziehen der Anfrage ihre
Wirkung. Eine neu eingerichtete PIN muss erst bestätigt werden.
Beim Verbergen der Seite mit offener Ereignisanfrage oder offenem
Ereignispanel verwirft der Guard die Freigabe und den Abgleichzustand.

### 4.4 Persistenz
- Keine Persistenz.

---

## 5. UI-Integration

- Lock-Overlay (`#appLock`) mit Passkey/PIN Buttons.
- Hub zeigt Doctor-Panel erst nach Unlock.

---

## 6. Arzt-Ansicht / Read-Only Views

- Doctor-Ansicht ist der Haupteinsatzfall des Unlocks.

---

## 7. Fehler- & Diagnoseverhalten

- `diag.add` bei Unlock-Fehlern.
- Bei fehlendem Guard bleibt die Arztansicht geschlossen.

---

## 8. Events & Integration Points

- Public API / Entry Points: `requireDoctorUnlock`, `lockUi`, `authGuardState`.
- Source of Truth: `authGuardState` (doctorUnlocked, pending).
- Side Effects: blocks UI via `lockUi`, triggers `requestUiRefresh` after unlock.
- Constraints: requires auth session, overlay must be present.
- `requireDoctorUnlock` wird von Hub/Legacy Router genutzt.
- `requestUiRefresh` nach Unlock (Doctor/Chart).

---

## 9. Erweiterungspunkte / Zukunft

- Timeout-Lock.
- Audit-Log fuer Unlocks.

---

## 10. Feature-Flags / Konfiguration

- Keine dedizierten Flags.

---

## 11. Status / Dependencies / Risks

- Status: aktiv.
- Dependencies (hard): Auth Guard, Lock-Overlay, Hub Integration.
- Dependencies (soft): n/a.
- Known issues / risks: fehlendes Overlay -> Bypass; Pending-Action Verlust; UI-Deadlock.
- Backend / SQL / Edge: n/a.

---

## 12. QA-Checkliste

- Doctor/Chart blockt ohne Unlock.
- Passkey/PIN entsperrt und oeffnet Panel.
- Pending-Action wird ausgefuehrt.

---

## 13. Definition of Done

- Unlock-Flow stabil.
- Keine UI-Deadlocks.
- Doku aktuell.

