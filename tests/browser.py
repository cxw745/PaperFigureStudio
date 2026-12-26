import os
import json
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
    page.locator("#notes textarea").fill("Keep the retrieval step")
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
    assert page.locator("#notes textarea").count() == 0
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
    assert page.locator("#notes textarea").input_value() == "Keep the retrieval step"
    assert page.get_by_label("透明度", exact=True).input_value() == "50"
    page.locator("#language").select_option("en")
    page.locator("#figureName").get_by_text("Retrieval").wait_for()
    assert page.locator("#notes textarea").input_value() == "Keep the retrieval step"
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


def check_english_artwork(browser, folder):
    run(folder, "add", "examples/omac/designed/academic.json", "--paper", "OMAC", "--label", "Overview")
    page = browser.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.goto((folder / "index.html").as_uri())
    page.locator("#figureName").get_by_text("学术版").wait_for()
    page.locator("#language").select_option("en")
    page.locator("#figureName").get_by_text("Overview").wait_for()
    page.locator("summary").click()
    page.get_by_role("button", name="Iris", exact=True).click()
    page.locator("#save:enabled").wait_for()
    page.locator("#language").select_option("zh")
    page.locator("#figureName").get_by_text("学术版").wait_for()
    with page.expect_download() as download:
        page.locator("#svgSave").click()
    root = ET.parse(download.value.path()).getroot()
    assert "Semantic Initializer" in "".join(root.itertext())
    assert any(node.get("fill") == "#614a94" for node in root.iter())
    assert not errors, errors
    page.close()


def check_variants(browser, root):
    folder = root / "variants"
    plans = ROOT / "examples"
    items = sorted(plans.glob("*.json")) + sorted((plans / "omac/designed").glob("*.json"))
    direct = str(plans / "omac/direct/direct.json")
    # 用已有图源验证不同数量的导航，不把旧论文样例加入交付目录。
    manifest = root / "batch.json"
    manifest.write_text(json.dumps({"variants": [str(path) for path in items[-3:]], "control": direct}))
    run(folder, "batch", str(manifest))
    assert "Unchanged" in run(folder, "batch", str(manifest))
    first_svg = folder / "versions/1/v001/variant-1/figure.svg"
    original = first_svg.read_bytes()
    page = browser.new_page(viewport={"width": 1440, "height": 950})
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.goto((folder / "index.html").as_uri())

    def at(position, size):
        page.locator("#variantCount").get_by_text(f"{position} / {size}", exact=True).wait_for()

    at(1, 4)
    assert page.locator("#toggleControl").is_hidden()
    page.locator("#figureName").get_by_text("直接版").wait_for()
    assert page.locator("#versions option").count() == 1
    page.locator("#previousVariant").click()
    at(4, 4)
    page.locator("#nextVariant").click()
    at(1, 4)
    page.locator("canvas").click()
    note = page.locator("#notes textarea")
    note.fill("First drawing")
    page.keyboard.press("ArrowRight")
    at(1, 4)
    note.blur()
    page.keyboard.press("ArrowRight")
    at(2, 4)
    assert note.count() == 0
    page.keyboard.press("ArrowRight")
    at(3, 4)
    page.locator("#compare").click()
    page.locator("#pairViews b").get_by_text("使用 Skill", exact=False).wait_for()
    page.keyboard.press("ArrowRight")
    page.locator("#pairCount").get_by_text("3 / 3", exact=True).wait_for()
    page.locator("#pairViews b").get_by_text("直接绘制", exact=False).wait_for()
    page.locator("#pairPrev").click()
    page.locator("#pairCount").get_by_text("2 / 3", exact=True).wait_for()
    page.locator("#byVariant").click()
    page.locator("#pairViews b").get_by_text("学术原稿", exact=False).wait_for()
    page.locator("#closeCompare").click()
    at(3, 4)
    page.keyboard.press("ArrowLeft")
    at(2, 4)
    page.keyboard.press("ArrowLeft")
    at(1, 4)
    assert note.input_value() == "First drawing"
    page.locator("#requestVariants").click()
    assert page.locator("#requestedCount").input_value() == "1"
    assert "共 2 张" in page.locator("#requestText").input_value()
    page.locator('[data-number="10"]').click()
    assert "--count 10" in page.locator("#requestText").input_value()
    page.locator("#requestedCount").fill("0")
    assert page.locator("#copyRequest").is_disabled()
    page.locator("#requestedCount").fill("7")
    assert "--count 7" in page.locator("#requestText").input_value()
    page.locator("#closeRequest").click()
    manifest.write_text(json.dumps({"variants": [str(path) for path in items] + [direct]}))
    previous = (folder / "catalog.js").read_bytes()
    try:
        run(folder, "batch", str(manifest))
    except subprocess.CalledProcessError as error:
        assert "Expected 3" in error.stderr
    else:
        raise AssertionError("A count mismatch must not publish any drawing")
    assert previous == (folder / "catalog.js").read_bytes()
    run(folder, "batch", str(manifest), "--count", "10")
    assert first_svg.read_bytes() == original
    page.reload()
    at(1, 10)
    for i in range(2, 11):
        page.keyboard.press("ArrowRight")
        at(i, 10)
    page.locator("#language").select_option("en")
    page.locator("#figureName").get_by_text("Direct drawing").wait_for()
    page.locator("#requestVariants").click()
    assert page.locator("#requestedCount").input_value() == "7"
    page.locator("#closeRequest").click()
    page.locator("#compare").click()
    page.locator("#byVersion").click()
    page.locator("#pairViews b").get_by_text("BEFORE", exact=False).wait_for()
    page.locator("#closeCompare").click()
    page.locator("#versions").select_option(index=1)
    at(1, 4)
    assert note.input_value() == "First drawing"
    assert len(list(folder.rglob("*.html"))) == 1
    assert not errors, errors
    page.close()


