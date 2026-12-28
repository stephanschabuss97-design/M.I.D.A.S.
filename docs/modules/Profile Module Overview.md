# Profile Module - Functional Overview

## Laborkorrektur im lokalen Webstand v36

Nach einer Korrektur oder Löschung der jüngsten Laborquelle liest das
Profil den aktuellen Laborstand neu. Nur die jüngste Korrekturabfrage
darf die Anzeige setzen. Fehlt die Stufe, bleibt die Anzeige ohne Wert.
Ein Folgeabgleich aktualisiert abgeleitete Proteinwerte und die
Medikationsanzeige auch bei Fehlern, ohne editierbare Profilentwürfe
zu überschreiben. Er ist keine Speicherung des Formulars.

Kurze Einordnung:
- Zweck: zentrale Pflege persoenlicher Gesundheits- und Kontaktparameter.
- Rolle: liefert Stammdaten, Limits, Hausarztkontakt und read-only Medication-Snapshot.
- Abgrenzung: kein Medical Record, keine Mehrarztverwaltung, keine eigene Notification-Engine.

Related docs:
- [Bootflow Overview](bootflow overview.md)
- [Touchlog Module Overview](Touchlog Module Overview.md)
- [Push Module Overview](Push Module Overview.md)
- [Protein Module Overview](Protein Module Overview.md)

---

## 1. Zielsetzung

- Nutzer pflegen Name, Geburtsdatum, Groesse, Limits und einen Hausarztkontakt einmalig.
- System nutzt die Daten fuer BMI/WHtR, Salz-/Proteinwarnungen und Mail-Shortcuts bei Low-Stock.
- Nicht-Ziel: mehrere Aerzte, strukturierte Medikationsdatenbank oder Arztzugriff auf Profile.

---

## 2. Kernkomponenten & Dateien

| Datei | Zweck |
|------|------|
| `app/modules/profile/index.js` | UI-Bindung, Supabase Sync/Upsert, `profile:changed` Event |
| `app/modules/push/index.js` | eigenstaendiger Push-Service fuer Subscription, Routing-Health und Touchlog-Push-Wartung |
| `app/modules/hub/index.js` | oeffnet Panel via Orbit, konsumiert Snapshot im Assistant |
| `assets/img/Personal_data_v3.png` | dediziertes Profile-Bitmap im Hub; C3-ausdrücklich unverändertes, ownerfreigegebenes Asset |
| `app/modules/intake-stack/medication/index.js` | liefert Tagesliste (`loadMedicationForDay`) fuer den Medication-Snapshot |
| `app/styles/hub.css` | Formular- und Card-Styling |
| `sql/10_User_Profile_Ext.sql` | Tabelle plus aktive Profilfelder inklusive Hausarztfelder; provisioniert keine Legacy-Medikation mehr |
| `sql/15_Push_Subscriptions.sql` | Push-Subscriptions, Remote-Health und Delivery-State |
| `docs/qa/health-capture-reports.md` | Profil-QA (`HCR-012`, `HCR-013`) |

---

## 3. Datenmodell / Storage

- Tabelle `public.user_profile` (`user_id` als PK/FK auf `auth.users`).
- Aktive Spalten: `full_name`, `birth_date`, `height_cm`, `is_smoker`, `lifestyle_note`, `salt_limit_g`, `protein_target_min/max`, `primary_doctor_name`, `primary_doctor_email`, `updated_at`.
- Die produktiv noch vorhandene Spalte `user_profile.medications` ist nur eine
  ungenutzte Kompatibilitaetsspalte fuer alte Clients. Fresh-Setups legen sie
  nicht mehr an; Profilcode liest oder schreibt sie nicht.
- Constraints: Height-Check, `updated_at` Trigger.
- RLS: select/insert/update/delete nur fuer `auth.uid()`.
- Keine Soft Deletes; Upsert ersetzt den Datensatz.

---

## 4. Ablauf / Logikfluss

