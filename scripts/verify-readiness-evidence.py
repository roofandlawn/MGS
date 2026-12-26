#!/usr/bin/env python3
"""Regression test for readiness evidence isolation and failed local writes.

Run: python -m pip install playwright
     python -m playwright install chromium webkit
     python scripts/verify-readiness-evidence.py
Uses synthetic projects in an isolated browser context; no production data.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = "mgs-prototype-v3"


def run(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 740})
    try:
        page.goto(url)
        page.evaluate("""key => localStorage.setItem(key, JSON.stringify({
            selectedProjectId: 'A', projects: [
                {id: 'A', name: 'Synthetic A'}, {id: 'B', name: 'Synthetic B'}
            ]
        }))""", KEY)
        page.reload()
        item = page.locator('.ready-item[data-evidence-key="installerTesting"]')
        item.locator(".evidence-toggle").click()
        field = item.locator('[data-evidence-field="note"]')
        select = page.locator("#projectSelect")

        def snapshot():
            return page.evaluate("key => JSON.parse(localStorage.getItem(key))", KEY)

        def note(state, project):
            record = next(p for p in state["projects"] if p["id"] == project)
            return record.get("verifierEvidence", {}).get("installerTesting", {}).get("note", "")

        # Dispatch input and selection in one event-loop turn, without blur.
        field.evaluate("""el => {
            el.value = 'A only';
            el.dispatchEvent(new Event('input', {bubbles: true}));
            const select = document.querySelector('#projectSelect');
            select.value = 'B';
            select.dispatchEvent(new Event('change', {bubbles: true}));
        }""")
        page.wait_for_timeout(450)  # longer than the former debounce
        state = snapshot()
        assert note(state, "A") == "A only", state
        assert note(state, "B") == "", state
        assert field.input_value() == ""
        field.fill("B only")
        select.select_option("A")
        assert field.input_value() == "A only"
        assert note(snapshot(), "B") == "B only"

        # Simulate quota denial after a genuine saved value exists.
        page.evaluate("""() => {
            window.originalSetItem = Storage.prototype.setItem;
            Storage.prototype.setItem = function() {
                throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
            };
        }""")
        field.fill("unsaved edit")
        assert "Not saved" in item.locator(".evidence-save-state").inner_text()
        assert field.input_value() == "A only"
        assert note(snapshot(), "A") == "A only"
        assert "Could not save" in page.locator("#projectSaveStatus").inner_text()

        page.once("dialog", lambda dialog: dialog.accept())
        item.locator(".evidence-clear").click()
        assert "Not saved" in item.locator(".evidence-save-state").inner_text()
        assert field.input_value() == "A only"
        assert note(snapshot(), "A") == "A only"

        # Failed in-memory mutations must not be committed by a later successful save.
        page.evaluate("() => { Storage.prototype.setItem = window.originalSetItem; }")
        select.select_option("B")
        assert note(snapshot(), "A") == "A only"
        assert note(snapshot(), "B") == "B only"
        page.reload()
        assert select.input_value() == "B"
        select.select_option("A")
        assert field.input_value() == "A only"
    finally:
        page.close()


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0),
                                 partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/testing.html"
    try:
        with sync_playwright() as p:
            for engine in (p.chromium, p.webkit):
                browser = engine.launch(headless=True)
                try:
                    for width in (320, 390):
                        run(browser, url, width)
                        print(f"PASS {engine.name} {width}px")
                finally:
                    browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
