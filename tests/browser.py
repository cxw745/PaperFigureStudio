import os
import re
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


def english(page):
    labels = page.evaluate("""() => [document.body.innerText,
        ...Array.from(document.querySelectorAll('[aria-label],[title],[placeholder]'))
        .filter(el=>el.getClientRects().length)
        .map(el=>[el.title,el.placeholder,el.getAttribute('aria-label')].join(' '))].join(' ')""")
    # 语言选择器始终按各语言原名列出选项。
    visible = labels.replace("\n中文\n", "\n", 1)
    assert not re.search(r"[\u4e00-\u9fff]", visible), re.findall(r".{0,18}[\u4e00-\u9fff].{0,18}",visible)


def check(browser, folder):
    errors = []
    page = browser.new_page(viewport={"width": 1460, "height": 930})
    page.set_default_timeout(5000)
    page.on("pageerror", lambda error: errors.append(error))
    run(folder, "add", "examples/retrieval.json", "--paper", "RAG", "--label", "Retrieval")
    entry = folder / "index.html"
    initial = entry.read_bytes()
    page.goto(entry.as_uri())
    page.locator("#figureName").get_by_text("检索过程").wait_for()
    assert page.locator("#language").input_value() == "zh"
    page.locator("#language").select_option("en")
    page.locator("#figureName").get_by_text("Retrieval").wait_for()
    canvas = page.locator("canvas")
    assert page.locator("#language").input_value() == "en"
    english(page)
    canvas.click()
    english(page)
    page.locator("textarea").fill("Keep the retrieval step")
    page.locator("#colors").click()
    page.get_by_role("button", name="Half", exact=True).click()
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
    assert page.get_by_label("Transparency", exact=True).input_value() == "0"
    assert page.locator("textarea").count() == 0
    page.locator("#versions").select_option(index=1)
    page.get_by_text("First draft", exact=True).wait_for()
    assert canvas.get_attribute("height") != "756"
    page.locator("#versions").select_option(index=0)
    page.get_by_text("Show both routes", exact=True).wait_for()
    page.locator("#compare").click()
    page.locator("#comparison").wait_for()
    assert page.locator("#pairViews img").count() == 2
    assert "First draft" in page.locator("#pairViews").inner_text()
    english(page)
    page.locator("#closeCompare").click()
    page.locator("summary").click()
    page.locator(".samples button").first.wait_for()
    assert page.locator(".samples button").count() == 8
    english(page)
    page.get_by_role("button", name="Iris", exact=True).click()
    page.wait_for_function("!document.querySelector('#save').disabled")
    page.locator("#layout").click()
    assert page.locator("#editor .choices button").count() == 12
    english(page)
    page.locator("#compare").click()
    page.locator("#byStyle").click()
    assert page.locator("#pairViews img").first.get_attribute("src") != page.locator("#pairViews img").last.get_attribute("src")
    page.locator("#closeCompare").click()
    page.locator("#background").click()
    english(page)
    page.locator("#language").select_option("zh")
    page.locator("#figureName").get_by_text("文档证据聚合").wait_for()
    page.locator("#layout").click()
    page.get_by_role("button", name="标题分带", exact=True).click()
    page.get_by_role("button", name="直角", exact=True).click()
    page.locator("#background").click()
    page.get_by_role("button", name="随组件 · 淡").click()
    with page.expect_download() as download:
        page.locator("#svgSave").click()
    svg = ET.parse(download.value.path())
    assert "文档的证据" in "".join(svg.getroot().itertext())
    assert any(node.get("fill") == "#614a94" for node in svg.iter())
    assert any(node.get("d", "").startswith("M356,401L") for node in svg.iter())
    page.reload()
    page.locator("#figureName").get_by_text("文档证据聚合").wait_for()
    page.locator("#tabs button").first.click()
    page.locator("#figureName").get_by_text("检索过程").wait_for()
    assert page.locator("textarea").input_value() == "Keep the retrieval step"
    assert page.get_by_label("透明度", exact=True).input_value() == "50"
    page.locator("#language").select_option("en")
    page.locator("#figureName").get_by_text("Retrieval").wait_for()
    assert page.locator("textarea").input_value() == "Keep the retrieval step"
    assert page.get_by_label("Transparency", exact=True).input_value() == "50"
    english(page)
    with page.expect_download() as download:
        page.locator("#save").click()
    assert download.value.path().read_bytes().startswith(b"\x89PNG")
    assert not errors, errors
    page.close()


def check_custom(browser, root):
    plans = root / "plans"
    folder = root / "gallery"
    subprocess.run(["node", "examples/llada/draw.mjs", str(plans)], cwd=ROOT, check=True)
    for name in ["direct", "refined"]:
        run(folder, "add", str(plans / (name + ".json")), "--paper", "LLaDA")
    version = folder / "versions/1/v002"
    assert (version / "figure.zh.svg").read_bytes() == (plans / "refined.zh.svg").read_bytes()
    assert "Unchanged" in run(folder, "add", str(version / "plan.json"))
    page = browser.new_page()
    page.set_default_timeout(5000)
    page.goto((folder / "index.html").as_uri())
    page.get_by_text("LLaDA · 训练与生成", exact=True).first.wait_for()
    page.locator("#compare").click()
    page.locator("#pairViews img").last.wait_for()
    assert page.locator("#pairViews img").count() == 2
    page.locator("#closeCompare").click()
    page.locator("#layout").click()
    page.get_by_role("button", name="直角", exact=True).click()
    for lang, phrase in [("zh", "海面湛蓝"), ("en", "The sky is blue")]:
        page.locator("#language").select_option(lang)
        with page.expect_download() as download:
            page.locator("#svgSave").click()
        doc = ET.parse(download.value.path())
        assert phrase in "".join(doc.getroot().itertext())
        assert any(n.get("d", "").startswith("M62,187L") for n in doc.iter())
    page.reload()
    page.locator("#figureName").get_by_text("LLaDA · Training and generation").wait_for()
    assert page.locator("#language").input_value() == "en"
    page.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(dir=WORK) as directory, sync_playwright() as api:
        browser = api.chromium.launch()
        check(browser, Path(directory))
        check_custom(browser, Path(directory))
        browser.close()
        print("Incremental refresh, version history, presets, saved annotations and exports passed.")