### 4.1 Initialisierung
- Modul laedt beim DOM Ready.
- `ensureRefs()` cached Formelemente.
- Wartet auf `supabase:ready`, dann `syncProfile({ reason: 'init' })`.
- Initialisiert keine Push-Subscription und keinen Push-Routing-Status.
- Push-Subscription, Remote-Health und Diagnosefelder gehoeren zu `AppModules.push`.

### 4.2 User-Trigger
- Buttons `profileSaveBtn`, `profileRefreshBtn`.
- Input-Aenderungen bleiben lokal bis Save.

### 4.3 Verarbeitung
- `extractFormPayload()` trimmt Strings und parst Zahlen; Medikation ist kein
  editierbarer oder persistierter Bestandteil des Profil-Payloads.
- `profileDoctorEmail` nutzt native HTML5-Validation.
- CKD-Abzeichen kommt aus `loadLatestLabSnapshot()` und bleibt read-only.
- Medication-Snapshot: `AppModules.medication.loadMedicationForDay(today)` liefert aktive Medikamente und wird als lesbare Plan-Zusammenfassung gerendert.
- Der Snapshot unterscheidet `loading`, erfolgreiche Leere, erfolgreiche Daten
  und `error`. Nur erfolgreiche Leere wird als `Keine aktiven Medikamente`
  dargestellt; ein Fehler wird neutral als nicht verfuegbar angezeigt.
- Kein Push-Routing im Profil; Kontext-/Diagnosefelder wie `endpoint_hash`, `client_context`, `client_display_mode`, `client_platform`, `client_browser`, `client_label` und `last_diagnostic_*` werden vom Push-Service fuer die Touchlog-Wartung geliefert.

### 4.4 Persistenz
- Save: `supabase.from('user_profile').upsert({ ...payload, user_id }, { onConflict: 'user_id' })`.
- Select: `.maybeSingle()`.
- Nach erfolgreichem Save/Sync wird State aktualisiert, Overview gerendert und `profile:changed` gefeuert.
- Profil-Save enthaelt kein Feld `medications`.
- Der Medication-Snapshot wird nicht separat im Profil gespeichert; einzige
  aktive Quelle bleibt das strukturierte Medication-Modul.
- Push-Opt-in/-Opt-out wird sichtbar ueber den Touchlog ausgeloest und laeuft ueber `AppModules.push`; Profile besitzt keine Push-Service-API mehr.

---

## 5. UI-Integration

- Panel `#hubProfilePanel` im Hub.
- Der Profile-Einstieg verwendet ausschließlich das dedizierte
  `assets/img/Personal_data_v3.png`. Das fruehere Profilmotiv wurde bytegleich
  als eigenes Activity-Asset kopiert und wird nicht mehr als Profile-Identitaet
  verwendet.
- Formularfelder:
  - `profileFullName`, `profileBirthDate`, `profileHeight`
  - `profileCkdBadge` (read-only aus Lab-Snapshot)
  - `profileMedications` (Textarea, read-only)
  - `profileDoctorName`, `profileDoctorEmail`
  - Limits und Lifestyle-Felder
- Medication-Snapshot zeigt aktive Medikamente mit lesbarer Plan-Zusammenfassung aus `slots[]`, optional `mit Mahlzeit` und Restbestand.
- Keine sichtbare Push-Section im Profil.
- Keine Push-Buttons im Profil.
- Kein Profil-Push-Kurzstatus und keine Push-Health-Details im Profil.
- Sichtbare Push-Wartung gehoert in den Touchlog.
- Keine Dev-Toggles im Profil.

---

## 6. Arzt-Ansicht / Read-Only Views

- Keine separate Arztoberflaeche.
- Downstream-Module lesen Hausarztname/E-Mail fuer Mailto-Links bei Low-Stock.
- CKD-Abzeichen und Medication-Snapshot sind read-only.

---

## 7. Fehler- & Diagnoseverhalten

- Save-/Sync-Fehler loggen `[profile] save failed` bzw. `[profile] sync failed`.
- Push-Fehler und Push-Health-Texte gehoeren zum Push-Service und zur Touchlog-Wartung, nicht zum Profil.
- Lokale Push-Suppression wird nicht im Profil entschieden.
- Formular wird waehrend Requests disabled.
- Fehlender Supabase-Client fuehrt zu einem klaren Fehler.
- Ohne Profil-Datensatz zeigt die Overview einen leeren Initialzustand.

