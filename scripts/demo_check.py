"""Open the form sheet on Day 2 (Smith squat) and Day 1, check the animated demo plays, pauses and switches variant."""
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


def open_day(b, day, reduced=False):
    ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2,
                        reduced_motion="reduce" if reduced else "no-preference")
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(f"localStorage.setItem('iron-v2', {json.dumps(json.dumps({'state': state, 'version': 1}))})")
    page.goto(URL)
    page.wait_for_timeout(600)
    page.get_by_role("button", name="Do a different day").click()
    page.locator(".list-btn", has_text=day).click()
    page.wait_for_timeout(400)
    page.locator(".ex-card.open .cue-line").click()
    page.wait_for_timeout(500)
    movement = page.locator(".form-view button", has_text="Movement")
    if movement.count():
        movement.click()
        page.wait_for_timeout(300)
    return page


def svg(page):
    return page.locator(".demo-stage svg").inner_html()


with sync_playwright() as p:
    b = p.chromium.launch()
    page = open_day(b, "Day 2")
    assert page.locator(".demo").count() == 1, "demo missing on Smith squat"
    assert page.locator(".demo-variants button").count() == 2
    a = svg(page)
    page.wait_for_timeout(700)
    assert svg(page) != a, "demo should animate"
    page.wait_for_timeout(600)
    page.screenshot(path=OUT / "d1-smith-quad.png")
    page.locator(".demo-variants button", has_text="Glute").click()
    page.wait_for_timeout(1300)
    page.screenshot(path=OUT / "d2-smith-glute.png")
    page.locator(".demo-stage").click()
    page.wait_for_timeout(100)
    a = svg(page)
    page.wait_for_timeout(600)
    assert svg(page) == a, "tap should pause"
    assert page.locator(".demo-play").count() == 1
    page.locator(".sheet-body").evaluate("el => el.parentElement.scrollTo(0, 99999)")
    page.wait_for_timeout(200)
    page.screenshot(path=OUT / "d3-smith-faq.png")

    page = open_day(b, "Day 1", reduced=True)
    a = svg(page)
    page.wait_for_timeout(700)
    assert svg(page) == a, "reduced motion should start paused"
    page.screenshot(path=OUT / "d4-day1-reduced.png")
    b.close()

assert not errors, errors
print("demo check passed")
