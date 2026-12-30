# Physical iPhone acceptance — MGS private beta
Prepared 2026-12-30. Status: NOT RUN. This is a software usability and data-integrity test, not medical-gas installation, inspection, code compliance or verification approval.

Candidate: `6836b253854a8715f6868e1504f7106f0cd57484`. See [deployment runbook](phone-beta-deployment.md) and [same-revision QA](https://github.com/roofandlawn/MGS/actions/runs/51627453618). Controls below were checked against the candidate HTML and bundle generator, not a live iPhone.

## Before starting
- Owner retains the candidate bundle and verifies its SHA-256 manifest.
- Owner deploys harmless access probe first and completes all anonymous, allowlisted, non-allowlisted and production-host checks in the runbook. After deploying the actual bundle, repeat access and header checks before inviting the tester. No MGS files on production or public alternative hostnames.
- Use a dedicated protected HTTPS origin. Use ordinary Safari, not Private Browsing, for local storage checks. Use only fictional records; no real facility, patient, photo, contact, password or access token.
- Record candidate SHA, iPhone model, iOS version, browser, date, and deployment identifier privately. Do not post the live URL, identity, screenshots, or completed evidence to this public repo.
- Each row is PASS, FAIL or NOT RUN; do not assume results. Any required FAIL or NOT RUN prevents release approval.

## Fixture (fictional)
Project A: MGS DEMO A; facility: TRAINING ONLY; location: DEMO LEVEL 2; NFPA 99 edition: 2024. Project B: MGS DEMO B; edition: Not confirmed. No real project details.
Alarm A: Area alarm; location DEMO ROOM A; serves Oxygen / medical air; status Needs attention. Leave equipment identification/documentation unconfirmed.
Correction: DEMO ONLY — obtain fictional point schedule; recorder DEMO; status Correction recorded — awaiting recheck. Never use the record as an instruction to wire equipment.
Handoff: project number DEMO-001, company DEMO CONTRACTOR, drawing set DEMO DRAWING SET. Leave actual verification report ID blank.

## Required physical device checks
| ID | Action | Expected result | Result |
|---|---|---|---|
| IOS-01 | Open protected /beta-start.html in Safari; authenticate as authorized tester. | Medical Gas Systems landing, fictional-only warning, cloud sync unavailable; four primary links open. No unexpected login loop. | NOT RUN |
| IOS-02 | Code reference / learning: search Area Alarm; tap matching item; clear search; try medical air. | Relevant details display; search resets; edition label visible; reference and explanatory material distinguishable. Record any broken link. | NOT RUN |
| IOS-03 | Systems & drawings: select Oxygen, Medical air and Medical-surgical vacuum; tap a component on each available path. | System changes; component details respond; diagrams and labels remain readable, without unusable clipping. | NOT RUN |
| IOS-04 | My projects / turnover: + New project, enter A and B fixture. Select each. | Both remain separate; A shows its 2024 basis; B remains unconfirmed (not represented as confirmed). | NOT RUN |
| IOS-05 | A > Alarms > + Add alarm; save Alarm A; open equipment record; leave required identifiers unconfirmed. Record a foreman correction/recheck on an applicable flagged issue if available. | Alarm saved; unresolved documentation remains flagged; note saved without clearing verification or compliance status. If no correction control is reachable, record FAIL and steps. | NOT RUN |
| IOS-06 | Testing / documentation: select A; choose role views; open Alarms verification card; mark one synthetic readiness checkbox. Switch to B, then back to A. | Role view and test detail open; B does not inherit A's selection; A retains it. Readiness is not a verifier signoff. | NOT RUN |
| IOS-07 | Reload Safari; revisit A and B and the alarm/correction/readiness screens. Close and reopen ordinary Safari; repeat. | Saved fictional entries retained on same origin; no cross-project leakage. Record login renewal separately. | NOT RUN |
| IOS-08 | Testing > Handoff Summary; select A; enter fixture handoff details, Save closeout details, then Print / Save PDF. | A's identifiers and readiness visible, no B details; output legible, no clipped essential text, no claim of verified system. Inspect preview or saved fictional PDF. | NOT RUN |
| IOS-09 | Repeat navigation and form entry in portrait/landscape; open keyboard and scroll to Save/Cancel. | Buttons reachable, no obscured required fields, no destructive action without user intent. | NOT RUN |
| IOS-10 | Owner checks authenticated response CSP, no-store headers, disabled sync, no external analytics/database requests using browser tools; cross-check with hosted gate. | No external app data connections; security and local-only guard remain in place. | NOT RUN |

## Optional follow-up
IOS-11: Safari Share > Add to Home Screen, if available, then open shortcut and repeat login/navigation/save checks. Record whether storage is shared or separate; do not assume it. If not supported, retain Safari-only workflow. Offline launch is not a release promise; record behavior without relying on cached access.

## Evidence / defect record (private copy only)
For each failure record ID, actual vs expected, exact reproduction steps, device/orientation, severity, and a sanitized screenshot if appropriate. P0: access bypass, disclosure, cross-project data leakage, false verification status. P1: lost records, broken key navigation, unusable forms or missing report. P2: minor display issues. Do not invite additional users while any required test is incomplete; correct and re-run affected cases and full software gate on any changed runtime candidate.

At end, remove synthetic records using supported controls or clear website data for the dedicated beta origin (not all Safari data). Delete any synthetic exported PDF if not retained as private test evidence. Note that clearing site data removes local records and may require a new login.

Signoff fields (private): tester, date, candidate SHA, IOS-01–10 results, optional IOS-11 result, defects, decision PASS / HOLD. Technical NFPA 99 content approval is a separate gate; this sheet does not grant it.
