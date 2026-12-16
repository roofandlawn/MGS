# P1 desk review — zone valves and area alarms

Date: 2026-12-16. Companion to [first-release audit register](technical-reference-audit.md). This is a source-discovery and code-inspection work package, not an engineering approval, installation instruction, or verification certificate. No licensed final edition, applicable errata/TIAs, or qualified reviewer signoff was available. All findings remain open unless explicitly identified as a documentation-link check only.

## Reviewed implementation

| File | Blob reviewed |
| --- | --- |
| reference-data.js | c916f2d429de12d75bf5068ce1a2fcf71dd588b9 |
| reference-edition-map.js | b20869a3b22e0f0a15b0d92c242b6344c5122122 |
| reference-sensor-placement.js | 991b41d0f39e7c2cf18369323ce4c2cdedcc668b |
| reference-topology.js | 40eeb36ae8f99efbc231818f4a3e99924df619aa |
| reference-alarm-interface.js | 5a2e2840d70785bdebec99a5a95cbe5a8ee692fa |

## Findings and reviewer action

| ID | Observation / risk | Candidate 2024 locator or evidence | Resolution / acceptance condition | State |
| --- | --- | --- | --- | --- |
| ZA-01 | Zone-valve card combines physical isolation, indication and sensing. These are separate review questions. | 5.1.4.6; 5.1.8.2.2; 5.1.9.4.4 | Reviewer confirms each existing locator; consider adding precise sublocators for accessibility, zone boundary, independent isolation, same-story coverage and indication. | Pending |
| ZA-02 | Shared non-anesthetizing topology is clearly hypothetical, but a user may confuse one valve serving several rooms with permission to share a sensor across distinct zones. | 5.1.4.6.2–.4; 5.1.9.4.4 | Maintain distinction between a single depicted zone and several independent zones; confirm both diagrams and warnings in each supported edition. Do not offer a shared-zone approval. | Pending |
| ZA-03 | 2024 source-side anesthetizing example uses a group on a common branch. It must not be applied to different branches or taken as permission for a single isolation valve for multiple anesthetizing rooms. | 5.1.4.6.2; 5.1.9.4.4(2); 5.1.9.4.5 | Verify edition wording, definitions and annex commentary. Explain separately the valve, sensing point and panel coverage. Require approved project plans. | Pending |
| ZA-04 | The 2018 sensor guide points to a 2023 trade article that only discusses a limited subset of the provisions; it does not substantiate the guide's complete anesthetizing-location explanation. The guide's individual-room wording may also obscure the distinction between panel coverage and sensing. | 2018 5.1.9.4.4–.5; source S2 | Obtain the official 2018 edition and amendments before refining the wording or diagrams. Do not infer the rule from an intermediate edition or the 2024 text. | Evidence gap; public-release blocker |
| ZA-05 | Multiroom panel coverage is not explicitly indexed by the base area-alarm card. A common alarm display and shared sensing are different concepts. | 5.1.9.4.5; check exact edition | Add a separate reviewed learning item for panel coverage and conditions; avoid presenting a panel count or sensor count as design approval. | Pending |
| ZA-06 | Edition mapping returns only corroborated headings for 2018; 2024 uses existing unverified locators. No-project mode uses a general 2024 teaching view. | indexFor() and forProject() | Confirm interface shows source quality and edition; unknown edition must suppress project-specific locator/diagram. Replace unofficial evidence links with official entry points after review. | Pending |
| ZA-07 | Both manufacturer family URLs are live and list model-family documents. This does not validate actual equipment compatibility or connections. | S3, S4 | Retain no-color-mapping and no-terminal guidance. Match exact model, transducer and manual revision with approved point schedule before field use. | Link check complete; technical review pending |
| ZA-08 | Area alarm base card is broad; no numerical alarm limits or scope-specific validation was performed here. | 5.1.9.1; 5.1.9.4.1–.6 | Review surveillance, signal behavior, gas pressure/vacuum limits, mismatch detection, WAGD applicability and labeling separately; do not introduce a live setpoint calculator without qualified review. | Pending |

## Acceptance scenarios for the subsequent implementation

Use fictional records only. Tests concern presentation and fail-closed behavior, not code compliance.

| Case | Expected application behavior |
| --- | --- |
| No project | 2024 educational material clearly identified as general, not project guidance. |
| Explicit 2024 project | Correct edition context and visible pending-review status; no 2018 material masquerading as 2024. |
| Explicit 2018 project | Only independently supported 2018 content; keep unresolved anesthesia explanations restricted or clearly marked pending until qualified review. |
| Unknown / unsupported edition | Do not substitute the 2024 placement model. |
| Two non-anesthetizing rooms, one hypothetical zone | Drawing remains a teaching example; no automatic conclusion that the room grouping is allowed. |
| Two independent zones with one panel | Distinguish the individual sensing paths from the shared display; no wiring instructions. |
| Two anesthetizing rooms, same branch vs different branches | Distinguish the two conceptual situations and require review of the specific adopted edition and approved design; no automatic sensor quantity. |
| Unknown alarm model | No suggested terminal connections, sensor pairings or color mapping. |
| Known panel family | Link to manufacturer documentation only; require exact model and revision. |

## Source log (accessed 2026-12-16)

- S1: [NFPA 99 official edition selector](https://www.nfpa.org/codes-and-standards/nfpa-99-standard-development/99). Official starting point for selecting 2018 or 2024 and checking amendments. Current edition shown as 2027; do not import later rules into the 2024 baseline. [Free access instructions](https://www.nfpa.org/customer-support/how-can-i-access-nfpa-codes-and-standards-for-free).
- S2: [Zone Valves, John Gregory, March 6, 2023](https://www.phcppros.com/articles/17094-zone-valves). Secondary discussion of 2018 valve placement and limited alarm language; insufficient for complete 2018 sensor review.
- S3: [BeaconMedaes MEGA3 documentation](https://www.beaconmedaes.com/en-us/nfpa-documentation/mega3-alarm-documentation). Official manufacturer family index.
- S4: [BeaconMedaes TotalAlert Infinity documentation](https://www.beaconmedaes.com/en-us/nfpa-documentation/tai-notification-system-documentation). Official manufacturer family index.
- Discovery only: existing third-party 2024 text link in reference-edition-map.js corroborates candidate locations; it is not a controlled or licensed source and should not be relied on for installation. No code text reproduced here.

## Gate and next action

The register's two P1 components remain pending. Have a qualified reviewer open the official 2018 and 2024 editions, resolve ZA-04 and ZA-03 first, then record the exact edition/subclause, amendments, reviewer name/role/date and approved wording per finding. Subsequent changes must include regression tests for the scenarios above. Do not publish the technical content as verified, deploy the app, or connect live hospital records on the strength of this desk review. No runtime code was changed.
