"""Paneer switch, methi roti, tehri recipe on hold, over-target protein top-up, leg-press machine note."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "shots"
URL = "http://localhost:4173/iron-app/"
DAY = "2026-12-26"
lunch = {"id": "e1", "itemId": "custom-lunch", "name": "Big lunch", "protein": 110, "kcal": 1820, "qty": 1, "ts": 1}
state = {"sessions": [], "activeId": None, "weights": [], "food": {DAY: [lunch]}, "swaps": {}, "customFoods": [], "activity": {},
         "water": {}, "sleep": {}, "waist": [], "meals": [], "checkins": [],
         "settings": {"proteinTarget": 160, "kcalTarget": 1900, "waterTarget": 3500}}
errors = []


def stored(page, path):
    return page.evaluate(f"() => JSON.parse(localStorage.getItem('iron-v2')).state.{path}")


def hold(page, loc, ms=700):
    loc.scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    box = loc.bounding_box()
    page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    page.mouse.down()
    page.wait_for_timeout(ms)
    page.mouse.up()
    page.wait_for_timeout(200)


for engine in ("chromium", "webkit"):
    with sync_playwright() as p:
        b = getattr(p, engine).launch()
        ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, timezone_id="Asia/Kolkata")
        page = ctx.new_page()
        page.clock.set_fixed_time(f"{DAY}T21:00:00+05:30")
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(f"if (!localStorage.getItem('iron-v2')) localStorage.setItem('iron-v2', {json.dumps(json.dumps({'state': state, 'version': 1}))})")
        page.goto(URL)
        page.wait_for_timeout(600)
        page.locator(".tabbar .tab", has_text="Food").click()
        page.wait_for_timeout(300)
        tiles = lambda: page.locator(".food-tile .food-name").all_inner_texts()

        t = tiles()
        assert "Methi roti" in t, t
        assert all(f in t for f in ("Thai guava", "Papaya, ripe", "Pomegranate")), t
        assert "Matar paneer (HP)" in t and "Palak paneer (HP)" in t and "Matar paneer" not in t, t
        assert page.locator(".food-tile", has_text="HP paneer").locator(".food-macros").inner_text().startswith("25 g · 204")
        menu_hp = page.locator(".menu-card").inner_text()

        page.locator(".paneer-seg button", has_text="Paneer").first.click()
        page.wait_for_timeout(150)
        t = tiles()
        assert "Matar paneer" in t and "Palak paneer" in t and "Matar paneer (HP)" not in t, t
        assert stored(page, "settings.paneer") == "regular"
        print(engine, "paneer switch ok; menu changed:", menu_hp != page.locator(".menu-card").inner_text())
        page.locator(".paneer-seg button", has_text="HP paneer").click()
        page.wait_for_timeout(150)

        gap = page.locator(".gap-card")
        assert gap.count() == 1, "no gap card"
        gt = gap.inner_text()
        print(engine, "gap:", gt.replace("\n", " | ")[:220])
        assert "over target" in gt and ("Whey" in gt or "Amul" in gt), gt

        before = len(stored(page, f"food['{DAY}']"))
        tehri = page.locator(".food-tile", has_text="Soya tehri")
        assert tehri.locator(".recipe-tag").count() == 1
        hold(page, tehri)
        assert page.locator(".sheet", has_text="Ingredients").count() == 1, "recipe sheet not open"
        assert len(stored(page, f"food['{DAY}']")) == before, "hold also logged the food"
        page.locator(".sheet").screenshot(path=OUT / f"recipe-{engine}.png")
        page.locator(".sheet-head").get_by_role("button", name="Done").click()
        page.wait_for_timeout(300)
        tehri.click()
        page.wait_for_timeout(200)
        assert len(stored(page, f"food['{DAY}']")) == before + 1, "tap did not log"
        page.locator(".quick-head").scroll_into_view_if_needed()
        page.screenshot(path=OUT / f"quick-add-{engine}.png")
        print(engine, "recipe hold ok")

        page.locator(".tabbar .tab", has_text="Train").click()
        page.wait_for_timeout(300)
        page.locator(".day-head", has_text="Legs — Squat").click()
        page.wait_for_timeout(300)
        page.locator(".plan-row", has_text="Leg press").first.click()
        page.wait_for_timeout(400)
        sheet = page.locator(".sheet")
        assert "Backrest" in sheet.inner_text() and "Which backrest notch?" in sheet.inner_text()
        sheet.locator(".machine-note input").fill("backrest notch 3")
        page.wait_for_timeout(100)
        assert stored(page, "settings.machineNotes['leg-press']") == "backrest notch 3"
        sheet.screenshot(path=OUT / f"legpress-note-{engine}.png")
        print(engine, "machine note ok")
        b.close()

assert not errors, errors
print("food adds check passed")
