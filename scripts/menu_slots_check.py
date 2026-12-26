"""Today's menu: items repeated across slots (whey, Amul shake) tick and untick only the slot you tap."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "shots"
URL = "http://localhost:4173/iron-app/"
state = {"sessions": [], "activeId": None, "weights": [], "food": {}, "swaps": {}, "customFoods": [], "activity": {},
         "water": {}, "sleep": {}, "waist": [], "meals": [], "checkins": [],
         "settings": {"proteinTarget": 160, "kcalTarget": 1900, "waterTarget": 3500}}
errors = []


def ticked(page):
    out = {}
    for slot in page.locator(".menu-slot").all():
        label = slot.locator(".menu-slot-head span").first.inner_text()
        out[label] = [("on" in (b.get_attribute("class") or "")) for b in slot.locator(".menu-item").all()]
    return out


def logged(page):
    return page.evaluate("() => (JSON.parse(localStorage.getItem('iron-v2')).state.food['2026-12-26'] || []).map(e => e.itemId + (e.slot ? '@' + e.slot : ''))")


with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 393, "height": 852})
    page.clock.set_fixed_time("2026-12-26T21:00:00+05:30")  # Saturday: egg day
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(f"if (!localStorage.getItem('iron-v2')) localStorage.setItem('iron-v2', {json.dumps(json.dumps({'state': state, 'version': 1}))})")
    page.goto(URL)
    page.wait_for_timeout(600)
    page.locator(".tabbar .tab", has_text="Food").click()
    page.wait_for_timeout(300)
    slot = lambda name: page.locator(".menu-slot", has=page.locator(".menu-slot-head span", has_text=name))

    slot("Night").locator(".menu-item").first.click()
    page.wait_for_timeout(150)
    t = ticked(page)
    print("night whey:", t["After gym"], t["Night"], logged(page))
    assert t["Night"] == [True] and t["After gym"] == [False]

    slot("Lunch").locator(".menu-item", has_text="Amul").click()
    page.wait_for_timeout(150)
    t = ticked(page)
    print("lunch shake:", t["Morning"], t["Lunch"])
    assert t["Lunch"] == [False, True] and t["Morning"] == [False, False]

    slot("Morning").locator(".menu-tick").click()
    page.wait_for_timeout(150)
    slot("Morning").locator(".menu-tick").click()
    page.wait_for_timeout(150)
    t = ticked(page)
    print("morning on/off:", t["Morning"], t["Lunch"], logged(page))
    assert t["Morning"] == [False, False] and t["Lunch"] == [False, True]

    slot("Night").locator(".menu-item").first.click()
    page.wait_for_timeout(150)
    page.locator(".food-tile", has_text="Whey").click()
    page.wait_for_timeout(150)
    t = ticked(page)
    print("quick-add whey:", t["After gym"], t["Night"], logged(page))
    assert t["After gym"] == [True] and t["Night"] == [False]

    page.reload()
    page.wait_for_timeout(600)
    page.locator(".tabbar .tab", has_text="Food").click()
    page.wait_for_timeout(300)
    assert page.locator(".food-tile", has_text="Matar paneer").count() == 1
    page.locator(".menu-card").screenshot(path=OUT / "menu-slots.png")
    b.close()

assert not errors, errors
print("menu slots check passed")
