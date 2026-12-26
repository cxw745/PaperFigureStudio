// 只翻译工具的界面。论文图稿仅使用作者明确提供的双语版本。
const preference=key+":language"
let language=storage?.getItem(preference)==="en"?"en":"zh"
const say=(en,zh)=>language==="zh"?zh:en
const labels={
  "原始配色":"Original","原有":"Originals","论文灵感":"Papers","冷色":"Cool","暖色":"Warm","低饱和":"Muted",
  "深海蓝":"Deep sea","炭灰青":"Charcoal & teal","沙岸":"Sand","暮色":"Dusk","苔与陶":"Moss & clay","雾粉":"Blush","冰川":"Glacier",
  "青金":"Teal & gold","海盐":"Sea salt","湖蓝":"Lake","莓紫":"Berry","蓝松":"Pine","青橙":"Teal & citrus",
  "紫杉":"Iris","晚霞":"Sunset","墨色圆角":"Ink curves","蓝灰直角":"Square frames","灰色虚线":"Dashed outlines","分色轮廓":"Color outlines",
  "海湾":"Bay","雨林":"Rainforest","蓝莓":"Blueberry","靛青":"Indigo","陶土":"Terracotta","秋林":"Autumn",
  "珊瑚":"Coral","杏与梅":"Apricot & plum","云杉":"Spruce","石板":"Slate","蓝灰":"Blue gray","薰衣草":"Lavender",
  "整图色盘 · 展开选用":"Figure palettes","读取":"Load","适配整图":"Apply to figure",
  "整图方案会改所有组件。导入后点单个原色只改所选组件。":"A palette changes all components. Click an imported swatch to recolor only the selection.",
  "配色原理":"Color wheel","文字对比度":"Contrast","灰色没有明确色相。可先选一个有色主色。":"Gray has no hue. Choose a chromatic base color.",
  "同色":"Tone","微调":"Shift","邻近":"Near","过渡":"Blend","间隔":"Offset","四方":"Square","三角":"Triad","分裂互补":"Split","互补":"Opposite",
  "同色较亮":"Lighter","同色较暗":"Darker","常用色":"Base color","还原此组件":"Restore color",
  "色相":"Hue","冷蓝":"Blue","青色":"Teal","橙色":"Orange","饱和度":"Saturation","柔和":"Soft","适中":"Mid","鲜明":"Vivid",
  "明度":"Lightness","深色":"Dark","中等":"Mid","浅色":"Light","透明度":"Transparency","不透明":"Solid","轻透":"Light","半透":"Half",
  "文字":"Text","原图":"Original","墨黑":"Ink","藏蓝":"Navy","暖灰":"Taupe","纯白":"White","随组件 · 淡":"Light tint",
  "随组件 · 中":"Medium tint","主色统一":"Base tint","冷灰纸":"Cool paper","暖白纸":"Warm paper",
  "白":"White","冷灰":"Cool gray","暖白":"Warm white","蓝":"Blue","紫":"Violet","粉":"Pink","青":"Teal","随色 5%":"5% tint","随色 12%":"12% tint",
  "白底":"White","浅色分区":"Tinted panels","仅边框":"Outlines","浅底加框":"Tint & outline",
  "淡彩直角":"Square tints","浅底短划":"Dashed tints","标题分带":"Title bands","左侧色条":"Side stripes",
  "跟随配色":"Match colors","墨色":"Ink","灰色短划":"Gray dashes","自动":"Auto","整图":"Canvas",
  "先设主色，再点组件名试搭配。":"Set a base, then pick a component.","微调与文字 ↓":"Tune & text ↓","微调 ↓":"Tune ↓",
  "分区背景":"Panel backgrounds","底色浓度":"Tint strength","连线转角":"Connectors","直角":"Square","小圆角":"Small","圆角":"Round","大圆角":"Large",
  "连线弧度":"Bend radius","分区边框":"Panel border","边框宽度":"Border width","外框圆角":"Corner radius","标题分隔线":"Title rules","圆形编号":"Badges",
  "自动底色跟随组件颜色和浓度。可点色块单独指定，取消勾选则隐藏该区的背景和外框。":"Auto uses the component color and tint. Pick a swatch to override it or uncheck a panel to hide its fill and border.",
  "论文预设借鉴分区与线条。切换预设会重设底色，保留组件配色和批注。":"Styles reset backgrounds and preserve component colors and notes.",
  "组件配色":"Component colors","样式预设":"Style presets","画布底色":"Canvas background","撤销调整":"Undo change","复位":"Reset",
  "显示标题分隔线":"Show title rules","隐藏标题分隔线":"Hide title rules","普通编号":"Plain numbering","连线直角":"Square connectors"
}
const ui=value=>language==="en" && Object.hasOwn(labels,value)?labels[value]:value
const figureLabel=group=>say("Figure ","图 ")+group
const toolName=mode=>({
  circle:say("Circle","圈选"),pin:say("Pin","标点"),arrow:say("Arrow","箭头"),pen:say("Pen","画笔")
})[mode]
function modeHint(){
  return {
    circle:say("Drag to circle a region or click to pin a note.","拖动圈出要改的部分，或单击标记一个点。编号会对应右侧的意见。"),
    pin:say("Click a point, then write a note next to its number.","点击需要调整的位置，填写对应编号的修改意见。"),
    arrow:say("Drag from the start to the end of a proposed connector.","从起点拖到终点，标明连线方向或希望移到的位置。"),
    pen:say("Sketch a revision, then release to add a note.","拖动画出希望的走线或修改范围，松开后写下意见。")
  }[mode]
}
function localizePage(){
  document.documentElement.lang=say("en","zh-CN")
  get("language").value=language
  const buttons={
    requestVariants:["Next round","下轮稿数"],requestTitle:["How many new styles?","新增几种风格"],
    closeRequest:["Close","关闭"],copyRequest:["Copy request for agent","复制给 Agent"],
    requestHelp:["Choose how many new website styles to add. Each adds a draft and a refinement. Send the request to your agent. This page stays offline.","选新增风格数。每种风格增加初稿和优化稿两张。把要求发给 Agent，网页不会联网生成。"],
    byGuide:["Draft vs. refined","优化前后"],
    byControl:["Direct vs. skill","直接版对比"],byVariant:["Within round","同轮对比"],
    compare:["Before & after","前后对比"],closeCompare:["Close","关闭"],svgSave:["Save SVG","下载 SVG"],
    byVersion:["Versions","版本对比"],byStyle:["Original vs. styled","配色前后"],
    save:["Export PNG","导出批注 PNG"],undo:["Undo","撤销"],redo:["Redo","重做"],
    colors:["Colors","配色"],layout:["Style","样式"],background:["Background","底色"],comments:["Notes","批注"],noteTitle:["Feedback","修改意见"]
  }
  for(const [id,words] of Object.entries(buttons)) get(id).textContent=say(...words)
  for(const [id,en,zh] of [["previousVariant","Previous variant (←)","上一稿（←）"],["nextVariant","Next variant (→)","下一稿（→）"],["requestedCount","Custom count","自定义稿数"],["requestText","Request for agent","发给 Agent 的要求"]]){
    get(id).title=say(en,zh)
    get(id).setAttribute("aria-label",say(en,zh))
  }
  for(const [target,source] of [["pairPrev","previousVariant"],["pairNext","nextVariant"]]){
    get(target).title=get(source).title
    get(target).setAttribute("aria-label",get(source).title)
  }
  for(const btn of get("modes").children) btn.textContent=btn.textContent[0]+" "+toolName(btn.dataset.mode)
  for(const [id,en,zh] of [["tabs","Figures","选择图稿"],["versions","Version","选择版本"],["plus","Zoom in","放大"],["minus","Zoom out","缩小"],["language","Language","语言"]]){
    get(id).setAttribute("aria-label",say(en,zh))
  }
  board.setAttribute("aria-label",say("Click or drag to annotate","在图上点击或拖动添加批注"))
  get("fit").title=say("Fit to window","恢复适合窗口大小")
  get("hint").textContent=modeHint()
  get("status").textContent=storage?say("Notes stay in this browser.","批注只保存在本浏览器。"):say("Storage unavailable. Export before leaving.","本浏览器不支持本地保存，请离开前导出。")
  for(const tab of get("tabs").children){
    const group=tab.dataset.group
    const indices=groups.get(group)
    const count=indices.length
    tab.textContent=figureLabel(group)+" · "+count+say(count===1?" version":" versions"," 个版本")
    tab.title=entries[indices[0]].translations?.[language]?.label??entries[indices[0]].label
  }
}
function localizeFigure(fig,entry){
  const source=window.figureSnapshots[entry.uid]
  const translated=source.translations?.[language]
  const title=entry.translations?.[language]
  fig.labels={label:title?.label??entry.label,note:title?.note??entry.note}
  fig.name=fig.labels.label+" · "+drawingID(entry)
  fig.caption=translated?.caption??source.caption
  // 单语图仅更新界面标题，保留已绑定到 SVG 元素的分区和连线。
  if(!source.svg || !source.translations) return
  fig.svg=translated?.svg??source.svg
  fig.roles=structuredClone(translated?.roles??source.roles)
  fig.panels=structuredClone(translated?.panels??source.panels)
  fig.elbows=structuredClone(translated?.elbows??source.elbows)
}
get("language").onchange=async event=>{
  language=event.target.value
  localizePage()
  try{
    storage?.setItem(preference,language)
  }catch{
    get("status").textContent=say("Language applies to this session.","语言仅在本次打开时生效。")
  }
  if(!current()) return
  const original=active
  const pane=current().pane
  const scale=zoom
  const ticket=++requested
  await Promise.all(figures.map(async(fig,i)=>{
    if(!fig) return
    localizeFigure(fig,entries[i])
    if(!fig.svg || !fig.translations) return
    const {history,target}=fig
    prepareStudio(fig,fig.style)
    Object.assign(fig,{history,target})
    await renderFigure(fig)
  }))
  if(ticket!==requested) return
  selectFigure(original)
  zoom=scale
  fit()
  showPane(pane)
}
