import pathlib
import sys

from playwright.sync_api import sync_playwright

out = sys.argv[1] if len(sys.argv) > 1 else 'shots/demos.png'
page_file = pathlib.Path('shots/demos.html').resolve()
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 940, 'height': 400}, device_scale_factor=2)
    pg.goto(page_file.as_uri())
    pg.screenshot(path=out, full_page=True)
    b.close()
print(out)
