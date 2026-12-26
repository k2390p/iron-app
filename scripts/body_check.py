"""Physique card, Sunday measurements and zoomable charts render and respond (simulated three weeks of data)."""
import json
from datetime import date, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "shots"
URL = "http://localhost:4173/iron-app/"
start = date(2026, 12, 23)
weights = [{"date": str(start + timedelta(d)), "kg": round(92 - d * 0.17 + (0.3 if d % 3 == 0 else 0), 1)} for d in range(19)]
food = {str(start + timedelta(d)): [{"id": f"f{d}", "itemId": "whey", "name": "Whey", "protein": 120 + d * 2, "kcal": 1800 + d * 10, "qty": 1, "ts": 1}] for d in range(19)}
waist = [
    {"date": "2026-12-27", "cm": 107.5, "neck": 40.6, "chest": 108, "hips": 106, "arm": 38, "thigh": 61},
    {"date": "2027-01-03", "cm": 105.8, "neck": 40.4, "chest": 107.2, "hips": 105.2, "arm": 38, "thigh": 60.6},
]
state = {"sessions": [], "activeId": None, "weights": weights, "food": food, "swaps": {}, "customFoods": [], "activity": {},
         "water": {}, "sleep": {}, "waist": waist, "meals": [], "checkins": [],
         "settings": {"proteinTarget": 160, "kcalTarget": 1900, "waterTarget": 3500}}
errors = []

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 393, "height": 852}, device_scale_factor=2)
    page.clock.set_fixed_time("2027-01-10T08:00:00+05:30")
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(f"localStorage.setItem('iron-v2', {json.dumps(json.dumps({'state': state, 'version': 1}))})")
    page.goto(URL)
    page.wait_for_timeout(700)
    assert page.locator(".checkin-card", has_text="Sunday measurements").count() == 1
    page.locator(".checkin-card", has_text="Sunday measurements").click()
    page.wait_for_timeout(500)

    card = page.locator(".body-card")
    card.scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    card.screenshot(path=OUT / "b1-body-card.png")
    print("table:", card.locator(".measure-table").inner_text().replace("\n", " | "))

    card.get_by_role("button", name="Log Sunday measurements").click()
    page.wait_for_timeout(300)
    for k, v in [("Waist", "41.1"), ("Neck", "15.9"), ("Chest", "42.1"), ("Hips", "41.2"), ("Arm", "15"), ("Thigh", "23.8")]:
        page.locator(".measure-row").filter(has=page.get_by_text(k, exact=True)).locator("input").fill(v)
    print("bf:", page.locator(".measure-bf").inner_text())
    page.locator(".sheet").screenshot(path=OUT / "b2-measure-sheet.png")
    page.locator(".sheet").get_by_role("button", name="Save").click()
    page.wait_for_timeout(400)
    print("after save:", card.locator(".phys-row").inner_text().replace("\n", " | "))

    card.locator(".phys-row").click()
    page.wait_for_timeout(600)
    page.locator(".sheet").screenshot(path=OUT / "b3-physique-sheet.png")
    page.locator(".sheet .seg button").first.click()
    page.wait_for_timeout(600)
    page.locator(".sheet").screenshot(path=OUT / "b4-physique-start.png")
    page.locator(".sheet-head").get_by_role("button", name="Done").click()
    page.wait_for_timeout(300)

    card.locator(".zoomable").click()
    page.wait_for_timeout(400)
    svg = page.locator(".sheet svg.chart.big")
    box = svg.bounding_box()
    page.mouse.click(box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.5)
    print("bf zoom:", page.locator(".chart-readout").inner_text())
    page.locator(".sheet-head").get_by_role("button", name="Done").click()
    page.wait_for_timeout(300)

    page.locator(".zoomable").first.click()
    page.wait_for_timeout(400)
    svg = page.locator(".sheet svg.chart.big")
    box = svg.bounding_box()
    page.mouse.click(box["x"] + box["width"] * 0.15, box["y"] + box["height"] * 0.5)
    print("weight zoom:", page.locator(".chart-readout").inner_text())
    page.locator(".sheet .chart-ranges button", has_text="4 weeks").click()
    page.wait_for_timeout(300)
    page.locator(".sheet").screenshot(path=OUT / "b5-weight-zoom.png")
    page.locator(".sheet-head").get_by_role("button", name="Done").click()
    page.wait_for_timeout(300)

    bars = page.locator(".card", has=page.locator(".metric-seg button", has_text="Protein")).locator(".zoomable")
    bars.click()
    page.wait_for_timeout(400)
    page.locator(".sheet .chart-ranges button", has_text="30 days").click()
    svg = page.locator(".sheet svg.chart.big")
    box = svg.bounding_box()
    page.mouse.click(box["x"] + box["width"] * 0.8, box["y"] + box["height"] * 0.6)
    print("bars zoom:", page.locator(".chart-readout").inner_text())
    page.locator(".sheet").screenshot(path=OUT / "b6-bars-zoom.png")
    b.close()

assert not errors, errors
print("body check passed")
