"""Render PWA icons from inline SVG with Playwright Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent.parent / "public" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

SVG = """
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512' width='{s}' height='{s}'>
  <rect width='512' height='512' fill='#000'/>
  <circle cx='256' cy='256' r='170' fill='none' stroke='#a6ff00' stroke-opacity='0.2' stroke-width='44'/>
  <circle cx='256' cy='256' r='170' fill='none' stroke='#a6ff00' stroke-width='44' stroke-linecap='round'
          stroke-dasharray='1068' stroke-dashoffset='240' transform='rotate(-90 256 256)'/>
  <g fill='#fff'>
    <rect x='150' y='236' width='212' height='40' rx='8'/>
    <rect x='160' y='186' width='34' height='140' rx='10'/>
    <rect x='318' y='186' width='34' height='140' rx='10'/>
    <rect x='126' y='211' width='30' height='90' rx='9'/>
    <rect x='356' y='211' width='30' height='90' rx='9'/>
  </g>
</svg>
"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, size in [("icon-192.png", 192), ("icon-512.png", 512), ("apple-touch-icon.png", 180)]:
        page = browser.new_page(viewport={"width": size, "height": size})
        page.set_content(f"<html><body style='margin:0;background:#000'>{SVG.format(s=size)}</body></html>")
        page.screenshot(path=str(OUT / name), omit_background=False)
        page.close()
    browser.close()
print("icons ->", OUT)
