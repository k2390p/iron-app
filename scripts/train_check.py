"""Train tab shows planned weights and opens the form sheet; workout shows "8+" targets and the reps-left help."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "shots"
URL = "http://localhost:4173/iron-app/"
dump = next(iter(json.loads((OUT / "fs-dump.json").read_text()).values()))
sessions = [v for k, v in dump.items() if k.startswith("s_")]
state = {"sessions": sessions, "activeId": None, "weights": [], "food": {}, "swaps": {}, "customFoods": [], "activity": {},
         "water": {}, "sleep": {}, "waist": [], "meals": [], "checkins": [],
         "settings": {"proteinTarget": 160, "kcalTarget": 1900, "waterTarget": 3500}}
errors = []

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, timezone_id="Asia/Kolkata")
    page = ctx.new_page()
    page.clock.set_fixed_time("2026-12-26T09:00:00+05:30")
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(f"localStorage.setItem('iron-v2', {json.dumps(json.dumps({'state': state, 'version': 1}))})")
    page.goto(URL)
    page.wait_for_timeout(600)
    page.locator(".tabbar .tab", has_text="Train").click()
    page.wait_for_timeout(300)
    page.locator(".day-head", has_text="Legs — Squat").click()
    page.wait_for_timeout(300)
    loads = page.locator(".day-card", has_text="Legs — Squat").locator(".plan-load").all_inner_texts()
    print("day 2 plan:", loads)
    assert loads and all("kg" in t or "reps" in t for t in loads), loads
    page.locator(".day-card", has_text="Legs — Squat").screenshot(path=OUT / "t1-train-day2.png")
    page.locator(".plan-row", has_text="Smith").click()
    page.wait_for_timeout(500)
    assert page.locator(".form-plan").count() == 1
    assert page.locator("[data-photo], .demo").count() == 1
    print("sheet plan:", page.locator(".form-plan").inner_text().replace("\n", " | "))
    page.locator(".effort-scale").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "t2-train-sheet-effort.png")
    scale = page.locator(".effort-scale li").all_inner_texts()
    assert len(scale) == 5 and "bar slows halfway up" in scale[1], scale
    page.locator(".sheet-head").get_by_role("button", name="Done").click()
    page.wait_for_timeout(300)

    page.locator(".day-head", has_text="Upper — Heavy").click()
    page.wait_for_timeout(200)
    page.get_by_role("button", name="Start Day 1").click()
    page.wait_for_timeout(600)
    target = page.locator(".editor-target").first.inner_text()
    help_ = page.locator(".rir-help").first.inner_text()
    print("target:", target, "| help:", help_)
    assert "+ reps" in target or "reps ·" in target
    page.locator(".editor .chip", has_text="0").first.click()
    assert "Nothing clean left" in page.locator(".rir-help").first.inner_text()
    page.locator(".ex-card.open").screenshot(path=OUT / "t3-workout-card.png")
    b.close()

assert not errors, errors
print("train check passed")
