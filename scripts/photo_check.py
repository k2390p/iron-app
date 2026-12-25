"""Every exercise on the Train tab opens a form sheet whose photos load (or falls back to the movement demo)."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "shots"
URL = "http://localhost:4173/iron-app/"
state = {"sessions": [], "activeId": None, "weights": [], "food": {}, "swaps": {}, "customFoods": [], "activity": {},
         "water": {}, "sleep": {}, "waist": [], "meals": [], "checkins": [],
         "settings": {"proteinTarget": 160, "kcalTarget": 1900, "waterTarget": 3500}}
errors, bad, seen = [], [], []

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, timezone_id="Asia/Kolkata")
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(f"localStorage.setItem('iron-v2', {json.dumps(json.dumps({'state': state, 'version': 1}))})")
    page.goto(URL)
    page.wait_for_timeout(600)
    page.locator(".tabbar .tab", has_text="Train").click()
    page.wait_for_timeout(300)
    for d in range(page.locator(".day-card").count()):
        card = page.locator(".day-card").nth(d)
        if card.locator(".plan-row").count() == 0:
            card.locator(".day-head").click()
            page.wait_for_timeout(200)
        for r in range(card.locator(".plan-row").count()):
            row = card.locator(".plan-row").nth(r)
            name = row.inner_text().split("\n")[0]
            row.click()
            page.wait_for_timeout(400)
            if page.locator("[data-photo]").count():
                imgs = page.locator(".fphoto-stage img")
                page.wait_for_function("() => [...document.querySelectorAll('.fphoto-stage img')].every(i => i.complete)")
                loaded = imgs.evaluate_all("els => els.map(e => e.naturalWidth)")
                dots = page.locator(".fphoto-dot").count()
                seen.append((name, len(loaded), dots))
                if not all(loaded) or dots == 0:
                    bad.append((name, loaded, dots))
                if name.startswith("Overhead cable"):
                    page.locator(".fphoto").screenshot(path=OUT / "p-oh-ext.png")
            else:
                seen.append((name, 0, page.locator(".demo").count()))
            if page.locator(".sheet-head").count() == 0:
                continue
            page.locator(".sheet-head").get_by_role("button", name="Done").click()
            page.wait_for_timeout(200)
    b.close()

for s in seen:
    print(f"{s[0]:<40} frames={s[1]} dots={s[2]}" if s[1] else f"{s[0]:<40} {'movement demo' if s[2] else 'no guide'}")
assert not errors, errors
assert not bad, bad
print(len(seen), "exercises checked; photo check passed")
