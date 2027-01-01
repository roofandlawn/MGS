# NFPA 99-2027 edition migration — pre-implementation gate

Prepared 2027-01-01. Baseline: private beta candidate `6836b253854a8715f6868e1504f7106f0cd57484`. Status: planning only; no 2027 section mapping or technical signoff. Keep the tested 2024 beta frozen. NFPA's official development page now identifies 2027 as the current published edition, but publication does not establish project adoption.

## Verified public change signals and review work

NFPA's [2027 product summary](https://www.nfpa.org/en/product/nfpa-99-code/p0099code) identifies Chapter 5 restructuring, updated source electrical requirements, piping materials, inspection/testing, responsible facility authority qualifications, and system diagrams. It also identifies changes to the facility decision process for gas/vacuum installation. Treat these as review priorities, not normative code text.

| Workstream | Candidate surface | Review before enabling 2027 |
| --- | --- | --- |
| Edition storage and labels | reference-edition-context.js, project code-basis selector, reference.js | Preserve 2018/2024/other/unconfirmed records; explicitly select 2027 without inferring adoption. |
| Edition section index | reference-edition-map.js, reference-data.js | Add only independently reviewed 2027 locators with heading, edition, primary source and review evidence; never copy 2024 numbers by default. |
| Diagram and alarm logic | reference-sensor-placement.js, reference-topology.js, reference-alarm-interface.js, system-path.html | Review diagrams, placement, exceptions, sensing and system-specific applicability against 2027; hide unreviewed edition-specific claims. |
| Sources and distribution | source-specific pages, field summaries | Review electrical provisions, piping materials, isolation, supply and category-dependent requirements. |
| Inspection/testing and turnover | testing.html, testing.js, project documentation | Review scope and role boundaries, testing requirements, evidence and diagram requirements; no automatic verifier signoff. |
| Amendments | official NFPA development page | Check applicable edition TIAs and errata and project AHJ requirements separately. |

## Component coverage queue

Derived from the 13 distinct component IDs in the pinned candidate's reference-data.js. No 2027 locators have been asserted. This supplements the existing 2024 audit, not replaces it.

| Component ID | Name | Group | 2027 locator | Review |
| --- | --- | --- | --- | --- |
| source-valve | Source Valve | Valves | Unmapped | Pending |
| main-line-valve | Main Line Valve | Valves | Unmapped | Pending |
| riser-valve | Riser Valve | Valves | Unmapped | Pending |
| service-valve | Service Valve | Valves | Unmapped | Pending |
| zone-valve | Zone Valve | Valves | Unmapped | Pending |
| master-alarm | Master Alarm | Alarms | Unmapped | Pending |
| area-alarm | Area Alarm | Alarms | Unmapped | Pending |
| cylinder-manifold | Gas Cylinder Manifold | Sources | Unmapped | Pending |
| medical-air-source | Medical Air Source | Sources | Unmapped | Pending |
| vacuum-source | Medical-Surgical Vacuum Source | Sources | Unmapped | Pending |
| wagd-source | WAGD Source | Sources | Unmapped | Pending |
| station-outlet | Medical Gas Station Outlet | Outlets & Inlets | Unmapped | Pending |
| station-inlet | Vacuum / WAGD Station Inlet | Outlets & Inlets | Unmapped | Pending |

For each proposed 2027 record capture: component ID; edition; exact section locator and heading; applicable system/category; primary-source link; TIA/errata applicability; original field explanation; diagram dependencies; qualified reviewer/date; disposition (pending/accepted/rejected); evidence reference. Keep reviewer identity and completed evidence private. A section locator alone is not approval of its technical explanation.

## Implementation contract (future candidate only)

The existing context accepts unconfirmed, 2018, 2024 and other. The existing map explicitly supports limited 2018 headings and 2024 index entries; other editions fail closed. Do not simply add 2027 to the allowed set: reference.js currently interprets mismatch as a 2018-specific message. Update status logic and all consuming views together, separating selected edition, adoption confirmation, locator evidence, and technical approval. No read-time project-data migration. For an unmapped 2027 project, show a clear unavailable message, no 2024 section numbers or edition-specific diagrams, and no claim of compliance. General learning content must be explicitly labeled as 2024 if retained. Do not change the master edition of the validated beta.

## Required regression cases for future implementation

- No project: explicitly labeled 2024 learning content; not project-specific.
- Recorded 2024: existing behavior preserved; adoption not implied.
- Recorded 2018: only corroborated 2018 headings, with no 2024 subsection leakage.
- Recorded 2027, no reviewed record: no project section locator or edition-specific diagram; never display the 2018 mismatch banner.
- Recorded 2027, one reviewed locator: only that locator is shown with 2027 evidence; other components remain unmapped.
- Unconfirmed, other and invalid edition: no project-specific locators; no automatic reassignment.
- Project A (2024) and B (2027): switch/reload without cross-project context leakage or storage mutation by reference browsing.
- Amendments and technical dispositions: a heading-only or rejected/pending claim cannot imply technical approval.
- Run all four existing release suites on the exact new runtime SHA before designating another candidate.

## Primary sources and gate

- [NFPA 99 development, current/prior editions, TIAs and errata](https://www.nfpa.org/codes-and-standards/nfpa-99-standard-development/99)
- [2027 edition publisher overview](https://www.nfpa.org/en/product/nfpa-99-code/p0099code)
- [2024 edition publisher overview](https://www.nfpa.org/product/nfpa-99-code/p0099code/variant/9924)
- [NFPA free access instructions](https://www.nfpa.org/en/customer-support/how-can-i-access-nfpa-codes-and-standards-for-free)

Sources checked 2027-01-01. The publisher overview is not a clause-by-clause comparison. Next edition task: qualified reviewer compares the adopted/licensed 2024 and 2027 texts and applicable amendments, beginning with zone valves and area alarms. Hosting, physical iPhone acceptance and qualified review remain distinct gates. No runtime changes or deployment authorized by this plan.