def check_pairs(browser, root):
    folder = root / "pairs"
    example = ROOT / "examples/omac"
    errors = []
    page = browser.new_page(viewport={"width": 1440, "height": 930})
    page.set_default_timeout(5500)
    page.on("pageerror", lambda error: errors.append(error))
    run(folder, "batch", "examples/omac/pairs.json")
    page.goto((folder / "index.html").as_uri())

    def slot(i, stage):
        page.locator("#variantCount").get_by_text(f"{i} / 4", exact=True).wait_for()
        page.locator("#figureName").get_by_text(stage, exact=False).wait_for()

    slot(1, "直接版 · 样式 1")
    for stage in ["样式 1", "样式 2"]:
        for i in range(1, 5):
            slot(i, stage)
            assert page.locator("#notes textarea").count() == 0
            page.locator("canvas").click()
            note = page.locator("#notes textarea")
            note.fill(stage + str(i))
            note.blur()
            page.keyboard.press("ArrowRight")
        slot(1, stage)
        page.locator("#toggleControl").click()
    slot(1, "样式 1")
    page.keyboard.press("ArrowLeft")
    slot(4, "样式 1")
    page.locator("#toggleControl").click()
    slot(4, "样式 2")
    assert page.locator("#notes textarea").input_value() == "样式 24"
    page.context.grant_permissions(["clipboard-read","clipboard-write"])
    request = "把 D 改成 #FAE287，保持标题字体"
    page.locator("#comments").click()
    page.locator("#notes textarea").fill(request)
    page.locator("#notes textarea").blur()
    page.locator("#colors").click()
    page.locator("summary").first.click()
    page.locator(".samples button").first.click()
    page.locator("#save:enabled").wait_for()
    page.get_by_role("button",name="复制批注",exact=True).click()
    page.locator("#status").get_by_text("已复制当前图批注").wait_for()
    copied = page.evaluate("navigator.clipboard.readText()")
    assert len(copied.splitlines())==3 and copied.endswith(request)
    assert "add --from " in copied and "样式 2" in copied
    assert copied.count("#")==1 and "(" in copied
    page.locator("#compare").click()
    for i in [4, 1, 2, 3]:
        page.locator("#pairCount").get_by_text(f"{i} / 4").wait_for()
        labels = page.locator("#pairViews b").all_text_contents()
        assert "样式 1" in labels[0] and "样式 2" in labels[1]
        page.keyboard.press("ArrowRight")
    page.locator("#closeCompare").click()
    page.locator("#language").select_option("en")
    slot(4, "Variant 3 · Style 2")
    page.get_by_role("button",name="Copy notes",exact=True).click()
    page.locator("#status").get_by_text("Copied. Paste into your agent chat.").wait_for()
    copied = page.evaluate("navigator.clipboard.readText()")
    assert len(copied.splitlines())==3 and copied.endswith(request)
    assert copied.count("#")==1
    page.locator("#requestVariants").click()
    assert "2 drawings" in page.locator("#requestText").input_value()
    page.locator("#closeRequest").click()

    # 用同一篇论文的图源核对单稿修订、指定来源对照、追加风格与旧记录。
    folder = root / "edits"
    manifest = root / "drawing.json"
    pairs = json.loads((example / "pairs.json").read_text())["pairs"]
    for pair in pairs:
        for key in ["draft","refined"]:
            pair[key] = str(example / pair[key])
    manifest.write_text(json.dumps({"pairs": pairs[:2]}))
    run(folder, "batch", str(manifest), "--count", "1")
    manifest.write_text(json.dumps({"mode":"styles","pairs":pairs[2:3]}))
    run(folder, "batch", str(manifest))
    page.goto((folder / "index.html").as_uri())
    page.locator("#figureName").get_by_text("新风格 1 · 样式 1").wait_for()
    page.locator("#toggleControl").click()
    page.locator("#figureName").get_by_text("新风格 1 · 样式 2").wait_for()
    assert page.locator("#variantNav").is_hidden()
    catalog = json.loads((folder / "catalog.js").read_text().split(" = ",1)[1])
    source = catalog["entries"][0]["alternatives"][1]
    run(folder, "add", pairs[1]["refined"], "--from",source["uid"],"--label","Edited")
    page.reload()
    page.locator("#figureName").get_by_text("学术版").wait_for()
    assert page.locator("#versions option").count()==3
    assert page.locator("#toggleControl").is_hidden()
    assert page.locator("#variantNav").is_hidden()
    page.locator("#compare").click()
    page.locator("#pairViews b").get_by_text("v1 · 方案 1 · 样式 1").wait_for()
    assert len(list((folder/"versions/1/v003").rglob("figure.svg")))==1
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(dir=WORK) as directory, sync_playwright() as api:
        browser = api.chromium.launch()
        check(browser, Path(directory))
        check_custom(browser, Path(directory))
        check_english_artwork(browser, Path(directory) / "english-artwork")
        check_variants(browser, Path(directory))
        check_pairs(browser, Path(directory))
        browser.close()
        print("Gallery, 3/10 variants, four pairs, style and single revisions, annotations and exports passed.")
