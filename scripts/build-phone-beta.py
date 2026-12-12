#!/usr/bin/env python3
"""Build a local-only, synthetic-data phone beta bundle from tracked MGS files.

Run at any checkout: python3 scripts/build-phone-beta.py /path/to/new-output
This does not deploy anything or provision any database.
"""
import argparse
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
ENTRY = (
    "index.html", "reference.html", "system-path.html", "testing.html",
    "oxygen-manifold.html", "medical-air.html", "vacuum-source.html",
    "wagd-source.html", "nitrous-manifold.html", "support-gases.html",
    "sync-validation-ui.css",
    # Loaded dynamically by scope-field-evidence-live.js, not HTML src/href tags.
    "structured-system-records.css",
    "structured-system-records.js", "canonical-system-records.js",
)
CSP = ("default-src 'self'; connect-src 'none'; script-src 'self'; "
       "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
       "font-src 'self' data:; object-src 'none'; base-uri 'none'; "
       "form-action 'none'; worker-src 'none'")
GUARD = """'use strict';
window.MGS_SUPABASE_CONFIG = Object.freeze({enabled: false, url: '', anonKey: ''});
document.addEventListener('DOMContentLoaded', () => {
  const notice = document.createElement('p');
  notice.className = 'no-print';
  notice.setAttribute('role', 'note');
  notice.style.cssText = 'margin:0;padding:12px;background:#fff0ce;color:#442c00;font-weight:700;text-align:center';
  notice.textContent = 'MGS PHONE BETA — fictional records only. Cloud sync unavailable. Not a verification or acceptance tool.';
  document.body.prepend(notice);
});
"""
LANDING = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MGS phone beta</title><link rel="stylesheet" href="styles.css"></head>
<body><main class="shell"><section class="panel">
<p class="eyebrow">MGS / private evaluation</p><h1>Medical Gas Systems</h1>
<p>NFPA 99 (2024) learning and field documentation prototype. Confirm the adopted edition and consult the applicable standard.</p>
<p><strong>Use fictional projects only.</strong> No patient information, actual hospital records, credentials, or real equipment photos. Records are browser-local and may be lost.</p>
<div style="display:grid;gap:12px">
<a class="primary nav-button" style="padding:14px" href="reference.html">Code reference / learning</a>
<a class="secondary nav-button" style="padding:14px" href="system-path.html">Systems &amp; drawings</a>
<a class="secondary nav-button" style="padding:14px" href="testing.html">Testing / documentation</a>
<a class="secondary nav-button" style="padding:14px" href="index.html">My projects / turnover</a>
</div><p>Not a substitute for qualified installation, code review or independent verification.</p>
</section></main></body></html>"""

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        for key, val in attrs:
            if key not in ("href", "src") or not val:
                continue
            u = urlsplit(val)
            if u.scheme or u.netloc or not u.path:
                continue
            self.paths.add(unquote(u.path))

def tracked_files():
    raw = subprocess.check_output(["git", "-C", str(ROOT), "ls-files", "-z"])
    return set(raw.decode("utf-8").split("\0")) - {""}

def bundle(out):
    tracked = tracked_files()
    files = {}
    pending = list(ENTRY)
    while pending:
        rel = pending.pop()
        if rel in files:
            continue
        path = ROOT / rel
        if (rel not in tracked or path.is_symlink() or
                not path.resolve().is_relative_to(ROOT) or not path.is_file()):
            raise ValueError("Missing or unsafe tracked asset: " + rel)
        if path.suffix.lower() not in (".html", ".css", ".js", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".woff2"):
            raise ValueError("Unexpected asset type: " + rel)
        data = path.read_bytes()
        files[rel] = data
        if path.suffix == ".html":
            parser = References()
            parser.feed(data.decode("utf-8"))
            for target in sorted(parser.paths):
                if target.startswith("/") or ".." in Path(target).parts:
                    raise ValueError("Unsupported relative asset: " + target)
                pending.append((Path(rel).parent / target).as_posix())
    # The existing app has a few dynamically created module links; ENTRY covers them.
    # This bundle does not copy the repo, migrations, QA scripts, config files, or .git.
    files["beta-start.html"] = LANDING.encode()
    files["beta-local-guard.js"] = GUARD.encode()
    injection = ('<head>\n<meta http-equiv="Content-Security-Policy" content="' + CSP +
                 '">\n<script src="/beta-local-guard.js"></script>')
    for rel, data in list(files.items()):
        if rel.endswith(".html"):
            page, count = re.subn(r"<head\s*>", lambda _: injection, data.decode("utf-8"), count=1, flags=re.I)
            if count != 1:
                raise ValueError("No head element in " + rel)
            files[rel] = page.encode()
    files["_headers"] = ("/*\n  Content-Security-Policy: " + CSP +
        "; frame-ancestors 'none'\n  Referrer-Policy: no-referrer\n"
        "  X-Content-Type-Options: nosniff\n  Cache-Control: no-store\n").encode()
    out = out.resolve()
    if out == ROOT or ROOT in out.parents:
        raise ValueError("Choose an output directory outside the repository.")
    out.mkdir(parents=True, exist_ok=False)
    for rel, data in sorted(files.items()):
        dest = out / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
    print(f"Built {len(files)} files in {out}. Entry: /beta-start.html")
    print("No hosting performed. Use a new private HTTPS origin with access controls.")
    print("Validate all mobile routes, print, and network blocking before inviting testers.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    bundle(args.output)
