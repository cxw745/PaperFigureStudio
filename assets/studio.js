// 颜色绑定到 SVG 元素，批注始终使用原始像素坐标。
// 预设依次定义底色浓度、边框宽度、外框圆角、标题线、编号、连线圆角、边框风格。
const looks = {
  "白底": [0,0,0,true,false,3,"跟随配色"],
  "浅色分区": [6,0,4,false,true,3,"跟随配色"],
  "仅边框": [0,0.7,3,false,false,3,"跟随配色"],
  "浅底加框": [5,0.6,4,false,true,3,"跟随配色"],
  "墨色圆角": [0,0.65,6,false,false,4,"墨色"],
  "蓝灰直角": [0,0.65,0,false,false,0,"蓝灰"],
  "灰色虚线": [0,0.8,4,false,false,3,"灰色短划"],
  "分色轮廓": [0,0.45,5,false,true,0,"跟随配色"],
  "淡彩直角":[7,0.45,0,false,false,0,"跟随配色"],
  "浅底短划":[4,0.6,5,false,true,2,"灰色短划"],
  "标题分带":[0,0,0,false,false,0,"跟随配色"],
  "左侧色条":[3,0,0,false,false,3,"跟随配色"]
}
const outlines={"墨色":"#363b42","蓝灰":"#42627a","灰色短划":"#93999f"}
const colorMix = (hex,percent) => {
  const channels = hex.slice(1).match(/../g)
  return "#" + channels.map(pair=>{
    const value = 255-(255-parseInt(pair,16))*percent/100
    return Math.round(value).toString(16).padStart(2,"0")
  }).join("")
}
function prepareStudio(fig, savedStyle){
  const xml = new DOMParser().parseFromString(fig.svg,"image/svg+xml")
  if(xml.querySelector("parsererror")) throw new Error(say("Cannot parse ","无法解析 ")+fig.name)
  const root=xml.documentElement
  root.setAttribute("width",fig.width)
  root.setAttribute("height",fig.height)
  fig.root=root
  const bindings=new Map()
  fig.roles.forEach((role,index)=>{
    for(const [source,tone] of Object.entries(role.tones)){
      bindings.set(source.toLowerCase(),{index,tone,original:role.originals?.[source]??source})
    }
  })
  fig.paints=[]
  fig.cssPaints=[]
  // 共享样式表中的填充和描边与图元属性使用同一组颜色。
  for(const item of root.querySelectorAll("style")){
    const parts=item.textContent.split(/(\b(?:fill|stroke)\s*:\s*)(#[a-f0-9]{6})\b/gi)
    if(parts.length>1){
      const colors=parts.map((part,i)=>i%3===2?bindings.get(part.toLowerCase())??part:part)
      fig.cssPaints.push({item,parts:colors})
    }
  }
  for(const item of root.querySelectorAll("[fill],[stroke]")){
    for(const attr of ["fill","stroke"]){
      const binding=bindings.get(item.getAttribute(attr)?.toLowerCase())
      if(binding) fig.paints.push({item,attr,...binding})
    }
  }
  // 给转为路径的文字单独着色，保留深色底上的白字。
  fig.letters=[...root.querySelectorAll(fig.textSelector??"text,tspan")].filter(item=>{
    if(item.closest("defs")) return false
    const fill=item.closest("[fill]")?.getAttribute("fill")?.toLowerCase()
    return !["white","#fff","#ffffff","none"].includes(fill)
  }).map(item=>({item,original:item.getAttribute("fill")}))
  fig.boundText=new Set(fig.paints.filter(p=>p.attr==="fill").map(p=>p.item))
  fig.panels??=[]
  fig.presets??={}
  fig.elbows=(fig.elbows??[]).map(([prefix,...points])=>{
    const matches=[...root.querySelectorAll("path")].filter(p=>p.getAttribute("d")?.startsWith(prefix))
    if(matches.length!==1) throw new Error(say("Expected a unique elbow path ","无法唯一定位转角 ")+prefix)
    return {path:matches[0],points}
  })
  fig.rects=fig.panels.map(panel=>{
    const rect=xml.createElementNS(root.namespaceURI,"rect")
    const [x,y,w,h]=panel.box
    for(const [name,value] of Object.entries({x,y,width:w,height:h})){
      rect.setAttribute(name,value)
    }
    root.prepend(rect)
    return rect
  })
  fig.accents=fig.rects.map(rect=>{
    const accent=xml.createElementNS(root.namespaceURI,"rect")
    rect.after(accent)
    return accent
  })
  fig.defaults={
    colors:fig.roles.map(role=>role.color.toLowerCase()),
    primary:0,ink:null,transparency:fig.roles.map(()=>0),
    tint:0,edge:0,radius:0,lines:true,badges:false,
    enabled:fig.panels.map(()=>true),backs:fig.panels.map(()=>null),
    bend:3,outline:"跟随配色",paperColor:"#ffffff",decoration:""
  }
  const pageRect=xml.createElementNS(root.namespaceURI,"rect")
  const [x,y,w,h]=root.getAttribute("viewBox").trim().split(/[ ,]+/)
  for(const [name,value] of Object.entries({x,y,width:w,height:h})) pageRect.setAttribute(name,value)
  root.prepend(pageRect)
  fig.paperRect=pageRect
  fig.style=savedStyle??structuredClone(fig.defaults)
  fig.untouched=fig.elbows.map(e=>e.path.getAttribute("d"))
  fig.target=(fig.style.primary+1)%fig.roles.length
  fig.revision=0
  fig.history=[]
}
// 沿原有的两段连线收短转角，起点、终点和原箭头保持不动。
function elbowPath([x,y,cx,cy,ex,ey,base],bend){
  const lengthA=Math.hypot(cx-x,cy-y)
  const lengthB=Math.hypot(ex-cx,ey-cy)
  const r=Math.min(base*bend/3,lengthA,lengthB)
  if(!r) return "M"+[x,y]+"L"+[cx,cy]+"L"+[ex,ey]
  const ax=(x-cx)*r/lengthA
  const ay=(y-cy)*r/lengthA
  const bx=(ex-cx)*r/lengthB
  const by=(ey-cy)*r/lengthB
  const k=0.44771525
  return "M"+[x,y]+"L"+[cx+ax,cy+ay]+"C"+[cx+k*ax,cy+k*ay,cx+k*bx,cy+k*by,cx+bx,cy+by]+"L"+[ex,ey]
}
function panelColor(fig,i){
  const s=fig.style
  return s.backs[i]??colorMix(s.colors[fig.panels[i].role],s.tint)
}
function paintColor(fig,paint){
  const style=fig.style
  const original=style.colors[paint.index]===fig.defaults.colors[paint.index]
  const hex=original && paint.original ? paint.original : colorMix(style.colors[paint.index],paint.tone)
  const fade=style.transparency[paint.index]
  const alpha=Math.round(255*(1-fade/100)).toString(16).padStart(2,"0")
  return fade?hex+alpha:hex
}
function makeSVG(fig){
  const style=fig.style
  fig.paperRect.setAttribute("fill",style.paperColor)
  fig.elbows.forEach(({path,points},i)=>path.setAttribute("d",style.bend===3?fig.untouched[i]:elbowPath(points,style.bend)))
  for(const paint of fig.paints){
    paint.item.setAttribute(paint.attr,paintColor(fig,paint))
  }
  for(const {item,parts} of fig.cssPaints){
    item.textContent=parts.map(part=>typeof part==="string"?part:paintColor(fig,part)).join("")
  }
  for(const {item,original} of fig.letters){
    if(style.ink) item.setAttribute("fill",style.ink)
    else if(original===null) item.removeAttribute("fill")
    else if(!fig.boundText.has(item)) item.setAttribute("fill",original)
  }
  fig.rects.forEach((rect,i)=>{
    const tone=style.colors[fig.panels[i].role]
    rect.setAttribute("display",style.enabled[i]?"inline":"none")
    rect.setAttribute("fill",style.tint||style.backs[i]?panelColor(fig,i):"none")
    rect.setAttribute("stroke",style.edge?(outlines[style.outline]??colorMix(tone,74)):"none")
    rect.setAttribute("stroke-dasharray",style.outline==="灰色短划"?"3 2":"none")
    rect.setAttribute("stroke-width",style.edge)
    rect.setAttribute("rx",style.radius)
    const accent=fig.accents[i]
    const [x,y,w,h]=fig.panels[i].box
    const band=style.decoration==="标题分带"
    accent.setAttribute("display",style.enabled[i]&&style.decoration?"inline":"none")
    accent.setAttribute("x",x)
    accent.setAttribute("y",y)
    accent.setAttribute("width",band?w:Math.min(3,w*.015))
    accent.setAttribute("height",band?(fig.panels[i].headerHeight??Math.min(h*.19,fig.width*.022)):h)
    accent.setAttribute("fill",band?colorMix(tone,12):tone)
  })
  for(const [id,show] of [["lines",style.lines],["plain",!style.badges],["badges",style.badges]]){
    fig.root.querySelector("#review-"+id)?.setAttribute("display",show?"inline":"none")
    for(const node of fig.root.querySelectorAll(".pf-"+id)) node.setAttribute("display",show?"inline":"none")
  }
  return new XMLSerializer().serializeToString(fig.root)
}
async function renderFigure(fig){
  const revision=++fig.revision
  const image=new Image()
  image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(makeSVG(fig))
  await image.decode()
  if(revision!==fig.revision) return
  fig.image=image
  if(fig===current() && get("tabs").children.length){
    paint()
    get("save").disabled=false
  }
}
function styleLines(fig){
  const s=fig.style
  if(language==="en"){
    const lines=["Colors  "+fig.roles.map((r,i)=>r.name+" "+s.colors[i].toUpperCase()).join(", ")]
    lines.push("Base  "+fig.roles[s.primary].name+" "+s.colors[s.primary]+" | Text "+(s.ink??"original"))
    lines.push("Transparency  "+fig.roles.map((r,i)=>r.name+" "+s.transparency[i]+"%").join(", "))
    if(fig.panels.length){
      const panels=fig.panels.map((p,i)=>p.name+" "+(s.enabled[i]?s.backs[i]??"auto":"off"))
      lines.push("Canvas "+s.paperColor+" | "+panels.join(" | "))
      lines.push("Panel tint "+s.tint+"% | Border "+s.edge+" "+ui(s.outline)+" | Radius "+s.radius+" | "+(ui(s.decoration)||"No accents"))
      if(fig.elbows.length) lines.push("Connector radius "+s.bend)
      if(fig.root.querySelector("#review-badges,.pf-badges")) lines.push(s.badges?"Numbered badges":"Plain numbering")
      if(fig.root.querySelector("#review-lines,.pf-lines")) lines.push(s.lines?"Show title rules":"Hide title rules")
    }
    return lines
  }
  const lines=["配色　"+fig.roles.map((role,i)=>role.name+" "+s.colors[i].toUpperCase()).join("，")]
  lines.push("主色　"+fig.roles[s.primary].name+" "+s.colors[s.primary]+"｜文字 "+(s.ink??"跟随原图"))
  lines.push("透明度　"+fig.roles.map((role,i)=>role.name+" "+s.transparency[i]+"%").join("，"))
  if(fig.panels.length){
    if(s.decoration) lines.push("分区装饰 "+s.decoration)
    const enabled=fig.panels.filter((p,i)=>s.enabled[i]).map(p=>p.name)
    lines.push("分区　"+(enabled.join("、")||"无")+"｜底色 "+s.tint+"%｜边框 "+s.edge+" "+s.outline+"｜外框圆角 "+s.radius)
    lines.push("画布 "+s.paperColor+"｜"+fig.panels.map((p,i)=>p.name+" "+(s.backs[i]??"自动")).join("｜"))
    if(fig.elbows.length) lines.push(s.bend?"连线圆角 "+s.bend:"连线直角")
    if(fig.root.querySelector("#review-badges,.pf-badges")) lines.push(s.badges?"圆形编号":"普通编号")
    if(fig.root.querySelector("#review-lines,.pf-lines")) lines.push(s.lines?"显示标题分隔线":"隐藏标题分隔线")
  }
  return lines
}
function setupStudio(){
  const fig=current()
  get("save").disabled=false
  get("panelTabs").hidden=!fig.svg
  get("layout").hidden=!fig.panels?.length
  get("background").hidden=!fig.panels?.length
  get("svgSave").hidden=!fig.svg
  get("copy").textContent=fig.svg?say("Copy settings & notes","复制配色与批注"):say("Copy notes","复制批注")
  get("guide").textContent=fig.svg?say("Paste settings and notes into your agent chat. SVG excludes notes.","复制配色与批注发回对话，或下载无批注的 SVG。"):say("Export the annotated figure and send it to your agent.","导出当前图和对应意见，发回对话即可。")
  showPane(fig.svg?"colors":"comments")
}
function changeStyle(edit,remember=true,redraw=true){
  const fig=current()
  if(remember){
    fig.history.push(structuredClone(fig.style))
    if(fig.history.length>50) fig.history.shift()
  }
  edit(fig.style)
  persist()
  get("save").disabled=true
  renderFigure(fig)
  if(redraw) showPane(fig.pane)
  else updateSelection()
}
function updateSelection(){
  const fig=current()
  const s=fig.style
  const picks=get("editor").querySelectorAll("[data-choice]")
  for(const button of picks){
    const activeValues=fig.pane==="colors"?s.colors:[s.tint,s.edge,s.radius,s.lines,s.badges,s.bend,s.outline]
    const sameDecoration=fig.pane==="colors"||s.decoration===(button.dataset.decoration??"")
    button.setAttribute("aria-pressed",sameDecoration&&button.dataset.choice===JSON.stringify(activeValues))
  }
  for(const button of get("editor").querySelectorAll("[data-round]")){
    button.setAttribute("aria-pressed",String(s.bend)===button.dataset.round)
  }
  const undo=get("undoStyle")
  if(undo) undo.disabled=!fig.history.length
}
function element(parent,type,text,className){
  const item=document.createElement(type)
  if(text) item.textContent=ui(text)
  if(className) item.className=className
  parent.append(item)
  return item
}
function addPalettes(editor,fig){
  paletteShelf(editor,fig)
  const intro=element(editor,"div","","matchHeader")
  element(intro,"p","先设主色，再点组件名试搭配。","instruction")
  element(intro,"button",fig.letters.length?"微调与文字 ↓":"微调 ↓","mini").onclick=()=>{
    editor.scrollTop=editor.scrollHeight
    if(editor.scrollHeight===editor.clientHeight) get("adjustName").scrollIntoView({block:"center"})
  }
  fig.roles.forEach((role,i)=>{
    const row=element(editor,"div","","role")
    row.dataset.role=i
    const input=element(row,"input")
    input.type="color"
    input.id="tone"+i
    input.setAttribute("aria-label",role.name+say(" color","选色"))
    input.value=fig.style.colors[i]
    const target=element(row,"button",role.name,"roleName")
    target.setAttribute("aria-label",role.name)
    target.onclick=()=>{
      fig.target=i
      refreshHarmony(fig)
    }
    const hex=element(row,"input")
    hex.type="text"
    hex.setAttribute("aria-label",role.name+say(" hex","色号"))
    hex.pattern="#?[0-9A-Fa-f]{6}"
    hex.maxLength=7
    hex.value=input.value.toUpperCase()
    const primary=element(row,"button","","mainColor")
    primary.setAttribute("aria-label",say("Set "+role.name+" as base","将"+role.name+"设为主色"))
    primary.onclick=()=>{
      if(fig.style.primary===i) return
      if(fig.target===i) fig.target=fig.style.primary
      changeStyle(s=>s.primary=i,true,false)
      refreshHarmony(fig)
    }
    let first=true
    input.oninput=()=>{
      fig.target=i
      hex.value=input.value.toUpperCase()
      changeStyle(s=>s.colors[i]=input.value,first,false)
      first=false
      refreshHarmony(fig)
    }
    input.onchange=()=>first=true
    hex.onchange=()=>{
      if(!hex.value || !hex.validity.valid){
        hex.value=input.value.toUpperCase()
        get("status").textContent=say("Enter a six-digit hex code.","请填写六位十六进制色号。")
        return
      }
      input.value="#"+hex.value.replace("#","").toLowerCase()
      hex.value=input.value.toUpperCase()
      fig.target=i
      changeStyle(s=>s.colors[i]=input.value,true,false)
      refreshHarmony(fig)
    }
    hex.onkeydown=event=>{
      if(event.key==="Enter") hex.blur()
    }
  })
  element(editor,"div").id="harmony"
  if(fig.letters.length) addInk(editor,fig)
  refreshHarmony(fig)
}
function toggle(parent,title,checked,update){
  const label=element(parent,"label")
  const input=element(label,"input")
  input.type="checkbox"
  input.checked=checked
  label.append(ui(title))
  input.onchange=()=>changeStyle(s=>update(s,input.checked),true,false)
}
function slider(parent,fig,field,title,max,step,unit=""){
  const label=element(parent,"label","","row")
  element(label,"span",title)
  const input=element(label,"input")
  Object.assign(input,{type:"range",min:0,max,step,value:fig.style[field]})
  input.setAttribute("aria-label",ui(title))
  const value=element(label,"output",input.value+unit)
  let first=true
  input.oninput=()=>{
    value.textContent=input.value+unit
    changeStyle(s=>s[field]=input.valueAsNumber,first,false)
    first=false
    if(field==="tint") fig.panels.forEach((p,i)=>{
      const picker=get("back"+i)
      picker.value=panelColor(fig,i)
      picker.nextElementSibling.textContent=picker.value.toUpperCase()
    })
  }
  input.onchange=()=>first=true
}
function addBackground(editor,fig){
  addGroundPresets(editor,fig)
  function picker(label,i){
    const row=element(editor,"div","","row")
    element(row,"span",label)
    const input=element(row,"input","","swatch")
    input.type="color"
    input.id="back"+i
    input.setAttribute("aria-label",ui(label))
    input.value=i<0?fig.style.paperColor:panelColor(fig,i)
    const code=element(row,"output",input.value.toUpperCase())
    let first=true
    input.oninput=()=>{
      code.textContent=input.value.toUpperCase()
      changeStyle(s=>{
        if(i<0) s.paperColor=input.value
        else{
          s.backs[i]=input.value
          s.enabled[i]=true
        }
      },first,false)
      first=false
    }
    input.onchange=()=>{
      first=true
      if(i>=0) editor.querySelectorAll('input[type="checkbox"]')[i].checked=true
    }
    const reset=element(row,"button",i<0?"白底":"自动","mini")
    reset.onclick=()=>changeStyle(s=>{
      if(i<0) s.paperColor="#ffffff"
      else s.backs[i]=null
    })
    groundQuick(editor,fig,i)
  }
  picker("整图",-1)
  element(editor,"h2","分区背景","divider")
  const panels=element(editor,"div","","row")
  fig.panels.forEach((panel,i)=>{
    toggle(panels,panel.name,fig.style.enabled[i],(s,value)=>s.enabled[i]=value)
  })
  slider(editor,fig,"tint","底色浓度",24,1,"%")
  fig.panels.forEach((p,i)=>picker(p.name,i))
  element(editor,"p","自动底色跟随组件颜色和浓度。可点色块单独指定，取消勾选则隐藏该区的背景和外框。","divider")
}
function addLayout(editor,fig){
  const choices=element(editor,"div","","choices")
  for(const [name,values] of Object.entries(looks)){
    const button=element(choices,"button")
    button.dataset.decoration=["标题分带","左侧色条"].includes(name)?name:""
    button.dataset.choice=JSON.stringify(values)
    const shape=element(button,"span","","shape")
    shape.style.background=values[0]?"#c5dce5":"white"
    shape.style.border=values[1]?"1.5px solid "+(outlines[values[6]]??"#45617c"):"1px solid #dee5ea"
    shape.style.borderRadius=values[2]+"px"
    if(name==="标题分带") shape.style.borderTop="4px solid #8eb4c9"
    if(name==="左侧色条") shape.style.borderLeft="4px solid #45617c"
    if(values[6]==="灰色短划") shape.style.borderStyle="dashed"
    button.append(ui(name))
    button.onclick=()=>changeStyle(s=>{
      const [tint,edge,radius,lines,badges,bend,outline]=values
      Object.assign(s,{tint,edge,radius,lines,badges,bend,outline})
      s.decoration=button.dataset.decoration
      s.enabled.fill(true)
      s.backs.fill(null)
      s.paperColor="#ffffff"
    })
  }
  if(fig.elbows.length){
    const row=element(editor,"div","","row divider")
    element(row,"h2","连线转角")
    const pair=element(row,"div","","pair")
    for(const [label,bend] of [["直角",0],["小圆角",1.5],["圆角",3],["大圆角",6]]){
      const button=element(pair,"button",label)
      button.dataset.round=String(bend)
      button.onclick=()=>changeStyle(s=>s.bend=bend)
    }
    slider(editor,fig,"bend","连线弧度",6,0.5)
  }
  const borderRow=element(editor,"div","","row divider")
  element(borderRow,"h2","分区边框")
  const select=element(borderRow,"select")
  select.setAttribute("aria-label",say("Border style","边框样式"))
  for(const option of ["跟随配色",...Object.keys(outlines)]) element(select,"option",option).value=option
  select.value=fig.style.outline
  select.onchange=()=>changeStyle(s=>{
    s.outline=select.value
    if(!s.edge) s.edge=0.6
  })
  slider(editor,fig,"edge","边框宽度",1.5,0.1)
  slider(editor,fig,"radius","外框圆角",12,1)
  const heading=element(editor,"div","","row divider")
  if(fig.root.querySelector("#review-lines,.pf-lines")) toggle(heading,"标题分隔线",fig.style.lines,(s,v)=>s.lines=v)
  if(fig.root.querySelector("#review-badges,.pf-badges")) toggle(heading,"圆形编号",fig.style.badges,(s,v)=>s.badges=v)
  element(editor,"p","论文预设借鉴分区与线条。切换预设会重设底色，保留组件配色和批注。","divider")
}
function showPane(name){
  const fig=current()
  fig.pane=name
  for(const button of get("panelTabs").children){
    button.setAttribute("aria-pressed",button.id===name)
  }
  const editor=get("editor")
  get("notePane").hidden=name!=="comments"
  editor.hidden=name==="comments"
  editor.replaceChildren()
  if(editor.hidden) return
  const controls=element(editor,"div","","row")
  element(controls,"h2",{colors:"组件配色",layout:"样式预设",background:"画布底色"}[name])
  const actions=element(controls,"div","","actions")
  const back=element(actions,"button","撤销调整","mini")
  back.id="undoStyle"
  back.onclick=()=>changeStyle(s=>Object.assign(s,fig.history.pop()),false)
  element(actions,"button","复位","mini").onclick=()=>changeStyle(s=>{
    const original=structuredClone(fig.defaults)
    if(name==="colors") Object.assign(s,{colors:original.colors,ink:null,primary:0,transparency:original.transparency})
    else if(name==="background") Object.assign(s,{backs:original.backs,enabled:original.enabled,paperColor:"#ffffff",tint:0})
    else Object.assign(s,original,{colors:s.colors,ink:s.ink,primary:s.primary,transparency:s.transparency})
  })
  if(name==="colors") addPalettes(editor,fig)
  else if(name==="background") addBackground(editor,fig)
  else addLayout(editor,fig)
  updateSelection()
}
for(const button of get("panelTabs").children){
  button.onclick=()=>showPane(button.id)
}
get("svgSave").onclick=()=>{
  const link=document.createElement("a")
  link.download=paper+"-"+current().name+".svg"
  link.href="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(makeSVG(current()))
  link.click()
}
