"""Run the treadmill 4×4 finisher end to end with a fake clock: cues, pill, log, summary, early end."""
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
    page.on("dialog", lambda d: d.accept())
    page.clock.install()
    page.add_init_script(STUB)
    page.goto(URL)
    page.wait_for_timeout(500)
    said = lambda: page.evaluate("window.__said.splice(0)")
    run = lambda sec: (page.clock.run_for(int(sec * 1000)), page.wait_for_timeout(40))

    def start_day(title, n):
        page.locator(".tabbar .tab", has_text="Train").click()
        page.get_by_role("button", name=title).click()
        page.get_by_role("button", name=f"Start Day {n}").click()
        run(1)
        said()

    start_day("Back Width + Rear Delts + Biceps", 3)
    card = page.locator("[data-cardio]")
    card.scroll_into_view_if_needed()
    page.wait_for_timeout(200)
    card.screenshot(path=OUT / "v2-cardio-preview.png")
    print("preview:", card.inner_text().replace("\n", " | ")[:300])

    page.get_by_role("button", name="Start 4×4").click()
    run(1)
    print("warm:", said())
    run(181)
    print("round 1 start:", said())
    card.scroll_into_view_if_needed()
    page.wait_for_timeout(100)
    card.screenshot(path=OUT / "v2-cardio-hard.png")
    page.locator(".tabbar .tab", has_text="Today").click()
    run(1)
    print("pill:", page.locator(".cardio-pill").inner_text().replace("\n", " "))
    page.screenshot(path=OUT / "v2-cardio-pill.png")
    page.locator(".cardio-pill").click()
    page.wait_for_timeout(300)
    run(239)
    print("round 1 → easy:", said())
    card.screenshot(path=OUT / "v2-cardio-easy.png")
    page.get_by_role("button", name="Pause").click()
    run(60)
    paused_said = said()
    page.get_by_role("button", name="Resume").click()
    print("paused said:", paused_said, "| still easy:", "EASY" in card.inner_text().upper())
    for _ in range(60):
        run(30)
        if "Finisher done" in card.inner_text() or "FINISHER DONE" in card.inner_text():
            break
    print("rest of run:", said())
    page.wait_for_timeout(200)
    print("done card:", card.inner_text().replace("\n", " | ")[:200])
    page.get_by_role("button", name="Could talk in sentences").click()
    card.locator(".cardio-step").nth(1).get_by_role("button", name="+").click()
    page.wait_for_timeout(100)
    card.screenshot(path=OUT / "v2-cardio-done.png")
    page.get_by_role("button", name="Finish", exact=True).click()
    page.get_by_role("button", name="Save workout").click()
    page.wait_for_timeout(300)
    print("summary row:", page.locator(".summary-screen .sum-row", has_text="4×4").inner_text().replace("\n", " "))
    page.locator(".summary-screen").get_by_role("button", name="Done").click()

    # Day 6: next plan reflects "easy", full voice mode, then end early after one hard block.
    page.locator(".tabbar .tab", has_text="Train").click()
    page.get_by_role("button", name="Upper — Pump").click()
    print("train row:", page.locator(".plan-row", has_text="Finisher").inner_text().replace("\n", " "))
    page.get_by_role("button", name="Start Day 6").click()
    run(1)
    page.locator(".voice-btn").click()
    page.locator(".voice-opt", has_text="Full coach").click()
    page.locator(".sheet-head").get_by_role("button", name="Done").click()
    said()
    card.scroll_into_view_if_needed()
    print("plan 2:", card.inner_text().replace("\n", " | ")[:400])
    page.get_by_role("button", name="Start 4×4").click()
    run(1)
    page.get_by_role("button", name="Skip warm-up").click()
    run(1)
    for _ in range(9):
        run(30)
    print("full mode round 1:", said())
    page.get_by_role("button", name="End").click()
    page.wait_for_timeout(100)
    print("ended early:", card.inner_text().replace("\n", " | ")[:120])
    b.close()

print("errors:", errors or "none")
