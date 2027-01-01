# MGS technical reference audit — first release register

Prepared 2026-12-15. Baseline: the phone-beta candidate commit `7681f756abe665bb5e5ba9e8bce8321953acdf54`. Inventory extracted from its `reference-data.js` (13 entries; blob `c916f2d429de12d75bf5068ce1a2fcf71dd588b9`). This is a review register, not a validation or approval of the listed section numbers or app guidance.

## Edition and authoritative source

- Retain NFPA 99 **2024** as the selected development baseline. As of 2026-12-15, the [official NFPA 99 edition page](https://www.nfpa.org/codes-and-standards/nfpa-99-standard-development/99) identifies 2027 as current. Do not silently migrate or apply 2027 to projects adopting another edition.
- Select the exact edition in NFPA's edition menu and use [official free access](https://www.nfpa.org/customer-support/how-can-i-access-nfpa-codes-and-standards-for-free) or an authorized NFPA LiNK/printed copy. The final adopted text and applicable issued amendments, errata, jurisdictional amendments and AHJ requirements are the review basis. [NFPA amendments and errata index](https://www.nfpa.org/for-professionals/codes-and-standards/standards-development/tias-errata-and-fis).
- Current app source notes point to development documents; the edition mapping also includes a third-party copy and an industry article. Treat these only as discovery/corroboration, not final code authority. Replace unofficial links with official edition entry points after review; do not reproduce protected text.
- No authenticated final-edition reading or qualified human signoff was performed in preparing this register. Every row remains pending.

## A. Inventory and review order

P1 = initial life-safety-sensitive review batch; P2 = remaining library batch. Every row is required before public release. The numbers below are the **existing app locators**, not newly verified citations.

| Component ID | Existing 2024 locator(s) | Priority | Specific review question | Status |
| --- | --- | --- | --- | --- |
| source-valve | 5.1.4.2 | P2 | Applicability by service, isolation boundaries, source configurations and identification. | Pending |
| main-line-valve | 5.1.4.3 | P2 | Building entry, applicable exceptions, relationship to source and alarm monitoring. | Pending |
| riser-valve | 5.1.4.4 | P2 | Riser and branch distinctions, scope and exceptions. | Pending |
| service-valve | 5.1.4.5 | P2 | Lateral isolation and renovation boundaries; do not imply shutdown authorization. | Pending |
| zone-valve | 5.1.4.6, 5.1.8.2.2, 5.1.9.4.4 | P1 | Space classification, access, identification, served area, indication and alarm sensor relationship; confirm every cross-reference. | Pending |
| master-alarm | 5.1.9.2 | P1 | Initiating devices, locations, signals and service-specific applicability. | Pending |
| area-alarm | 5.1.9.4 | P1 | Room category, anesthetizing vs other spaces, sensing side, group/branch restrictions and signaling; compare 2018 separately. | Pending |
| cylinder-manifold | 5.1.3.5.10 | P1 | Specific manifold type, gas applicability, redundancy/changeover and reserve assumptions; verify narrow locator covers the explanation. | Pending |
| medical-air-source | 5.1.3.6 | P1 | Source configurations, intake, treatment, monitoring and alarm distinctions. | Pending |
| vacuum-source | 5.1.3.7 | P1 | Source redundancy, exhaust, control and alarm distinctions; confirm terminology. | Pending |
| wagd-source | 5.1.3.8 | P1 | Permitted source configurations, dedicated vs shared equipment and service distinctions. | Pending |
| station-outlet | 5.1.5 | P2 | Service specificity, identification, connection and verification; do not imply every connector style is interchangeable. | Pending |
| station-inlet | 5.1.5 | P2 | Vacuum vs WAGD connection, identification and verification boundaries. | Pending |

## B. First reviewer work package: zone valves and area alarms

Source files at the candidate commit:
- [Base library](https://github.com/roofandlawn/MGS/blob/7681f756abe665bb5e5ba9e8bce8321953acdf54/reference-data.js)
- [Edition locator mapping](https://github.com/roofandlawn/MGS/blob/7681f756abe665bb5e5ba9e8bce8321953acdf54/reference-edition-map.js)
- [Sensor placement illustrations](https://github.com/roofandlawn/MGS/blob/7681f756abe665bb5e5ba9e8bce8321953acdf54/reference-sensor-placement.js)
- [Topology illustrations](https://github.com/roofandlawn/MGS/blob/7681f756abe665bb5e5ba9e8bce8321953acdf54/reference-topology.js)
- [Manufacturer document selector](https://github.com/roofandlawn/MGS/blob/7681f756abe665bb5e5ba9e8bce8321953acdf54/reference-alarm-interface.js)

1. Independently check every displayed zone-valve and area-alarm locator in the final 2024 edition, including relevant amendments. Check the displayed 2018 headings and explanations against the separate final 2018 edition; do not assume matching section numbers imply matching requirements.
2. Review the diagrams and accompanying explanations for non-anesthetizing single-room, shared-zone, separate-zone and anesthetizing scenarios. Check room classification, grouping and branch boundaries, sensing location and service applicability. Confirm drawings cannot reasonably be mistaken for approved designs or wiring diagrams.
3. Review unknown/mismatched edition and no-project behavior. Ensure a missing edition never produces a project-specific approval or an unverified locator presented as verified.
4. Check the panel-family documentation selector against official manufacturer documents and revision/part-number matching. Do not infer connections from wire colors or a generic panel family.
5. Record discrepancies with source-file location and proposed correction; require another qualified reviewer for safety-critical changes. Re-test affected routes in Chromium, WebKit and the physical phone beta.

## C. Review record template (one per claim or diagram)

| Field | Entry |
| --- | --- |
| Component ID and claim/diagram ID | |
| App commit and file/line | |
| Edition and section/subsection | |
| Official source/edition URL or authorized copy identifier | |
| Applicable errata/TIA and jurisdiction notes | |
| Original explanation assessed (do not copy code text) | |
| Result: pending / accepted / revise / not applicable | |
| Reason and proposed correction | |
| Qualified reviewer, credential/role and date | |
| Independent review, date and resolution commit | |

## D. Release gate

A row can move to accepted only after exact edition and locator verification, explanation and diagram applicability review, documented qualified signoff and correction retesting where necessary. Not applicable requires a recorded reason. Any open high-risk discrepancy blocks public release; all rows must be resolved, and the broader source-system pages, testing workflows, and reporting language require their own review registers before public release. Software QA is not evidence of technical correctness, installer certification, or independent verification. Keep the protected fictional-records beta separate from real project data and production release.

Hosting remains independent: the [private phone beta runbook](phone-beta-deployment.md) still requires authenticated Cloudflare ownership, a protected preview and access probes before any app upload. This document does not deploy code, alter technical explanations, change the 2024 baseline, or enable synchronization.
