"""Daily menu on the Food screen: veg-day menu (Thu), slot and item ticking, manual tiles counting, grams everywhere."""
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent.parent / "shots"
URL = "http://localhost:4173/iron-app/"
errors = []

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2, timezone_id="Asia/Kolkata")
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.clock.set_fixed_time("2026-12-24T12:00:00+05:30")
    page.goto(URL)
    page.wait_for_timeout(500)
    page.locator(".tabbar .tab", has_text="Food").click()
    page.wait_for_timeout(300)
    menu = page.locator(".menu-card")
    print("head:", menu.locator(".menu-head").inner_text().replace("\n", " | "))

    menu.locator(".menu-slot", has_text="Morning").locator(".menu-tick").click()
    menu.locator(".menu-item", has_text="PB sandwich").click()
    page.locator(".food-tile", has_text="Soya tehri").click()
    page.wait_for_timeout(200)
    status = menu.locator(".menu-slot").evaluate_all(
        "els => els.map(e => e.querySelector('.menu-slot-head span').textContent + (e.classList.contains('done') ? ' ✓' : '') + ' [' + [...e.querySelectorAll('.menu-item')].map(i => i.classList.contains('on') ? 'x' : '-').join('') + ']')"
    )
    print("status:", status)
    menu.screenshot(path=OUT / "v2-menu.png")

    menu.locator(".menu-slot", has_text="Morning").locator(".menu-tick").click()
    page.wait_for_timeout(200)
    print("morning after untick:", "done" in (menu.locator(".menu-slot", has_text="Morning").get_attribute("class") or ""))
    logged = page.evaluate("JSON.parse(localStorage.getItem('iron-v2')).state.food['2026-12-24'].map(e => e.name)")
    print("logged:", logged)
    page.locator(".section-title", has_text="Quick add").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "v2-tiles.png")
    page.locator(".section-title", has_text="Logged").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "v2-logged.png")
    b.close()

print("errors:", errors or "none")
