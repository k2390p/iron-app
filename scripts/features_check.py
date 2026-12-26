"""Walk the rest timer, form guide, plates, summary, food, Health import and check-in flows; save screenshots."""
import json
from datetime import datetime
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "shots"
URL = "http://localhost:4173/iron-app/"
WEEK = 2 * 86400000

dump = next(iter(json.loads((OUT / "fs-dump.json").read_text()).values()))
sess = dump["s_mxzybcmlwqpec"]
sess = {**sess, "date": "2026-12-21", "startedAt": sess["startedAt"] - WEEK, "endedAt": sess["endedAt"] - WEEK,
        "sets": [{**s, "ts": s["ts"] - WEEK} for s in sess["sets"]]}
base = {"sessions": [sess], "activeId": None, "weights": [], "food": {"2026-12-23": dump["f_2026-12-23"]["entries"]},
        "swaps": {}, "customFoods": [], "activity": {}, "water": {}, "sleep": {}, "waist": [], "meals": [], "checkins": [],
        "settings": {"proteinTarget": 160, "kcalTarget": 1900, "waterTarget": 3500}}
errors = []


def open_page(b, state, clock=None):
    ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, timezone_id="Asia/Kolkata")
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin="http://localhost:4173")
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    if clock:
        page.clock.set_fixed_time(clock)
    page.add_init_script(
        f"if (!sessionStorage.getItem('seeded')) {{ localStorage.setItem('iron-v2', {json.dumps(json.dumps({'state': state, 'version': 1}))}); sessionStorage.setItem('seeded', '1') }}"
    )
    page.goto(URL)
    page.wait_for_timeout(700)
    return page


with sync_playwright() as p:
    b = p.chromium.launch()

    # Workout
    page = open_page(b, base)
    page.get_by_role("button", name="Do a different day").click()
    page.locator(".list-btn", has_text="Day 1").click()
    page.wait_for_timeout(400)
    page.locator(".ex-card.open").screenshot(path=OUT / "f1-card.png")
    page.get_by_role("button", name="Log set").click()
    page.wait_for_timeout(500)
    page.locator("[data-rest-target]").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "f2-rest-panel.png")
    page.locator(".tabbar .tab", has_text="Food").click()
    page.wait_for_timeout(400)
    page.screenshot(path=OUT / "f3-rest-pill.png")
    assert page.locator(".rest-pill").count() == 1, "pill should show away from the panel"
    page.locator(".rest-pill").click()
    page.wait_for_timeout(700)
    assert page.locator(".rest-pill").count() == 0, "pill should hide when panel is visible"
    page.get_by_role("button", name="Skip rest").click()
    page.wait_for_timeout(300)
    # set 2: 50 × 9 → rep record
    editor = page.locator(".editor").first
    for _ in range(2):
        editor.locator(".stepper").nth(1).get_by_label("increase").click()
    editor.get_by_role("button", name="0", exact=True).click()
    page.wait_for_timeout(200)
    editor.screenshot(path=OUT / "f4-nudge.png")
    editor.get_by_role("button", name="Log set").click()
    page.wait_for_timeout(300)
    bonus = page.locator(".rest-bonus").count()
    page.locator(".ex-head", has_text="Lat pulldown").click()
    page.wait_for_timeout(500)
    page.locator(".ex-card.open .cue-line").click()
    page.wait_for_timeout(400)
    page.screenshot(path=OUT / "f5-form.png")
    page.locator(".sheet-body").evaluate("el => el.parentElement.scrollTo(0, 99999)")
    page.wait_for_timeout(200)
    page.screenshot(path=OUT / "f5b-form-faq.png")
    page.locator(".sheet-head").get_by_role("button", name="Done").click()
    page.get_by_role("button", name="Finish workout").click()
    page.get_by_role("button", name="Save workout").click()
    page.wait_for_timeout(900)
    page.screenshot(path=OUT / "f6-summary.png")
    page.get_by_role("button", name="Done").click()

    # Food
    page.locator(".tabbar .tab", has_text="Food").click()
    page.wait_for_timeout(300)
    page.locator(".section-title", has_text="Fill the gap").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "f7-gap.png")
    page.locator(".food-tile", has_text="Whey").click()
    page.locator(".food-tile", has_text="Whey").click()
    page.wait_for_timeout(200)
    page.locator(".section-title", has_text="Logged").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "f8-undo.png")
    page.locator(".undo-toast button").click()
    page.locator(".food-tile", has_text="New meal").click()
    page.wait_for_timeout(300)
    page.get_by_placeholder("Name (e.g. Usual dinner)").fill("Paneer dinner")
    for name in ["Palak paneer", "Dal", "Phulka", "Phulka", "Curd"]:
        page.locator(".meal-item", has_text=name).get_by_role("button", name="+").click()
    page.screenshot(path=OUT / "f9-meal.png")
    page.get_by_role("button", name="Save meal").click()
    page.locator(".food-tile.meal").click()
    page.wait_for_timeout(200)
    page.locator(".section-title", has_text="Meals").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "f10-meal-added.png")

    # Health paste
    page.locator(".tabbar .tab", has_text="Today").click()
    page.evaluate("navigator.clipboard.writeText('iron steps=8,412 kcal=612.4 date=2026-12-23')")
    page.get_by_role("button", name="Paste from Health").click()
    page.wait_for_timeout(300)
    page.get_by_role("button", name="Paste from Health").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "f11-health.png")
    act = page.evaluate("JSON.parse(localStorage.getItem('iron-v2')).state.activity")
    page.get_by_role("button", name="Set up shortcut").click()
    page.wait_for_timeout(300)
    page.screenshot(path=OUT / "f12-health-setup.png")

    # Weekly check-in on a Sunday with two weeks of data
    weights = [{"date": d, "kg": kg} for d, kg in [("2027-01-05", 90.4), ("2027-01-07", 90.2), ("2027-01-09", 90.1),
                                                     ("2027-01-12", 90.1), ("2027-01-14", 90.0), ("2027-01-16", 89.9)]]
    food = {f"2027-01-{d:02d}": [{"id": str(d), "itemId": "x", "name": "x", "protein": 158, "kcal": 1880, "qty": 1, "ts": 0}] for d in range(11, 18)}
    page2 = open_page(b, {**base, "weights": weights, "food": food}, clock=datetime(2027, 1, 17, 9, 0))
    page2.locator(".checkin-card", has_text="Weekly check-in").click()
    page2.wait_for_timeout(300)
    page2.screenshot(path=OUT / "f13-checkin.png")
    page2.get_by_role("button", name="Apply 1,800 kcal").click()
    kcal = page2.evaluate("JSON.parse(localStorage.getItem('iron-v2')).state.settings.kcalTarget")
    left = page2.locator(".checkin-card", has_text="Weekly check-in").count()

    b.close()

print("bonus shown:", bool(bonus), "| activity:", act, "| kcal after check-in:", kcal, "| card after:", left)
print("errors:", errors or "none")
