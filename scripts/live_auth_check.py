"""Check the live site can reach the real Firebase Auth (expects a wrong-password error, not a blocked origin)."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 393, "height": 852})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("https://k2390p.github.io/iron-app/")
    page.wait_for_timeout(2500)
    print("pill:", page.locator(".sync-pill").inner_text())
    page.locator(".tabbar .tab", has_text="Progress").click()
    page.locator(".card button", has_text="Sign in").click()
    page.fill("input[type=email]", "nobody-iron-check@example.com")
    page.fill("input[type=password]", "not-a-real-password")
    page.locator(".sheet button.btn-primary", has_text="Sign in").click()
    page.wait_for_timeout(4000)
    print("result:", page.locator(".form-error").all_inner_texts() or "no error shown")
    page.screenshot(path="shots/live-signin.png")
    b.close()
    print("page errors:", errors or "none")
