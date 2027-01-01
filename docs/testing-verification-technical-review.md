# Testing & verification technical review — 2026-12-19

Status: PENDING qualified technical review. Companion to [technical review worksheets](technical-review-worksheets.md). Scope: NFPA 99-2024 Chapter 5, §5.1.12 candidate locators; not an approved test procedure, acceptance certificate or authorization to work on an active system.

## Reviewed source snapshot

- [testing.js](../testing.js), blob ff29015f2cb41d743f42e60500e3aecf4ce632d1: roles, four stages, five verification cards, six readiness keys.
- [testing.html](../testing.html), blob c22efed5b37bff0d03092b39e4c05ace1b2ea447: visible workflow, checklist, disclaimer.
- [readiness-evidence.js](../readiness-evidence.js): local notes, dates and document references.

## Review queue

All locators are preliminary until checked against the authorized edition, applicable issued amendments and errata, project scope and AHJ requirements. Do not copy code text or numeric test limits into the app from unofficial material.

| ID | Candidate 2024 locator | Review question / proposed action |
| --- | --- | --- |
| TV-01 | 5.1.12.1 | Determine applicability for new, altered, repaired and breached systems; do not infer exemption from project type. |
| TV-02 | 5.1.12.2 | Inventory installer test obligations separately: blowdown, initial pressure, cross-connection, purge, standing pressure and standing vacuum, subject to applicability. |
| TV-03 | 5.1.12.2.6–.7; 5.1.12.3.2 | Distinguish initial pressure and standing-test witness requirements, including differences for pressure and vacuum services. Capture actual witness documentation. |
| TV-04 | 5.1.12.3 | Correct the four-stage illustration: pre-concealment inspection and required witnessing are construction hold points, not a single activity following every installer test. |
| TV-05 | 5.1.12.4.1 | Check verifier qualification, contractor independence and completion prerequisites; distinguish 6030 from cryogenic 6035 scope and permitted organizational arrangements. |
| TV-06 | 5.1.12.2.4/.6 and 5.1.12.4.2–.3 | Distinguish similarly named installer and verifier tests with separate IDs and records. Never reuse a result across roles. |
| TV-07 | 5.1.12.4.4–.8 | Existing preview omits valve testing and piping purity; assess completeness and sequencing of valve, alarm, purge, particulate and purity cards. |
| TV-08 | 5.1.12.4.9–.14 | Review missing topics: tie-in, flow/pressure performance, gas concentration, compressor air quality, identification and source function. Route service-specific conditions to qualified review. |
| TV-09 | 5.1.12.1; 5.1.14.7 | Confirm evidence retention, responsible parties and documentation needed for each stage. A local reminder or attachment reference is not a signed test record. |
| TV-10 | 5.1.12.1; 5.1.12.4 | Confirm conditions for repairs/alterations and return to use; do not let the software infer operational release or patient-care readiness. |

Suggested review routing: 6010 installer for construction workflow; 6020 inspector and 6030 verifier for witnessing, inspection, independence and verification; 6035 specialist for cryogenic supply; 6060 designer for configuration/scope questions. These are routing suggestions, not legal authority assignments.

## Proposed record contract (not implemented)

Preserve the existing six readiness keys (installerTesting, inspectionWitness, concealedInspection, labelsComplete, systemsReady, documentationReady) and their historical values as reminders only. Add separate versioned records later; never migrate a checked box into a passed test.

- Identity: recordId, projectId, service, zone/assetId, affectedBoundary, scopeType, edition, adoptedCodeBasis, candidateSection, testType, stage.
- Disposition: notStarted / inProgress / recordedPass / recordedFail / notApplicable / needsReview. A recorded outcome is a human assertion, not an app-generated pass; N/A requires scope rationale and qualified review.
- Evidence: performedBy and role, witness when applicable, dates, instrument and calibration reference where applicable, measured results with units, criteria source, report reference, findings and correction/retest linkage.
- Approval: independent verification report reference, reviewer scope, date, and unresolved discrepancies. Keep operational release external to the app; no automatic authorization based on these fields.
- Data integrity: stable project IDs, timestamps and revision history; local save failure must be visible. Use fictional project data during private beta. No patient information.

## Findings and acceptance cases for the next implementation

1. Render installer and verifier standing/cross-connection tests as separate cards and IDs; clicking either cannot mark the other complete.
2. Pre-cover inspection appears as a hold point during construction; required witness records are distinguished from general inspection completion.
3. Add an explicit preview-only / technical review pending label with official NFPA edition link to the existing module. No unsupported code edition falls back to another edition silently.
4. Missing inspection, missing witness, failed test, or unresolved deficiency cannot produce a verified/compliant label. Six of six readiness checks only means six reminders checked. Handoff export retains that distinction.
5. Unknown repair or tie-in scope remains needsReview; bulk cryogenic equipment cannot silently follow the standard 6030 pathway.
6. No cross-project evidence: enter a note on project A, switch to project B within the debounce interval, and assert that B is unchanged and A receives only the intended edit (or a clear unsaved warning). Source inspection shows scheduleSave defers a call to saveEvidence which resolves selected() at execution time, rather than capturing the originating project. This is a potential record-integrity defect, not yet reproduced.
7. Simulate localStorage quota/write failure. No per-item success text may be shown for a failed save; inspect saveProjectState and updateItemUi interaction. Test reset, reload and cross-project selection as well.
8. Test 320/390px widths in Chromium and WebKit and physical iPhone; include accessible keyboard focus and export wording. No real clinical records in tests.

## Evidence / signoff template (duplicate per claim)

- Review ID, exact source/line and commit:
- Authorized edition, precise subsection, source date:
- TIA/errata checked and disposition:
- Service, risk category, scope and AHJ basis:
- Original claim and proposed correction:
- Reviewer qualifications/scope and date:
- Independent review and date:
- Resolution commit and regression evidence:
- Disposition: PENDING / REVISE / ACCEPTED / NOT APPLICABLE (reason required).

## Sources checked 2026-12-19

- [NFPA 99 edition selector](https://www.nfpa.org/codes-and-standards/nfpa-99-standard-development/99) — official index currently lists 2027; retain 2024 baseline.
- [NFPA free access](https://www.nfpa.org/customer-support/how-can-i-access-nfpa-codes-and-standards-for-free) — select 2024 and authenticate to review the official text.
- [NFPA amendment/errata index](https://www.nfpa.org/for-professionals/codes-and-standards/standards-development/tias-errata-and-fis).
- [ASSE professional qualification standards](https://asse-plumbing.org/standards/professional-qualifications-standards/) — official Series 6000-2024 role list.
- [Public secondary 2024 text index](https://studylib.net/doc/29028935/nfpa-99-2024) — locator discovery only; not relied on for final approval.

All ten review items remain pending; authenticated official-text review and qualified signoff are outstanding. No runtime, database or deployment changes in this documentation step.
