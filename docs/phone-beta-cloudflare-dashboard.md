# MGS private beta — Cloudflare dashboard-only hosting setup

2026-12-31. Companion to [deployment runbook](phone-beta-deployment.md) and [iPhone acceptance](phone-beta-iphone-acceptance.md). This is an alternative to Wrangler for hosting setup, not an authorization to deploy the application. Use a desktop browser. No terminal needed for the placeholder deployment. Do not modify Roof & Lawn's existing project, DNS or domains.

## 1. Create the harmless production placeholder

- In https://dash.cloudflare.com, open Workers & Pages > Create application > Get started (Pages) > Drag and drop.
- Choose a new, dedicated project name (suggested: mgs-private-beta, subject to availability). Select Direct Upload, not Git integration.
- Upload ONLY the previously prepared mgs-access-probe.zip. It contains nine harmless placeholder files and no real MGS application or records. The first dashboard deployment may be production/public, so inspect the ZIP before upload. Never substitute the application ZIP here.
- Record the assigned project name privately. Confirm the bare pages.dev origin displays only "Access test only". Do not attach a custom domain.

## 2. Protect previews before adding any application

- Within this project, open Settings > General > Enable access policy. In Zero Trust Access, inspect the generated application and its hostname scope. Restrict it to explicitly approved tester email addresses; ensure no bypass or broad allow rule. Use a configured login method. Verify both the alias and unique preview hostnames are covered. Stop if this cannot be configured or if unexpected charges are presented.
- In the Pages project choose Create a new deployment, choose **Preview** (not Production), and enter branch phone-beta. Upload the SAME harmless probe ZIP, not MGS.
- Record the actual alias and unique preview URL from the dashboard privately.

## 3. Validate the harmless preview

| Check | Required result |
| --- | --- |
| Unauthenticated private browser, alias and unique preview URL | Access login, never probe content |
| Direct URLs /beta-start.html, /reference.html, /system-path.html, /testing.html, /beta-local-guard.js, /styles.css, /structured-system-records.js plus / and /index.html on both hosts | Access login, no probe or application content |
| Explicitly allowed identity | Access succeeds and placeholder is visible |
| Non-allowlisted identity | Access denied, no probe content |
| Bare project pages.dev origin | Only harmless placeholder; never MGS |
| Custom domains | None attached |

The optional [anonymous smoke tool](../scripts/check-preview-access.py) checks all 18 alias/unique-host requests from an authorized workstation; it does not replace allowed and denied identity checks. Record the results locally, not in this public repository. Do not paste tokens, tester emails, login redirect URLs or credentials into GitHub. If a check fails, keep the application offline and correct the policy.

## 4. Application upload is a separate gate

Only after all probe checks pass and an owner-controlled package has been built and verified against candidate 6836b253854a8715f6868e1504f7106f0cd57484 using the [handoff runbook](phone-beta-deployment.md), select Create a new deployment > Preview > existing phone-beta branch. Upload only the extracted mgs-phone-beta directory or its verified ZIP with application files at the archive root; never upload the enclosing handoff directory or source repository. Confirm the screen explicitly says Preview before deploying. Keep production as the harmless probe. Repeat all access checks against the NEW unique preview URL and alias, verify authorized response headers and local-only behavior, then begin physical iPhone acceptance at /beta-start.html. No actual project or patient data; technical review remains separate. If exposure is detected, remove or restrict the affected deployment immediately and verify it is inaccessible.

## Sources checked 2026-12-31

- https://developers.cloudflare.com/pages/get-started/direct-upload/ — supports ZIP/folder dashboard upload and explicit preview deployment selection.
- https://developers.cloudflare.com/pages/configuration/preview-deployments/ — preview Access policy does not secure the production hostname or custom domains.

Status: written procedure only. No authenticated Cloudflare session, live hosting evidence, retained application package, physical iPhone test, or technical signoff is established by this document.
