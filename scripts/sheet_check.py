"""Sheets open fully above the tab bar and scroll to their last line (iPhone, WebKit)."""
import json
import sys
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
tag = sys.argv[1] if len(sys.argv) > 1 else "after"
fails = []

PROBE = """() => {
  const s = document.querySelector('.sheet'); const r = s.getBoundingClientRect();
  s.scrollTop = s.scrollHeight;
  const last = s.querySelector('.sheet-body').lastElementChild.getBoundingClientRect();
  const hit = document.elementFromPoint(innerWidth / 2, Math.min(last.bottom, innerHeight) - 4);
  return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, lastBottom: Math.round(last.bottom),
           hitInSheet: !!hit && s.contains(hit), hit: hit && hit.className }
}"""


def check(page, name):
    page.wait_for_timeout(500)
    r = page.evaluate(PROBE)
    page.wait_for_timeout(200)
    page.screenshot(path=OUT / f"sheet-{tag}-{name}.png")
    ok = r["hitInSheet"] and r["lastBottom"] <= r["vh"]
    print(f"{name:<10} {'ok ' if ok else 'BAD'} {r}")
    if not ok:
        fails.append(name)
    page.locator(".sheet-head").get_by_role("button", name="Done").click()
    page.wait_for_timeout(300)


with sync_playwright() as p:
    b = p.webkit.launch()
    ctx = b.new_context(**p.devices["iPhone 14"], timezone_id="Asia/Kolkata")
    page = ctx.new_page()
    page.add_init_script(f"localStorage.setItem('iron-v2', {json.dumps(json.dumps({'state': state, 'version': 1}))})")
    page.goto(URL)
    page.wait_for_timeout(800)

    page.locator(".tabbar .tab", has_text="Progress").click()
    page.wait_for_timeout(400)
    page.locator(".lift-row").first.scroll_into_view_if_needed()
    page.locator(".lift-row").first.click()
    check(page, "lift")

    page.locator(".tabbar .tab", has_text="Train").click()
    page.wait_for_timeout(300)
    page.locator(".day-head", has_text="Legs — Squat").click()
    page.wait_for_timeout(300)
    page.locator(".plan-row", has_text="Smith").click()
    check(page, "form")
    b.close()

print("sheet check", "FAILED: " + ", ".join(fails) if fails else "passed")
