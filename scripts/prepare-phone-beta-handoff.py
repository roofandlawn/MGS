#!/usr/bin/env python3
"""Create a private local handoff from the tested MGS phone beta revision.

No upload, hosting, credentials, or database access. Requires Python 3.9+ and Git.
Run: python3 scripts/prepare-phone-beta-handoff.py ~/mgs-private-handoff
"""
import argparse
import hashlib
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

PIN = "6836b253854a8715f6868e1504f7106f0cd57484"
SOURCE = "https://github.com/roofandlawn/MGS.git"
REQUIRED = {
    "beta-start.html", "index.html", "reference.html", "system-path.html",
    "testing.html", "_headers", "beta-local-guard.js",
    "structured-system-records.css", "structured-system-records.js",
    "canonical-system-records.js",
}
FORBIDDEN = {".git", ".env", "supabase", "scripts", "qa"}


def git(*args, cwd=None):
    return subprocess.check_output(["git", *args], cwd=cwd, text=True).strip()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def validate(root):
    files = {}
    for path in sorted(root.rglob("*")):
        rel = path.relative_to(root)
        if path.is_symlink() or any(part.lower() in FORBIDDEN or
                                   part.lower().startswith(".env.")
                                   for part in rel.parts):
            raise ValueError("Unsafe package entry: " + str(rel))
        if path.is_dir():
            continue
        if not path.is_file() or path.stat().st_size > 25 * 1024 * 1024:
            raise ValueError("Unsupported package entry: " + str(rel))
        if path.name != "_headers" and path.suffix.lower() not in {
            ".html", ".css", ".js", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".woff2"
        }:
            raise ValueError("Unexpected asset: " + str(rel))
        data = path.read_bytes()
        if path.suffix == ".html" and not all(
            token in data for token in (b"connect-src 'none'", b"/beta-local-guard.js")
        ):
            raise ValueError("Missing local-only guard: " + str(rel))
        files[rel.as_posix()] = digest(data)
    if not REQUIRED <= files.keys():
        raise ValueError("Required files missing: " + str(REQUIRED - files.keys()))
    if len(files) > 1000:
        raise ValueError("Too many files for Pages dashboard upload")
    headers = (root / "_headers").read_text()
    if not all(x in headers for x in ("connect-src 'none'", "frame-ancestors 'none'", "Cache-Control: no-store")):
        raise ValueError("Missing restrictive headers")
    if "enabled: false" not in (root / "beta-local-guard.js").read_text():
        raise ValueError("Cloud sync guard not disabled")
    return files


def make_zip(root, dest, hashes):
    with zipfile.ZipFile(dest, "x", compression=zipfile.ZIP_DEFLATED) as archive:
        for name in sorted(hashes):
            archive.write(root / name, name)
    with zipfile.ZipFile(dest) as archive:
        names = archive.namelist()
        if len(names) != len(hashes) or set(names) != set(hashes) or archive.testzip() is not None:
            raise ValueError("ZIP contents invalid")
        for name, expected in hashes.items():
            if digest(archive.read(name)) != expected:
                raise ValueError("ZIP digest mismatch: " + name)


def prepare(output, source):
    output = output.expanduser().resolve()
    if output.exists() or not output.parent.is_dir():
        raise ValueError("Choose a new output directory under an existing parent")
    # Keep package and manifests outside any source checkout.
    try:
        repo = Path(git("rev-parse", "--show-toplevel", cwd=Path(__file__).resolve().parent))
    except subprocess.CalledProcessError:
        repo = None
    local_source = Path(source).expanduser()
    if local_source.exists():
        local_source = local_source.resolve()
        source = str(local_source)
        if output == local_source or local_source in output.parents:
            raise ValueError("Output must be outside the source repository")
    if repo and (output == repo or repo in output.parents):
        raise ValueError("Output must be outside the script repository")
    with tempfile.TemporaryDirectory(prefix="mgs-source-") as tmp, tempfile.TemporaryDirectory(
        prefix=".mgs-handoff-", dir=output.parent
    ) as stage:
        checkout = Path(tmp) / "checkout"
        subprocess.run(["git", "clone", "--no-checkout", "--", source, str(checkout)], check=True)
        git("checkout", "--detach", PIN, cwd=checkout)
        if git("rev-parse", "HEAD", cwd=checkout) != PIN or git("status", "--porcelain", cwd=checkout):
            raise ValueError("Checkout is not the clean pinned release")
        handoff = Path(stage) / "handoff"
        handoff.mkdir()
        bundle = handoff / "mgs-phone-beta"
        subprocess.run([sys.executable, str(checkout / "scripts/build-phone-beta.py"), str(bundle)], cwd=checkout, check=True)
        hashes = validate(bundle)
        archive = handoff / "mgs-phone-beta.zip"
        make_zip(bundle, archive, hashes)
        (handoff / "SHA256SUMS.txt").write_text(
            "".join(f"{value}  {name}\n" for name, value in sorted(hashes.items())), encoding="utf-8"
        )
        (handoff / "RELEASE.txt").write_text(
            f"Source SHA: {PIN}\nQA run: 51627453618\nFiles: {len(hashes)}\n"
            f"ZIP SHA-256: {digest(archive.read_bytes())}\n"
            "Synthetic-data beta only. Not technical approval. No hosting performed.\n"
            "Upload only the mgs-phone-beta directory to an authenticated preview branch "
            "after the runbook access probe passes. Keep ZIP and manifests private.\n",
            encoding="utf-8",
        )
        if output.exists():
            raise ValueError("Output appeared during build; refusing to overwrite")
        handoff.rename(output)
    print("Private local handoff:", output)
    print("No deployment. Read RELEASE.txt and the hosted access gate before upload.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--source", default=SOURCE, help="Optional local MGS clone")
    args = parser.parse_args()
    prepare(args.output, args.source)
