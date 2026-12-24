# MGS private phone beta — deployment and acceptance runbook

Prepared 2026-12-14. Status: initial code QA passed; newer candidate evidence QA passed December 22; full same-revision QA, hosting and physical iPhone acceptance pending.

## 1. Release candidate

Use the exact tested commit `7681f756abe665bb5e5ba9e8bce8321953acdf54` from `feature/reference-library-v1` until a newer code commit has equivalent passing checks.

- [Package QA](https://github.com/roofandlawn/MGS/actions/runs/49132134813)
- [Phone browser QA (Chromium and WebKit)](https://github.com/roofandlawn/MGS/actions/runs/49132134873)
- [Reference browser QA including main correction form staging queue](https://github.com/roofandlawn/MGS/actions/runs/49132134809)

These tests are not technical code-compliance approval. The staging queue test uses synthetic data and does not authorize live synchronization.

### December 23, 2026 — candidate evidence integrity gate

The December 22 correction at `5b1e2778e3335ae603150f7376f02f8a188dbaec` passed [readiness evidence QA run 51110313238](https://github.com/roofandlawn/MGS/actions/runs/51110313238). Job 157828604461 logs explicitly report PASS for Chromium 320px, Chromium 390px, WebKit 320px and WebKit 390px. The synthetic test uses two projects, checks rapid note entry/project switching, simulated localStorage quota denial on edit and deletion, restoration after write failure, and retention after page reload. It does not test actual iOS Safari, offline app launch, or a hosted deployment. The log also reports deprecated Node 20-targeted actions; track separately as CI maintenance.

The newer candidate is **not yet approved for deployment**. The comparison against the original tested commit includes runtime changes to `reference.js`, `testing.js` and `readiness-evidence.js`. Only the evidence workflow result has been confirmed at the newer commit. Before replacing the pinned release candidate above, run package QA, phone browser QA, reference mobile QA, and readiness evidence QA on one identical candidate source revision. Record run links and exact SHA; do not combine results from differing runtime revisions as if they were a full release test. Then build the isolated bundle from that revision and execute the hosted release gate below. Do not deploy the older revision as a substitute for the corrected candidate without explicit review of the evidence-saving defect.

### Consolidated software gate — December 24, 2026

The [phone beta release gate](../.github/workflows/phone-beta-release-gate.yml) calls the four existing QA workflows from the same commit and requires all four to return success. Check the aggregate job summary for the candidate SHA and the four outcomes; a skipped, cancelled or failed suite is not a pass. Existing targeted QA triggers are retained. To request another full candidate run on this feature branch, commit a change to `docs/phone-beta-release-request.txt` (a short date/reason is enough), or use manual dispatch if GitHub makes that workflow available. A passing gate applies only to its recorded SHA, not later commits. This is a software gate only; it does not deploy anything or replace the hosted access, physical iPhone or qualified technical approval gates. Do not change the pinned revision until the new full run is confirmed.

## 2. Build only the isolated bundle

On an authorized machine with Git, Python 3 and Node/npm, clone the repository if needed. From a clean checkout of the tested commit:

```sh
git checkout --detach 7681f756abe665bb5e5ba9e8bce8321953acdf54
git status --porcelain
# Stop if any output above indicates local changes.
OUT="$(mktemp -d)"
python3 scripts/build-phone-beta.py "$OUT/mgs-phone-beta"
```

Upload only the generated directory, never the repository root. The output includes `beta-start.html`, `_headers`, and the local-only guard. Do not remove the fictional-records warning, enable Supabase, add analytics, or upload configuration, migrations, test scripts, credentials or real records. The output path must be outside the repo and must not already exist.

## 3. Create a dedicated restricted Cloudflare Pages preview

This is a proposed manual owner-operated deployment, not an automated publishing pipeline. Do not change Roof & Lawn hosting or reuse its origin. Use a new Pages Direct Upload project with a dedicated name available in the owner's account. Use a production branch name such as `production-disabled` and a distinct preview branch `phone-beta`. Never deploy MGS to production. Do not attach a custom domain.

1. Authenticate using the owner's own Cloudflare session (`npx wrangler login` if using CLI); create an empty project using `npx wrangler pages project create` and choose the production branch above.
2. In Workers & Pages > project > Settings > General, enable the preview access policy **before uploading any MGS files**. In Cloudflare Access restrict the application to the specifically authorized tester email(s); no public/bypass rules. Confirm the project and policy names, scope and billing implications. Stop if the policy cannot be enabled.
3. Create a harmless placeholder with no MGS assets or information: `mkdir "$OUT/access-probe"; printf 'Access test only\\n' > "$OUT/access-probe/index.html"`. Substitute the actual project name for PROJECT in the following commands; do not copy an example hostname into a real deployment.
4. Deploy the harmless probe: `npx wrangler pages deploy "$OUT/access-probe" --project-name PROJECT --branch phone-beta`. From an unauthenticated browser confirm both the branch alias and the unique deployment URL demand Access authentication and never return the placeholder. Confirm the authorized tester can view it and a non-allowlisted identity cannot. Confirm the bare production URL serves no MGS content. If any check fails, stop and fix Access before uploading the app.
5. From a directory without a Pages functions folder, deploy the tested bundle only: `npx wrangler pages deploy "$OUT/mgs-phone-beta" --project-name PROJECT --branch phone-beta --commit-hash 7681f756abe665bb5e5ba9e8bce8321953acdf54`. Verify the new unique URL and branch alias again; give the tester the protected branch alias with `/beta-start.html` appended. Record the unique deployment URL privately for rollback. Do not share a URL until the checks below pass.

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
