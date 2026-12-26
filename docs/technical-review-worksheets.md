# MGS first-release technical reviewer worksheets

Prepared 2026-12-18. Review baseline: `2400857524d30fd5a3775f5a6dcbbaafee299092`. Companion to [audit register](technical-reference-audit.md) and [zone valve / area alarm desk review](zone-valve-area-alarm-review.md). All 19 starter work items across 13 component IDs are **pending**. These are assignments, not reviewed requirements or authority to perform medical-gas work.

## How to use

1. Review the actual rendered component and its source at the pinned baseline. For each distinct technical claim, diagram, service, or edition, duplicate the applicable worksheet with a suffix (e.g., AA-02a). A worksheet covering several claims cannot be accepted until every claim has a separately traceable disposition. For components displaying 2018 material, create an independent 2018 worksheet for every such claim before release; the initial 2018 worksheets below target the known zone/area risk.
2. Select the exact edition in the [official NFPA 99 edition selector](https://www.nfpa.org/codes-and-standards/nfpa-99-standard-development/99). Use [official free access instructions](https://www.nfpa.org/customer-support/how-can-i-access-nfpa-codes-and-standards-for-free), an authorized copy, and the [NFPA amendments/errata index](https://www.nfpa.org/for-professionals/codes-and-standards/standards-development/tias-errata-and-fis). Record amendment/errata IDs, dates and applicability, including an explicit checked-none finding where appropriate. Record project-specific adoption/AHJ basis separately; no implied universal adoption. 2024 remains the app baseline; NFPA lists 2027 as current on 2026-12-18.
3. Suggested reviewer expertise is a routing aid, not a legal determination of authority or a certification requirement for app editing. [ASSE Series 6000-2024](https://asse-plumbing.org/standards/professional-qualifications-standards/) distinguishes installers (6010), inspectors (6020), verifiers (6030) and designers (6060). Select reviewers with relevant competence, current credentials where applicable, and documented scope; manufacturer expertise is needed for model-specific material. Do not record personal credential numbers or hospital data in repository worksheets.
4. Record an original paraphrase or a claim ID/file location, not copied protected code text. Candidate locators below are inherited from app/desk review and are not validated. Record disagreements, proposed correction and evidence; do not change the displayed technical status to accepted merely because software tests pass.
5. Use PENDING, REVISE, ACCEPTED, or NOT APPLICABLE. ACCEPTED requires exact source/edition/subclause, documented applicability and reviewer signoff; NOT APPLICABLE requires reason. Safety-critical changes need independent qualified review, a resolution commit and regression tests. Any revised source, claim, drawing or edition invalidates affected prior signoff until re-reviewed.

## Review baseline files

- [reference-data.js](https://github.com/roofandlawn/MGS/blob/2400857524d30fd5a3775f5a6dcbbaafee299092/reference-data.js)
- [reference.js](https://github.com/roofandlawn/MGS/blob/2400857524d30fd5a3775f5a6dcbbaafee299092/reference.js)
- [reference-edition-map.js](https://github.com/roofandlawn/MGS/blob/2400857524d30fd5a3775f5a6dcbbaafee299092/reference-edition-map.js)
- [reference-sensor-placement.js](https://github.com/roofandlawn/MGS/blob/2400857524d30fd5a3775f5a6dcbbaafee299092/reference-sensor-placement.js)
- [reference-topology.js](https://github.com/roofandlawn/MGS/blob/2400857524d30fd5a3775f5a6dcbbaafee299092/reference-topology.js)
- [reference-alarm-interface.js](https://github.com/roofandlawn/MGS/blob/2400857524d30fd5a3775f5a6dcbbaafee299092/reference-alarm-interface.js)

## Assignment index

| ID | Component | Edition | Status |
| --- | --- | --- | --- |
| SV-01 | source-valve | 2024 | Pending |
| ML-01 | main-line-valve | 2024 | Pending |
| RV-01 | riser-valve | 2024 | Pending |
| SE-01 | service-valve | 2024 | Pending |
| ZV-01 | zone-valve | 2024 | Pending |
| ZV-02 | zone-valve | 2024 | Pending |
| ZV-03 | zone-valve | 2018 | Pending |
| MA-01 | master-alarm | 2024 | Pending |
| AA-01 | area-alarm | 2024 | Pending |
| AA-02 | area-alarm | 2024 | Pending |
| AA-03 | area-alarm | 2018 | Pending |
| AA-04 | area-alarm | 2024 | Pending |
| AA-05 | area-alarm | 2018 and 2024 separately | Pending |
| CM-01 | cylinder-manifold | 2024 | Pending |
| AIR-01 | medical-air-source | 2024 | Pending |
| VAC-01 | vacuum-source | 2024 | Pending |
| WAGD-01 | wagd-source | 2024 | Pending |
| OUT-01 | station-outlet | 2024 | Pending |
| IN-01 | station-inlet | 2024 | Pending |

## Individual worksheets

### SV-01 — source-valve

- Target edition: 2024
- Candidate locator (unverified): 5.1.4.2
- Review assignment: Validate the summary and field-focus statements for each listed service and the central supply/distribution boundary.
- Suggested expertise: 6010 / 6020 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### ML-01 — main-line-valve

- Target edition: 2024
- Candidate locator (unverified): 5.1.4.3
- Review assignment: Confirm location, scope, exceptions and relationship to source and monitoring.
- Suggested expertise: 6010 / 6020 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### RV-01 — riser-valve

- Target edition: 2024
- Candidate locator (unverified): 5.1.4.4
- Review assignment: Check riser and branch distinctions, including the depicted isolation boundary.
- Suggested expertise: 6010 / 6020 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### SE-01 — service-valve

- Target edition: 2024
- Candidate locator (unverified): 5.1.4.5
- Review assignment: Check lateral isolation and renovation explanations; distinguish conceptual isolation from authorization to shut down.
- Suggested expertise: 6010 / 6020 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### ZV-01 — zone-valve

- Target edition: 2024
- Candidate locator (unverified): 5.1.4.6; 5.1.8.2.2
- Review assignment: ZA-01: review access, served area, indication and all listed services; record exact subclauses per claim.
- Suggested expertise: 6020 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### ZV-02 — zone-valve

- Target edition: 2024
- Candidate locator (unverified): 5.1.4.6; 5.1.9.4.4
- Review assignment: ZA-02: assess single hypothetical zone versus separate zones in topology and warnings.
- Suggested expertise: 6020 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### ZV-03 — zone-valve

- Target edition: 2018
- Candidate locator (unverified): Edition map: verify independently
- Review assignment: ZA-04/06: review only the 2018 claims, headings and illustrations, including isolation boundaries; do not carry forward 2024 requirements.
- Suggested expertise: 6020 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### MA-01 — master-alarm

- Target edition: 2024
- Candidate locator (unverified): 5.1.9.2
- Review assignment: Check initiating devices, alarm locations, source/main-line conditions and service-specific applicability.
- Suggested expertise: 6020 / 6030 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### AA-01 — area-alarm

- Target edition: 2024
- Candidate locator (unverified): 5.1.9.4; 5.1.9.4.4
- Review assignment: ZA-01/02: review sensing side and monitored space for the non-anesthetizing examples; separate sensing point from panel.
- Suggested expertise: 6020 / 6030 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### AA-02 — area-alarm

- Target edition: 2024
- Candidate locator (unverified): 5.1.9.4.4; 5.1.9.4.5
- Review assignment: ZA-03/05: evaluate anesthetizing examples, branch/group conditions and multiroom panel coverage; no inferred sensor count.
- Suggested expertise: 6020 / 6030 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### AA-03 — area-alarm

- Target edition: 2018
- Candidate locator (unverified): 5.1.9.4.4–.5 (desk-review candidates)
- Review assignment: ZA-04: resolve the official 2018 evidence gap and inspect every relevant diagram independently of 2024.
- Suggested expertise: 6020 / 6030 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### AA-04 — area-alarm

- Target edition: 2024
- Candidate locator (unverified): 5.1.9.1; 5.1.9.4 (desk-review candidates)
- Review assignment: ZA-08: check surveillance, signal behavior, gas/vacuum distinctions and labeling; no unreviewed numerical limits.
- Suggested expertise: 6020 / 6030 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### AA-05 — area-alarm

- Target edition: 2018 and 2024 separately
- Candidate locator (unverified): Manufacturer documents plus applicable edition
- Review assignment: ZA-07: verify exact panel and transducer model/manual revision and limitations of the document selector; split record by edition/model.
- Suggested expertise: 6010 / 6030 / manufacturer

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### CM-01 — cylinder-manifold

- Target edition: 2024
- Candidate locator (unverified): 5.1.3.5.10
- Review assignment: Identify each manifold type and verify that the narrow locator supports the source/headers/changeover/reserve explanation and drawing.
- Suggested expertise: 6020 / 6030 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### AIR-01 — medical-air-source

- Target edition: 2024
- Candidate locator (unverified): 5.1.3.6
- Review assignment: Review intake, treatment, monitoring, alarm and component relationships against source configurations.
- Suggested expertise: 6020 / 6030 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### VAC-01 — vacuum-source

- Target edition: 2024
- Candidate locator (unverified): 5.1.3.7
- Review assignment: Review redundancy, exhaust, control, alarm and terminal relationships; validate terminology.
- Suggested expertise: 6020 / 6030 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### WAGD-01 — wagd-source

- Target edition: 2024
- Candidate locator (unverified): 5.1.3.8
- Review assignment: Review source alternatives, sharing limitations, redundancy, alarms and terminal relationships.
- Suggested expertise: 6020 / 6030 / 6060

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### OUT-01 — station-outlet

- Target edition: 2024
- Candidate locator (unverified): 5.1.5
- Review assignment: Check listed services, identification, connection specificity and verification scope.
- Suggested expertise: 6010 / 6020 / 6030

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

### IN-01 — station-inlet

- Target edition: 2024
- Candidate locator (unverified): 5.1.5
- Review assignment: Check vacuum/WAGD service identification, connection and verification scope independently of pressure outlets.
- Suggested expertise: 6010 / 6020 / 6030

| Evidence / decision field | Reviewer entry |
| --- | --- |
| Exact claim/diagram ID, source file/line and app commit | Pending |
| Service, configuration, space/risk category and applicability | Pending |
| Confirmed edition and exact section/subsection | Pending |
| Authorized source identifier/URL and access date | Pending |
| Applicable issued TIA/errata IDs, dates and disposition | Pending |
| Adoption/AHJ limitations or general educational scope | Pending |
| Discrepancy and proposed original wording/drawing correction | Pending |
| Reviewer name or controlled ID, role, qualification scope and date | Pending |
| Independent reviewer, scope and date (if required) | Pending |
| Resolution commit and affected test evidence | Pending |
| Final disposition and reason | PENDING |

## Release decision

- ZA-03 and ZA-04 remain high-priority unresolved evidence gaps; ZA-06 edition-context behavior must also be checked against the desk-review acceptance scenarios.
- Validate every 2018 claim actually exposed by the edition map separately, including components outside the starter 2018 rows. Do not mark a component globally accepted on the basis of a single edition.
- These worksheets cover the component reference library only. Source-system detail pages, testing and verification workflows, and reports require their own scoped review before public release.
- Keep the existing pending-review UI until all affected claim-level reviews and release gates are resolved. Software QA, authenticated private hosting and physical phone acceptance are separate from technical approval.
- No code verification or human approval has been performed by creating this packet; no project records, credentials or real hospital information belong in the repository.
