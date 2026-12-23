"""Seed two weeks of sample data in a throwaway browser and screenshot the Progress charts."""
import json
from datetime import date, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent.parent / "shots"
start = date(2026, 12, 10)
days = [(start + timedelta(i)).isoformat() for i in range(14)]
weights = [{"date": d, "kg": round(92.4 - i * 0.12 + (0.4 if i % 3 == 0 else -0.2), 1)} for i, d in enumerate(days)]
food = {d: [{"id": d, "itemId": "x", "name": "x", "protein": 150 + (i % 4) * 6, "kcal": 1850 + (i % 3) * 80, "qty": 1, "ts": 0}] for i, d in enumerate(days)}
state = {"state": {"weights": weights, "food": food, "sessions": [], "activeId": None, "swaps": {}, "customFoods": [],
                   "activity": {d: {"steps": 8000 + i * 250, "kcal": 600} for i, d in enumerate(days)},
                   "water": {d: 2500 + (i % 5) * 300 for i, d in enumerate(days)},
                   "sleep": {d: {"hours": 6 + (i % 4) * 0.5} for i, d in enumerate(days)},
                   "waist": [{"date": days[0], "cm": 106}, {"date": days[7], "cm": 105.2}, {"date": days[13], "cm": 104.5}],
                   "settings": {"proteinTarget": 160, "kcalTarget": 1900}}, "version": 1}

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=2)
    page = ctx.new_page()
    page.add_init_script(f"localStorage.setItem('iron-v2', {json.dumps(json.dumps(state))})")
    page.goto("http://localhost:4173/iron-app/")
    page.wait_for_timeout(800)
    page.locator(".tabbar .tab", has_text="Progress").click()
    page.locator(".section-title", has_text="Weight vs target").locator("xpath=following-sibling::div[1]").screenshot(path=OUT / "9-weight-chart.png")
    page.locator(".section-title", has_text="Daily habits").scroll_into_view_if_needed()
    page.screenshot(path=OUT / "9b-habits.png")
    b.close()
