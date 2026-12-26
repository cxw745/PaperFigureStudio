import os
from pathlib import Path
import subprocess
import tempfile
import xml.etree.ElementTree as ET

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / ".work"
WORK.mkdir(exist_ok=True)
os.environ["TMPDIR"] = str(WORK)


def run(folder, *args):
    return subprocess.run(
        ["node", "scripts/studio.mjs", *args, "--out", str(folder)],
        cwd=ROOT, capture_output=True, text=True, check=True
    ).stdout


def check(browser, folder):
    errors = []
    page = browser.new_page(viewport={"width": 1460, "height": 930})
    page.set_default_timeout(5000)
    page.on("pageerror", lambda error: errors.append(error))
    run(folder, "add", "examples/retrieval.json", "--paper", "RAG", "--label", "Retrieval")
    entry = folder / "index.html"
    initial = entry.read_bytes()
    page.goto(entry.as_uri())
    page.locator("#figureName").get_by_text("Retrieval").wait_for()
    canvas = page.locator("canvas")
    canvas.click()
    page.locator("textarea").fill("Keep the retrieval step")
    page.locator("#colors").click()
    page.get_by_role("button", name="半透", exact=True).click()
    run(folder, "add", "examples/mixture-v1.json", "--figure", "2", "--note", "First draft")
    old = (folder / "versions/2/v001/figure.svg").read_bytes()
    args = ["add", "examples/mixture-v2.json", "--figure", "2", "--label", "Aggregation order", "--note", "Show both routes"]
    run(folder, *args)
    assert "Unchanged" in run(folder, *args)
    assert initial == entry.read_bytes()
    assert old == (folder / "versions/2/v001/figure.svg").read_bytes()
    assert len(list(folder.rglob("*.html"))) == 1
    page.reload()
    page.get_by_text("Show both routes", exact=True).wait_for()
    assert page.locator("#tabs button").count() == 2
    assert page.locator("#versions option").count() == 2
    assert page.get_by_label("透明度", exact=True).input_value() == "0"
    assert page.locator("textarea").count() == 0
    page.locator("#versions").select_option(index=1)
    page.get_by_text("First draft", exact=True).wait_for()
    assert canvas.get_attribute("height") != "756"
    page.locator("#versions").select_option(index=0)
    page.get_by_text("Show both routes", exact=True).wait_for()
    page.locator("summary").click()
    page.locator(".samples button").first.wait_for()
    assert page.locator(".samples button").count() == 8
    page.get_by_role("button", name="EDGE · 紫杉").click()
    page.locator("#layout").click()
    assert page.locator("#editor .choices button").count() == 12
    page.get_by_role("button", name="标题分带", exact=True).click()
    page.get_by_role("button", name="直角", exact=True).click()
    page.locator("#background").click()
    page.get_by_role("button", name="随组件 · 淡").click()
    with page.expect_download() as download:
        page.locator("#svgSave").click()
    svg = ET.parse(download.value.path())
    assert any(node.get("fill") == "#614a94" for node in svg.iter())
    assert any(node.get("d", "").startswith("M356,401L") for node in svg.iter())
    page.locator("#tabs button").first.click()
    page.locator("#figureName").get_by_text("Retrieval").wait_for()
    assert page.locator("textarea").input_value() == "Keep the retrieval step"
    assert page.get_by_label("透明度", exact=True).input_value() == "50"
    with page.expect_download() as download:
        page.locator("#save").click()
    assert download.value.path().read_bytes().startswith(b"\x89PNG")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(dir=WORK) as directory, sync_playwright() as api:
        browser = api.chromium.launch()
        check(browser, Path(directory))
        browser.close()
        print("Incremental refresh, version history, presets, saved annotations and exports passed.")
