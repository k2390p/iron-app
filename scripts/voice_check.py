"""Record what the voice coach says in each mode through a rest, a superset and the finish, using a fake clock."""
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent.parent / "shots"
URL = "http://localhost:4173/iron-app/"
STUB = """
window.__said = [];
const s = window.speechSynthesis;
s.speak = (u) => { if (u.text.trim()) window.__said.push(Math.round(performance.now() / 1000) + 's ' + u.text) };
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

    def rest_cycle():
        page.get_by_role("button", name="Log set").first.click()
        for sec in [2, 95, 75, 8, 4]:
            page.clock.run_for(sec * 1000)
            page.wait_for_timeout(30)
        return said()

    def set_mode(label):
        page.locator(".voice-btn").click()
        page.locator(".voice-opt", has_text=label).click()
        page.locator(".sheet-head").get_by_role("button", name="Done").click()
        said()

    page.get_by_role("button", name="Start workout").click()
    page.clock.run_for(1000)
    print("KEY start:", said())
    print("KEY rest:", rest_cycle())
    page.locator(".voice-btn").click()
    page.wait_for_timeout(200)
    page.screenshot(path=OUT / "v2-voice-sheet.png")
    page.locator(".voice-opt", has_text="Full coach").click()
    page.locator(".sheet-head").get_by_role("button", name="Done").click()
    said()
    print("FULL rest:", rest_cycle())
    set_mode("Off")
    print("OFF rest:", rest_cycle())
    set_mode("Key only")

    page.get_by_role("button", name="Finish", exact=True).click()
    page.get_by_role("button", name="Save workout").click()
    page.clock.run_for(1000)
    print("KEY finish:", said())
    page.locator(".summary-screen").get_by_role("button", name="Done").click()

    page.locator(".tabbar .tab", has_text="Train").click()
    page.get_by_role("button", name="Upper — Pump").click()
    page.get_by_role("button", name="Start Day 6").click()
    page.clock.run_for(1000)
    said()
    page.get_by_role("button", name="Log set").first.click()
    page.clock.run_for(500)
    print("KEY superset A1 → A2:", said())
    page.get_by_role("button", name="Log set").first.click()
    for sec in [2, 30, 20, 6]:
        page.clock.run_for(sec * 1000)
    print("KEY after A2:", said())
    b.close()

print("errors:", errors or "none")
