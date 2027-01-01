#!/usr/bin/env python3
"""Exercise the staging-only audit synchronization preview at phone widths."""
from __future__ import annotations
import functools
import pathlib
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parents[1]
A = "11111111-1111-4111-8111-111111111111"
B = "55555555-5555-4555-8555-555555555555"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run_width(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 844}, is_mobile=True, has_touch=True)
    errors, unexpected = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    allowed = {url, url.rsplit("/qa/", 1)[0] + "/audit-outbox.js"}
    def guard(route):
        if route.request.url in allowed and route.request.method == "GET":
            route.continue_()
        else:
            unexpected.append(route.request.url)
            route.abort()
    page.route("**/*", guard)

    def counts(local, pending, confirmed):
        for key, value in (("local", local), ("pending", pending), ("confirmed", confirmed)):
            expect(page.locator("#" + key)).to_have_text(str(value))

    def check_layout():
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), f"Horizontal overflow at {width}px"
        for control in page.locator("button, select").all():
            if control.is_visible():
                bounds = control.bounding_box()
                assert bounds and bounds["height"] >= 44, f"Small control at {width}px: {control.inner_text()}"

    try:
        page.goto(url, wait_until="domcontentloaded")
        expect(page.locator(".notice")).to_contain_text("no real project data")
        expect(page.locator(".notice")).to_contain_text("independent ASSE 6030 verification")
        expect(page.locator("#offline")).to_be_checked()
        counts(0, 0, 0)
        check_layout()
        page.locator("#save").click()
        counts(1, 0, 0)
        expect(page.locator("#sync")).to_be_disabled()
        event = page.locator("#records li").inner_text().split("Event: ")[1].splitlines()[0]
        page.get_by_role("button", name="Queue this note").click()
        counts(0, 1, 0)
        page.locator("#sync").click()
        expect(page.locator("#message")).to_contain_text("1 still pending")
        counts(0, 1, 0)
        page.reload(wait_until="domcontentloaded")
        counts(0, 1, 0)
        expect(page.locator("#records")).to_contain_text(event)
        page.locator("#account").select_option(B)
        counts(0, 0, 0)
        expect(page.locator("#records")).not_to_contain_text(event)
        expect(page.locator("#sync")).to_be_disabled()
        page.locator("#save").click()
        counts(1, 0, 0)
        page.locator("#account").select_option(A)
        counts(0, 1, 0)
        page.locator("#offline").uncheck()
        page.locator("#sync").click()
        expect(page.locator("#message")).to_contain_text("1 demo receipt(s) confirmed")
        counts(0, 0, 1)
        expect(page.locator("#records")).to_contain_text("Demo server confirmed")
        expect(page.locator("#records")).to_contain_text("Simulated receipt time")
        expect(page.locator("#records")).to_contain_text(event)
        expect(page.locator("#sync")).to_be_disabled()
        check_layout()
        page.reload(wait_until="domcontentloaded")
        counts(0, 0, 1)
        expect(page.locator("#records li")).to_have_count(1)
        expect(page.locator("#records")).to_contain_text(event)
        page.locator("#account").select_option(B)
        counts(1, 0, 0)
        assert page.evaluate("localStorage.length") == 0, "Preview must not write application local storage"
        assert page.evaluate("Object.keys(sessionStorage).every(k => k.startsWith('mgs.synthetic-audit-preview:'))")
        assert not errors, f"JS errors at {width}px: {errors}"
        assert not unexpected, f"Unexpected network requests: {unexpected}"
    finally:
        page.close()


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    url = f"http://127.0.0.1:{server.server_port}/qa/audit-sync-preview.html"
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True, args=["--no-sandbox"])
            try:
                for width in (320, 390):
                    run_width(browser, url, width)
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)
    print("Audit sync preview mobile regression passed at 320px and 390px.")


if __name__ == "__main__":
    main()
