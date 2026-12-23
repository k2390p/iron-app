"""Record what the voice coach says through a rest, a superset and the finish, using a fake clock."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent.parent / "shots"
URL = "http://localhost:4173/iron-app/"
STUB = """
window.__said = [];
const s = window.speechSynthesis;
s.speak = (u) => { if (u.text.trim()) window.__said.push(Math.round(performance.now() / 1000) + 's ' + u.text + (u.volume === 0 ? ' [silent]' : '')) };
s.cancel = () => {};
"""
errors = []

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, timezone_id="Asia/Kolkata")
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.clock.install()
    page.add_init_script(STUB)
    page.goto(URL)
    page.wait_for_timeout(500)
    said = lambda: page.evaluate("window.__said.splice(0)")

    page.get_by_role("button", name="Start workout").click()
    page.clock.run_for(1000)
    page.screenshot(path=OUT / "v1-header.png", clip={"x": 0, "y": 0, "width": 393, "height": 140})
    print("start:", said())
    page.get_by_role("button", name="Log set").first.click()
    for sec in [2, 95, 75, 8, 4]:
        page.clock.run_for(sec * 1000)
        page.wait_for_timeout(50)
    print("rest 1:", said())

    # mute, log another set: nothing should be said
    page.locator(".voice-btn").click()
    page.get_by_role("button", name="Log set").first.click()
    page.clock.run_for(200000)
    print("muted:", said())
    page.locator(".voice-btn").click()
    said()

    page.get_by_role("button", name="Finish", exact=True).click()
    page.get_by_role("button", name="Save workout").click()
    page.clock.run_for(1000)
    print("finish:", said())
    page.locator(".summary-screen").get_by_role("button", name="Done").click()

    page.locator(".tabbar .tab", has_text="Train").click()
    page.get_by_role("button", name="Upper — Pump").click()
    page.get_by_role("button", name="Start Day 6").click()
    page.clock.run_for(1000)
    said()
    page.get_by_role("button", name="Log set").first.click()
    page.clock.run_for(500)
    print("superset A1 → A2:", said())
    page.get_by_role("button", name="Log set").first.click()
    for sec in [2, 30, 20, 6]:
        page.clock.run_for(sec * 1000)
    print("after A2 (60 s rest):", said())
    b.close()

print("errors:", errors or "none")
