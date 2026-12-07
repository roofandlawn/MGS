#!/usr/bin/env python3
"""Main correction form, isolated loopback queue, at both phone widths."""
import functools
import pathlib
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parents[1]
PROJECT = "22222222-2222-4222-8222-222222222222"
ALARM = "33333333-3333-4333-8333-333333333333"
KEY = "mgs-audit-form-qa-v1"

def run(browser, url, width):
    page = browser.new_page(viewport={"width":width,"height":844})
    errors, external, dialogs = [], [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: (dialogs.append(d.message), d.dismiss()))
    def guard(route):
        if route.request.url.startswith(url.rsplit("/",1)[0]+"/") and route.request.method=="GET":
            route.continue_()
        else:
            external.append(route.request.url)
            route.abort()
    page.route("**/*",guard)
    try:
        page.goto(url+"?mgsAuditFormQA=1")
        page.evaluate("""({key,project,alarm})=>{
            localStorage.setItem('mgs-prototype-v3', JSON.stringify({projects:[{id:'normal',name:'Normal workspace marker'}],selectedProjectId:'normal'}));
            localStorage.setItem(key, JSON.stringify({selectedProjectId:project,projects:[{
              id:project,name:'Synthetic QA',tasks:[],systemScope:['oxygen'],outlets:[],photos:[],tests:[],
              alarms:[{id:alarm,type:'Area alarm',location:'OR 1',status:'Not checked'}]
            }]}));
        }""",{"key":KEY,"project":PROJECT,"alarm":ALARM})
        page.reload()
        page.locator('.tab[data-tab="alarms"]').click()
        expect(page.locator("#selectedTitle")).to_have_text("Synthetic QA")
        expect(page.locator("[data-qa-pending]")).to_have_text("0")
        page.locator("[data-review-panel][data-review-key]").first.click()
        form=page.locator("#areaAlarmCorrectionForm")
        form.locator('[name="foreman"]').fill("Synthetic foreman")
        form.locator('[name="note"]').fill("Sample correction; recheck outstanding.")
        form.locator('button[type="submit"]').click()
        expect(page.locator("[data-qa-pending]")).to_have_text("1")
        note=page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).projects[0].auditLog[0]",KEY)
        assert note["stagingEventId"]
        page.reload()
        page.locator('.tab[data-tab="alarms"]').click()
        expect(page.locator("[data-qa-pending]")).to_have_text("1")
        # Simulate an erased queue; the persisted field event retains its ID.
        page.evaluate("()=>Object.keys(localStorage).filter(k=>k.startsWith('mgs.synthetic-audit-form:')).forEach(k=>localStorage.removeItem(k))")
        page.reload()
        page.locator('.tab[data-tab="alarms"]').click()
        expect(page.locator("[data-qa-local]")).to_have_text("1")
        page.locator("[data-audit-stage-retry]").click()
        expect(page.locator("[data-qa-pending]")).to_have_text("1")
        assert page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).projects[0].auditLog.length",KEY)==1
        assert page.evaluate("(key)=>Object.keys(localStorage).some(k=>k.startsWith('mgs.synthetic-audit-form:') && k.endsWith(key))",note["stagingEventId"])
        assert "SYNTHETIC QA" in page.locator("#report").text_content()
        page.goto(url)
        expect(page.locator("#selectedTitle")).to_have_text("Normal workspace marker")
        assert page.locator("#auditFormStagingStatus").count()==0
        assert not errors, errors
        assert not dialogs, dialogs
        assert not external, external
    finally:
        page.close()

def main():
    server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    thread=threading.Thread(target=server.serve_forever,daemon=True)
    thread.start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
            try:
                for width in (320,390): run(browser,f"http://127.0.0.1:{server.server_port}/index.html",width)
            finally: browser.close()
    finally:
        server.shutdown();server.server_close();thread.join(timeout=2)
    print("Main correction form staging queue checks passed.")

if __name__=="__main__": main()
