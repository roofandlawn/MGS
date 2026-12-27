# MGS private phone beta — deployment and acceptance runbook

Prepared 2026-12-14. Status as of 2026-12-27: consolidated same-revision software QA and local handoff end-to-end QA passed; owner-controlled package retention, restricted hosting and physical iPhone acceptance pending.

## 1. Release candidate

**Pinned private phone beta software candidate (2026-12-25): `6836b253854a8715f6868e1504f7106f0cd57484`.** Build from this exact revision, not the moving branch head. All four suites and the aggregate gate passed on December 24, 2026. [Consolidated run 51627453618](https://github.com/roofandlawn/MGS/actions/runs/51627453618); [aggregate job 159578897985](https://github.com/roofandlawn/MGS/actions/runs/51627453618/job/159578897985).

| Suite | Result | Job ID |
| --- | --- | --- |
| Isolated package | PASS | 159578191677 |
| Phone browser — WebKit | PASS | 159578191691 |
| Phone browser — Chromium | PASS | 159578191710 |
| Reference library | PASS | 159578191819 |
| Readiness evidence | PASS | 159578191272 |
| Aggregate release gate | PASS | 159578897985 |

The Actions artifact metadata independently identifies the same head SHA. The aggregate job log records success for all four required suites. Package construction and boundary checks succeeded in CI; the run retained a synthetic print-QA artifact, not a deployable application bundle. Rebuild the bundle from the pinned revision before handoff. This designation is for synthetic-data private beta software only; it is not a hosting approval, iOS acceptance, technical certification, or public release.

### Historical initial QA (superseded candidate `7681f756abe665bb5e5ba9e8bce8321953acdf54`)

- [Package QA](https://github.com/roofandlawn/MGS/actions/runs/49132134813)
- [Phone browser QA (Chromium and WebKit)](https://github.com/roofandlawn/MGS/actions/runs/49132134873)
- [Reference browser QA including main correction form staging queue](https://github.com/roofandlawn/MGS/actions/runs/49132134809)

These tests are not technical code-compliance approval. The staging queue test uses synthetic data and does not authorize live synchronization.

### December 23, 2026 — candidate evidence integrity gate

The December 22 correction at `5b1e2778e3335ae603150f7376f02f8a188dbaec` passed [readiness evidence QA run 51110313238](https://github.com/roofandlawn/MGS/actions/runs/51110313238). Job 157828604461 logs explicitly report PASS for Chromium 320px, Chromium 390px, WebKit 320px and WebKit 390px. The synthetic test uses two projects, checks rapid note entry/project switching, simulated localStorage quota denial on edit and deletion, restoration after write failure, and retention after page reload. It does not test actual iOS Safari, offline app launch, or a hosted deployment. The log also reports deprecated Node 20-targeted actions; track separately as CI maintenance.

At the time of the December 23 review, the newer candidate was **not yet approved for deployment**. The software QA requirement below was satisfied by the December 24 consolidated run; hosting acceptance remains pending. The comparison against the original tested commit includes runtime changes to `reference.js`, `testing.js` and `readiness-evidence.js`. Only the evidence workflow result has been confirmed at the newer commit. Before replacing the pinned release candidate above, run package QA, phone browser QA, reference mobile QA, and readiness evidence QA on one identical candidate source revision. Record run links and exact SHA; do not combine results from differing runtime revisions as if they were a full release test. Then build the isolated bundle from that revision and execute the hosted release gate below. Do not deploy the older revision as a substitute for the corrected candidate without explicit review of the evidence-saving defect.

### Consolidated software gate — December 24, 2026

The [phone beta release gate](../.github/workflows/phone-beta-release-gate.yml) calls the four existing QA workflows from the same commit and requires all four to return success. Check the aggregate job summary for the candidate SHA and the four outcomes; a skipped, cancelled or failed suite is not a pass. Existing targeted QA triggers are retained. To request another full candidate run on this feature branch, commit a change to `docs/phone-beta-release-request.txt` (a short date/reason is enough), or use manual dispatch if GitHub makes that workflow available. A passing gate applies only to its recorded SHA, not later commits. This is a software gate only; it does not deploy anything or replace the hosted access, physical iPhone or qualified technical approval gates. The December 24 full run is now confirmed; the pinned revision above has been updated. Future candidate changes require another full passing run.

## 2. Build only the isolated bundle

On an authorized machine with Git, Python 3 and Node/npm, clone the repository if needed. From a clean checkout of the tested commit:

```sh
git checkout --detach 6836b253854a8715f6868e1504f7106f0cd57484
git status --porcelain
# Stop if any output above indicates local changes.
OUT="$(mktemp -d)"
python3 scripts/build-phone-beta.py "$OUT/mgs-phone-beta"
```

For handoff, record `git rev-parse HEAD` (must equal the pinned SHA), the build output, and a sorted SHA-256 manifest of all files in the generated bundle, stored outside the deploy directory. Retain the manifest privately and compare it after any transfer. No deployable bundle has been retained from CI; the package must be rebuilt and checked before uploading.

Upload only the generated directory, never the repository root. The output includes `beta-start.html`, `_headers`, and the local-only guard. Do not remove the fictional-records warning, enable Supabase, add analytics, or upload configuration, migrations, test scripts, credentials or real records. The output path must be outside the repo and must not already exist.

### December 26 — local handoff helper

The [handoff helper](../scripts/prepare-phone-beta-handoff.py) builds the exact pinned revision in an isolated temporary checkout, checks the local-only guard and package boundaries, verifies each ZIP member against the generated file hashes, and retains the deployment directory, ZIP, SHA256SUMS.txt and RELEASE.txt in a new owner-controlled directory. Run from the feature branch checkout (Python 3.9+ and Git required):

```sh
python3 scripts/prepare-phone-beta-handoff.py "$HOME/mgs-private-handoff"
```

The output directory must not already exist. The helper does not deploy or publish artifacts. This repository is public; do not retain the deployment ZIP as an Actions artifact or commit it to GitHub. The handoff helper passed its end-to-end QA; see the December 27 verification below. For a protected preview, use the extracted `mgs-phone-beta` directory with Wrangler, not the enclosing handoff directory or the ZIP. Verify the hash manifest after transfers. Follow the access probe below before uploading any application assets.

### December 27 — verified packaging and owner handoff

[Handoff QA run 51973106160](https://github.com/roofandlawn/MGS/actions/runs/51973106160), [job 160692300414](https://github.com/roofandlawn/MGS/actions/runs/51973106160/job/160692300414), completed successfully on December 26, 2026. Logs were reviewed December 27. The helper checked out candidate `6836b253854a8715f6868e1504f7106f0cd57484`, generated 71 deployment files, validated the local-only package boundaries, checked the SHA-256 directory manifest and ZIP integrity, confirmed the ZIP hash matched RELEASE.txt, and rejected an attempt to overwrite an existing output. The intentional second-run exception was expected. CI removed the temporary bundle; no public deployable artifact was retained. These results validate the helper, not an actual hosted copy or retained owner copy.

**Owner handoff from a new local checkout (macOS/Linux or Git Bash, with Git and Python 3.9+):**

```sh
git clone --branch feature/reference-library-v1 --single-branch https://github.com/roofandlawn/MGS.git "$HOME/MGS-beta-tools"
cd "$HOME/MGS-beta-tools"
python3 scripts/prepare-phone-beta-handoff.py "$HOME/mgs-private-handoff" --source .
```

Both destination directories must be new. If the tools checkout already exists, use its current reviewed helper instead; do not delete an existing handoff to rerun. The helper clones the local source and checks out the pinned candidate, not the current feature branch runtime. From the generated handoff, inspect RELEASE.txt (source SHA, QA run, 71 files, ZIP SHA-256); verify every manifest entry before upload or after transfer. On Linux/Git Bash use `(cd "$HOME/mgs-private-handoff/mgs-phone-beta" && sha256sum -c ../SHA256SUMS.txt)`; on macOS use `(cd "$HOME/mgs-private-handoff/mgs-phone-beta" && shasum -a 256 -c ../SHA256SUMS.txt)`. If any entry fails, stop. Preserve the ZIP and manifests privately and deploy only the directory, after the access probe passes.

Next acceptance evidence to retain privately: the owner-generated RELEASE.txt and checksum result; actual Cloudflare project/preview identifiers; authenticated and unauthenticated probe results. Do not place account identifiers, tester emails or login material in this public repository. Cloudflare's current [preview access instructions](https://developers.cloudflare.com/pages/configuration/preview-deployments/) and [Direct Upload instructions](https://developers.cloudflare.com/pages/get-started/direct-upload/) were rechecked on December 27; protection must be enabled explicitly and does not cover the bare production hostname. Do not create a public MGS deployment merely to test the configuration.

## 3. Create a dedicated restricted Cloudflare Pages preview

This is a proposed manual owner-operated deployment, not an automated publishing pipeline. Do not change Roof & Lawn hosting or reuse its origin. Use a new Pages Direct Upload project with a dedicated name available in the owner's account. Use a production branch name such as `production-disabled` and a distinct preview branch `phone-beta`. Never deploy MGS to production. Do not attach a custom domain.

1. Authenticate using the owner's own Cloudflare session (`npx wrangler login` if using CLI); create an empty project using `npx wrangler pages project create` and choose the production branch above.
2. In Workers & Pages > project > Settings > General, enable the preview access policy **before uploading any MGS files**. In Cloudflare Access restrict the application to the specifically authorized tester email(s); no public/bypass rules. Confirm the project and policy names, scope and billing implications. Stop if the policy cannot be enabled.
3. Create a harmless placeholder with no MGS assets or information: `mkdir "$OUT/access-probe"; printf 'Access test only\\n' > "$OUT/access-probe/index.html"`. Substitute the actual project name for PROJECT in the following commands; do not copy an example hostname into a real deployment.
4. Deploy the harmless probe: `npx wrangler pages deploy "$OUT/access-probe" --project-name PROJECT --branch phone-beta`. From an unauthenticated browser confirm both the branch alias and the unique deployment URL demand Access authentication and never return the placeholder. Confirm the authorized tester can view it and a non-allowlisted identity cannot. Confirm the bare production URL serves no MGS content. If any check fails, stop and fix Access before uploading the app.
5. From a directory without a Pages functions folder, deploy the tested bundle only: `npx wrangler pages deploy "$OUT/mgs-phone-beta" --project-name PROJECT --branch phone-beta --commit-hash 6836b253854a8715f6868e1504f7106f0cd57484`. Verify the new unique URL and branch alias again; give the tester the protected branch alias with `/beta-start.html` appended. Record the unique deployment URL privately for rollback. Do not share a URL until the checks below pass.

Cloudflare's preview Access toggle does not protect the bare production hostname or custom domains. Preview URLs are public by default; never treat an obscure address as authorization. [Preview access documentation](https://developers.cloudflare.com/pages/configuration/preview-deployments/) and [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). Cloudflare recommends Workers Static Assets for new static sites; Pages is retained here to match the existing hosting preference, and only if restricted previews can be verified.

## 4. Hosted release gate (record PASS/FAIL and evidence)

- [ ] Unauthenticated and unauthorized requests to preview alias AND unique deployment URL cannot retrieve beta-start, index, reference, or a direct JS/CSS asset; check actual response/body rather than just HTTP status. Check no public production or custom-domain copy exists.
- [ ] Authorized Safari session loads the beta landing and reference, drawing, testing and project views over HTTPS; no missing resources or login loops.
- [ ] Authenticated HTML response carries CSP including `connect-src 'none'`, `frame-ancestors 'none'`, and no-store caching; local guard reports disabled cloud sync. No database requests; no external analytics injection. Compare response headers to bundled `_headers`.
- [ ] Physical iPhone: search Area Alarm in reference library; navigate system diagrams (O2, medical air, vacuum); use a fictional project to enter an area alarm, record a correction, reload and confirm local data remains; open/print a fictional turnover report. Test portrait and landscape and keyboard entry. Record iOS version, browser, observations and commit SHA. Do not assume browser-local storage is permanent or that the app can launch without internet.
- [ ] Only after the authenticated Safari evaluation succeeds, optionally try Share > Add to Home Screen. Recheck login, navigation and storage behavior there; this is a web shortcut, not an App Store/native app. Do not assume standalone mode or shared Safari storage.
- [ ] Remove synthetic records after test; report any failures. No real hospital/project/patient records, equipment photos or credentials. No acceptance or independent verifier signoff through the beta.

If a gate fails, withhold the invite and restrict or remove the affected deployment/project; verify access is blocked. For a software rollback use a previously tested protected build, re-run the same access tests, and preserve no real data. A changed hostname can create a separate local-storage origin. If Access cannot be enforced, do not deploy at all.

## 5. Ownership and signoff

Cloudflare owner: pending. Tester: pending. Deployment ID, protected alias and test evidence: pending. Technical NFPA 99 (2024) reference audit and licensed/qualified review: pending. Do not promote to production or enable real data collection until those independent gates are satisfied.
