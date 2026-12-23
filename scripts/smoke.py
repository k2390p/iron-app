"""Click through the main flows at iPhone size and save screenshots."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "http://localhost:4173/iron-app/"
OUT = Path(__file__).resolve().parent.parent / "shots"
OUT.mkdir(exist_ok=True)
errors = []

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: m.type == "error" and errors.append(m.text))
    page.goto(URL)
    page.wait_for_timeout(800)
    page.screenshot(path=OUT / "1-today.png")

    page.fill("input[placeholder='10000']", "8450")
    page.fill("input[placeholder='700']", "640")
    page.locator(".activity-row button").click()
    page.locator(".activity-row").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "1b-activity.png")
    page.locator(".card", has_text="Last night's sleep").locator(".step-btn").first.click()
    page.locator(".card", has_text="Last night's sleep").locator(".step-btn").first.click()
    page.locator(".seg.wide button", has_text="OK").click()
    page.locator(".card", has_text="Last night's sleep").locator(".btn-primary").click()
    for label in ["+ 500", "+ Glass 250", "+ 1 L"]:
        page.locator(".water-btns button", has_text=label).click()
    page.locator(".card", has_text="Last night's sleep").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "1c-sleep-water.png")
    page.locator(".scroller").evaluate("el => el.scrollTo(0, 0)")
    page.wait_for_timeout(200)
    page.get_by_role("button", name="Start workout").click()
    page.wait_for_timeout(300)
    page.locator(".warm-item").first.click()
    page.locator(".ramp-chip").first.click()
    page.screenshot(path=OUT / "2-workout.png")
    page.locator(".ramp").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "2b-ramp.png")

    page.get_by_role("button", name="Log set").first.click()
    page.wait_for_timeout(1200)
    page.screenshot(path=OUT / "3-after-set1.png")

    # mark set 2 as too easy (RIR 4+) to check calibration hint for set 3
    page.get_by_role("button", name="Skip rest").click()
    page.locator(".chip", has_text="4+").first.click()
    page.get_by_role("button", name="Log set").first.click()
    page.wait_for_timeout(400)
    page.screenshot(path=OUT / "4-calibrated.png")

    page.get_by_role("button", name="Food").click()
    page.wait_for_timeout(300)
    for name in ["Whey scoop", "Whey scoop", "Amul blueberry shake", "Dal 1 katori"]:
        page.locator(".food-tile", has_text=name).click()
    page.wait_for_timeout(500)
    page.screenshot(path=OUT / "5-food.png", full_page=False)

    page.get_by_role("button", name="Today").click()
    page.wait_for_timeout(300)
    page.screenshot(path=OUT / "6-today-active.png")

    page.get_by_role("button", name="Train").click()
    page.wait_for_timeout(300)
    page.get_by_role("button", name="Finish", exact=True).click()
    page.wait_for_timeout(300)
    page.screenshot(path=OUT / "7-finish.png")
    page.get_by_role("button", name="Save workout").click()
    page.wait_for_timeout(300)
    page.locator(".summary-screen").get_by_role("button", name="Done").click()

    page.get_by_role("button", name="Progress").click()
    page.wait_for_timeout(400)
    page.screenshot(path=OUT / "8-progress.png")
    page.fill("input[placeholder='cm at the navel']", "104.5")
    page.locator(".card", has_text="Waist").locator(".btn-primary").click()
    page.locator(".cal-day.done").first.click()
    page.wait_for_timeout(300)
    page.screenshot(path=OUT / "8b-day-sheet.png")
    page.locator(".sheet-head .link").click()
    page.locator(".section-title", has_text="Weight vs target").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "8c-charts.png")
    page.locator(".metric-seg button", has_text="Water").click()
    page.locator(".section-title", has_text="Daily habits").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "8d-bars.png")
    page.locator(".lift-row").first.click()
    page.wait_for_timeout(300)
    page.screenshot(path=OUT / "8e-lift.png")
    page.locator(".sheet-head .link").click()

    # next session plan should reflect history
    page.get_by_role("button", name="Train").click()
    page.wait_for_timeout(300)
    page.screenshot(path=OUT / "9-train.png")

    page.get_by_role("button", name="Upper — Pump").click()
    page.get_by_role("button", name="Start Day 6").click()
    page.wait_for_timeout(300)
    page.get_by_role("button", name="Log set").first.click()
    page.wait_for_timeout(900)
    page.screenshot(path=OUT / "10-pair.png")
    rest = ".rest-panel, .rest-pill"
    print("rest after A1 (expect 0):", page.locator(rest).count())
    page.get_by_role("button", name="Log set").first.click()
    page.wait_for_timeout(900)
    print("rest after A2 (expect 1):", page.locator(rest).count())
    page.screenshot(path=OUT / "11-after-pair.png")
    b.close()

print("errors:", errors or "none")
