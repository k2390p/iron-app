"""Two-device sync test against the Firebase emulators (phone + iPad contexts)."""
from playwright.sync_api import sync_playwright

URL = "http://localhost:4174/iron-app/"
EMAIL, PW = "tester2@iron.dev", "secret123"
errors = []


def tab(page, name):
    page.locator(".tabbar .tab", has_text=name).click()
    page.wait_for_timeout(250)


def status(page):
    tab(page, "Progress")
    return page.locator(".card .sync-pill").inner_text()


def food_names(page):
    tab(page, "Food")
    return sorted(page.locator(".food-row > div:first-child > div:first-child").all_inner_texts())


def sign_in(page, create=False):
    tab(page, "Progress")
    page.locator(".card button", has_text="Sign in").click()
    page.fill("input[type=email]", EMAIL)
    page.fill("input[type=password]", PW)
    if create:
        page.locator(".sheet button", has_text="Create new account").click()
    else:
        page.locator(".sheet button.btn-primary", has_text="Sign in").click()
    page.wait_for_timeout(3000)


def wait_for(fn, expect, timeout=8000, step=500):
    waited = 0
    while waited < timeout:
        v = fn()
        if v == expect:
            return v
        a_page.wait_for_timeout(step)
        waited += step
    return fn()


with sync_playwright() as p:
    b = p.chromium.launch()
    mk = lambda: b.new_context(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
    A, B = mk(), mk()
    a_page, b_page = A.new_page(), B.new_page()
    for pg in (a_page, b_page):
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and "INTERNET_DISCONNECTED" not in m.text and errors.append(m.text))
        pg.goto(URL)
        pg.wait_for_timeout(1000)

    # Phone logs data before ever signing in.
    a_page.get_by_role("button", name="Start workout").click()
    a_page.get_by_role("button", name="Log set").first.click()
    a_page.get_by_role("button", name="Finish", exact=True).click()
    a_page.get_by_role("button", name="Save workout").click()
    tab(a_page, "Food")
    a_page.locator(".food-tile", has_text="Whey scoop").click()
    print("A status before sign-in:", status(a_page))
    sign_in(a_page, create=True)
    print("A status after sign-up:", status(a_page))

    # iPad has its own local entry before signing in -> should merge, not overwrite.
    tab(b_page, "Food")
    b_page.locator(".food-tile", has_text="Curd 1 bowl").click()
    sign_in(b_page)
    print("B status:", status(b_page))
    print("B food after merge:", food_names(b_page))
    tab(b_page, "Progress")
    print("B workouts:", b_page.locator(".section-title", has_text="Workouts").inner_text())
    print("A food (should include iPad curd):", wait_for(lambda: food_names(a_page), ["Curd 1 bowl", "Whey scoop"]))

    # Live edit on B shows on A.
    tab(b_page, "Food")
    b_page.locator(".food-tile", has_text="Amul blueberry shake").click()
    print("A sees B's shake:", wait_for(lambda: food_names(a_page), ["Amul blueberry shake", "Curd 1 bowl", "Whey scoop"]))

    # Delete on A propagates to B.
    tab(a_page, "Food")
    a_page.locator(".food-row", has_text="Curd 1 bowl").locator(".x-btn").click()
    print("B after A deletes curd:", wait_for(lambda: food_names(b_page), ["Amul blueberry shake", "Whey scoop"]))

    # Offline on A, then reconnect.
    A.set_offline(True)
    tab(a_page, "Food")
    a_page.locator(".food-tile", has_text="Dal 1 katori").click()
    a_page.wait_for_timeout(1500)
    print("A status offline:", status(a_page))
    A.set_offline(False)
    print("B gets offline entry:", wait_for(lambda: food_names(b_page), ["Amul blueberry shake", "Dal 1 katori", "Whey scoop"], timeout=15000))

    # Reload A: no duplicates, still signed in.
    a_page.reload()
    a_page.wait_for_timeout(3000)
    print("A after reload:", food_names(a_page), "|", wait_for(lambda: status(a_page), "Backed up"))
    b.close()

print("errors:", errors or "none")