---

## 8. Events & Integration Points

- Public API / Entry Points: `AppModules.profile.sync`, `AppModules.profile.getData`, `profileSaveBtn`, `profileRefreshBtn`.
- Push-Konsum laeuft ueber `AppModules.push`; direkte Profile-Push-Abhaengigkeiten sind nicht mehr Zielzustand.
- Source of Truth: `user_profile` fuer Profilstammdaten, Lab-Snapshot fuer das
  CKD-Abzeichen und der strukturierte Medication-Snapshot fuer Medikation.
- `AppModules.profile.getData()` projiziert Medikation nur bei einem
  erfolgreichen aktuellen Medication-Read. Bei Lade- oder Fehlerzustand wird
  die Eigenschaft ausgelassen, damit Assistant und Vision keinen veralteten
  Legacy- oder Snapshot-Fallback erhalten.
- Side Effects: `profile:changed`, Updates fuer Assistant, Charts und Medication-Low-Stock.
- Konsumenten:
  - Charts
  - Assistant
  - Medication Low-Stock / Mailto

---

## 9. Erweiterungspunkte / Zukunft

- Zusaetzliche Felder wie Blutdruckziel oder Allergien.
- Staerker serverseitige Validation.
- Snapshot-Caching und Offline-Fallback.
- Keine Push-Service-Erweiterungen im Profil; Push-Erweiterungen gehoeren zu `AppModules.push` und zur Touchlog-Wartung.

---

## 10. Feature-Flags / Konfiguration

- Keine Flags; Modul immer aktiv sobald der Hub geladen wird.
- Debug ueber `diag.add`.

---

## 11. Status / Dependencies / Risks

- Status: aktiv.
- Dependencies (hard): `user_profile`, Supabase Client, Medication-Snapshot, Lab-Snapshot.
- Dependencies (soft): Assistant-Kontext.
- Known issues / risks: leeres Profil, temporaer nicht verfuegbarer
  Medication-Snapshot, ungueltige Mail blockt Save. Die physische Legacy-
  Spalte bleibt bis zu einem separaten Client-Rollout-/Drop-Gate bestehen.
- Push-Health-Risiken sind im Push Module Overview dokumentiert.
- Asset-Risiko: Profile- und Activity-Identitaet duerfen nicht erneut auf
  dieselbe Datei zusammengeführt werden; `Personal_data_v3.png` bleibt
  gestalterisch und bytegleich unverändert.
- Backend / SQL / Edge: `sql/10_User_Profile_Ext.sql`.

---

## 12. QA-Checkliste

- Save und Refresh mit und ohne vorhandenes Profil.
- HTML5-Mailvalidierung schlaegt korrekt an.
- `profile:changed` feuert nach Save; Charts und Assistant reagieren.
- Low-Stock Box aktualisiert Arztkontakt nach Profil-Update.
- Medication-Snapshot zeigt `1x` und `>1x` Medikation mit lesbarer Plan-Zusammenfassung.
- Erfolgreiche Leere, Laden und Medication-Read-Fehler bleiben sichtbar
  unterscheidbar; Save schreibt keine Legacy-Medikation.
- Profil zeigt keine sichtbare Push-Section, keine Push-Buttons und keinen Push-Kurzstatus.
- Keine Profile-Push-API fuer Opt-in, Opt-out, Routing-Health oder lokale Suppression.
- Profile zeigt das dedizierte `Personal_data_v3.png`; Activity verwendet die
  bytegleiche Kopie des frueheren Profilmotivs als separates Asset.

---

## 13. Definition of Done

- Profilpanel laedt ohne Fehler; Inputs lesen und schreiben Supabase-Daten.
- Keine offenen `diag`-Errors nach Save oder Refresh.
- Hausarztkontakt erscheint im Low-Stock-Modul.
- Profile besitzt eine von Activity getrennte, dedizierte Assetidentitaet.
- Dokumentation, SQL und QA sind aktuell.
