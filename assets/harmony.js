// 色相角度沿 RGB 色轮顺时针增加。建议色仅改变用户选中的一组。
const rgb = hex => hex.slice(1).match(/../g).map(channel=>parseInt(channel,16))
const limit = (value,low,high) => Math.max(low,Math.min(value,high))
function hsl(hex){
  const [r,g,b]=rgb(hex).map(v=>v/255)
  const high=Math.max(r,g,b)
  const low=Math.min(r,g,b)
  const delta=high-low
  const l=(high+low)/2
  if(!delta) return [0,0,l*100]
  let h
  if(high===r) h=(g-b)/delta
  else if(high===g) h=(b-r)/delta+2
  else h=(r-g)/delta+4
  return [(h*60+360)%360,100*delta/(1-Math.abs(2*l-1)),l*100]
}
function fromHSL(h,s,l){
  const light=l/100
  const amplitude=s/100*Math.min(light,1-light)
  return "#"+[0,8,4].map(i=>{
    const k=(i+(h+360)/30)%12
    const channel=light-amplitude*Math.max(-1,Math.min(k-3,9-k,1))
    return Math.round(255*channel).toString(16).padStart(2,"0")
  }).join("")
}
function luminance(hex){
  const linear=rgb(hex).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  return linear[0]*.2126+linear[1]*.7152+linear[2]*.0722
}
function contrast(a,b){
  const x=luminance(a)
  const y=luminance(b)
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
}
function adaptHue(h,s,l){
  // 用在浅色论文底图上的建议色。手工输入保留原值。
  let light=limit(l,27,46)
  while(light>12 && contrast(fromHSL(h,s,light),"#ffffff")<4.8) light-=1
  return fromHSL(h,s,light)
}
function swatch(parent,hex,title,run){
  const button=element(parent,"button","","sw")
  button.style.background=hex
  button.title=ui(title)+" "+hex.toUpperCase()
  button.setAttribute("aria-label",button.title)
  button.onclick=run
  return button
}
function setTone(fig,hex,remember=true){
  changeStyle(s=>s.colors[fig.target]=hex,remember,false)
  refreshHarmony(fig)
}
function fillStrip(parent,colors){
  const strip=element(parent,"span","","strip")
  for(const color of colors) element(strip,"i").style.background=color
  return strip
}
// Color Hunt 公开四色链接。原色单独可选，整图版按角色数量和可读性调整。
const huntSchemes={
  "深海蓝":"f9f7f7dbe2ef3f72af112d4e","炭灰青":"222831393e4600adb5eeeeee",
  "沙岸":"2646532a9d8fe9c46af4a261","暮色":"2b2e4ae8454590374953354a",
  "苔与陶":"fefae0dda15ebc6c25283618","雾粉":"ffc7c7ffe2e2f6f6f68785a2",
  "冰川":"e3fdfdcbf1f5a6e3e971c9ce"
}
const families={
  "论文灵感":[
    ["AFlow · 青金","386579 957124 147281 795c36 b34c25"],
    ["AFlow · 海盐","355467 317681 007075 76568a a55515"],
    ["Alpha-SQL · 湖蓝","225578 4473a3 21659a 884672 ab4a19"],
    ["Alpha-SQL · 蓝莓","465382 735d8c 206588 9a425e 8d611b"],
    ["DCFA · 蓝松","284368 39815a 214f93 137458 ad4d22"],
    ["DCFA · 青橙","235072 5f6b2b 0f6a76 4f5685 b04815"],
    ["EDGE · 紫杉","365588 84621c 614a94 276847 975124"],
    ["EDGE · 晚霞","494274 885e97 285b8b 825080 9a511f"]
  ],
  "冷色":[["海湾","254c63 537789 175576 4d597b 8d4728"],["雨林","354d54 547442 205172 11675b a34820"],
    ["蓝莓","44596e 614c75 315888 7c4771 9e471d"],["靛青","454b68 6a6282 355495 265e67 90465b"]],
  "暖色":[["陶土","564944 856239 52517b 934533 8b2c39"],["秋林","455047 6e613c 4c6343 854d34 923053"],
    ["珊瑚","4e5260 976442 34566b 934051 9b471b"],["杏与梅","52455a 8f5a31 654470 783742 773d10"]],
  "低饱和":[["云杉","325c61 777342 485581 5c6945 935133"],["石板","465568 477272 425d65 704e69 87461d"],
    ["蓝灰","36485d 626d7a 305275 4b5c73 84483e"],["薰衣草","494569 85667c 3d6583 675985 945d3b"]]
}
function colorsForRoles(fig,colors){
  const slots=fig.roles.length===3?[2,4,3]:fig.roles.map((_,i)=>i%5)
  return slots.map(i=>colors[i])
}
function huntColors(id){
  return id.match(/.{6}/g).map(value=>"#"+value)
}
function adaptHunt(fig,id){
  const ordered=huntColors(id).sort((a,b)=>luminance(a)-luminance(b))
  const samples=[ordered[0],ordered[2],ordered[1],ordered[3],ordered[2]]
  return colorsForRoles(fig,samples.map((hex,i)=>{
    const [h,s]=hsl(hex)
    return adaptHue(h,limit(s,0,i===4?70:54),[26,45,33,39,31][i])
  }))
}
function paletteShelf(editor,fig){
  const shelf=element(editor,"details","","shelf")
  const summary=element(shelf,"summary","整图色盘 · 展开选用")
  fillStrip(summary,fig.style.colors).id="currentStrip"
  const groups=element(shelf,"div","","actions")
  const samples=element(shelf,"div","","samples")
  const original={"原始配色":fig.defaults.colors,...fig.presets}
  function show(group){
    for(const tab of groups.children) tab.setAttribute("aria-pressed",tab.textContent===ui(group))
    samples.replaceChildren()
    function palette(name,values){
      const colors=values.map(value=>value.toLowerCase())
      const button=element(samples,"button",name)
      button.dataset.choice=JSON.stringify(colors)
      fillStrip(button,colors)
      button.onclick=()=>{
        changeStyle(s=>s.colors=colors.slice(),true,false)
        refreshHarmony(fig)
      }
    }
    if(group==="原有"){
      for(const [name,values] of Object.entries(original)) palette(name,values)
    }else if(group==="Color Hunt"){
      for(const [name,id] of Object.entries(huntSchemes)) palette(name,adaptHunt(fig,id))
    }else{
      for(const [name,values] of families[group]) palette(name,colorsForRoles(fig,values.split(" ").map(v=>"#"+v)))
    }
    updateSelection()
  }
  for(const group of [...Object.keys(families),"原有","Color Hunt"]){
    element(groups,"button",group,"mini").onclick=()=>show(group)
  }
  const importer=element(shelf,"div","","actions")
  const link=element(importer,"input")
  link.placeholder=say("Paste a Color Hunt URL","粘贴 Color Hunt 四色链接")
  link.setAttribute("aria-label",link.placeholder)
  const parse=element(importer,"button","读取","mini")
  const preview=element(shelf,"div","","quick")
  parse.onclick=()=>{
    const match=link.value.trim().match(/^(?:https?:\/\/(?:www\.)?colorhunt\.co\/palette\/)?([0-9a-f]{24})\/?(?:[?#].*)?$/i)
    preview.replaceChildren()
    if(!match){
      preview.textContent=say("Use a colorhunt.co/palette/ URL.","请使用 colorhunt.co/palette/ 开头的四色链接。")
      return
    }
    const id=match[1].toLowerCase()
    for(const hex of huntColors(id)) swatch(preview,hex,say("Use on selection","应用到所选组件"),()=>setTone(fig,hex))
    element(preview,"button","适配整图","mini").onclick=()=>{
      changeStyle(s=>s.colors=adaptHunt(fig,id),true,false)
      refreshHarmony(fig)
    }
  }
  link.onkeydown=e=>{if(e.key==="Enter") parse.click()}
  element(shelf,"p","整图方案会改所有组件。导入后点单个原色只改所选组件。")
  const refs=element(shelf,"div","","actions")
  for(const [name,url] of [["Color Hunt","https://colorhunt.co/"],["配色原理","https://www.sessions.edu/color-calculator/"],["文字对比度","https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"]]){
    const a=element(refs,"a",ui(name)+" ↗")
    Object.assign(a,{href:url,rel:"noreferrer",target:"_blank"})
  }
  shelf.addEventListener("toggle",()=>{if(shelf.open&&!groups.querySelector("[aria-pressed=true]")) show("论文灵感")})
}
function drawWheel(fig,host){
  const s=fig.style
  const source=s.colors[s.primary]
  const [base,sat,light]=hsl(source)
  const self=fig.target===s.primary
  const head=element(host,"div","","matchHeader")
  element(head,"b",self?say("Base · ","主色 · ")+fig.roles[s.primary].name:fig.roles[s.primary].name+" → "+fig.roles[fig.target].name)
  element(head,"small",self?say("Pick another component","点其他组件看搭配"):say("Apply to selection","点色块只改「"+fig.roles[fig.target].name+"」"))
  if(self||sat<2){
    if(sat<2) element(host,"p","灰色没有明确色相。可先选一个有色主色。")
    const row=element(host,"div","","quick")
    for(const c of ["#303943","#345778","#1d6488","#176664","#566642","#946527","#934528","#8d3957","#68467e","#414b89"]){
      swatch(row,c,"常用色",()=>setTone(fig,c))
    }
    return
  }
  const area=element(host,"div","","hueArea")
  const wheel=element(area,"div","","wheel")
  const pairs=element(area,"div","","pairs")
  const stops=Array.from({length:25},(_,i)=>fromHSL((base+i*15)%360,limit(sat,35,70),51))
  wheel.style.setProperty("--spectrum","conic-gradient("+stops.join(",")+")")
  function place(node,angle,r){
    const t=angle*Math.PI/180
    node.style.left=(50+r*Math.sin(t))+"%"
    node.style.top=(50-r*Math.cos(t))+"%"
  }
  const center=element(wheel,"div","","core")
  center.style.background=source
  center.style.color=contrast(source,"#ffffff")>4.5?"white":"#101820"
  center.append(say("Base","主色"),document.createElement("br"),Math.round(base)%360+"°")
  for(const d of [0,90,180,270]) place(element(wheel,"small",d===270?"−90°":d+"°"),d,d%180===0?50:52)
  const apply=(angle,hex,title)=>{
    const action=()=>setTone(fig,hex)
    const dot=swatch(wheel,hex,title,action)
    place(dot,angle,36)
    return action
  }
  const rows=[[0,"同色"],[15,"微调"],[30,"邻近"],[45,"过渡"],[60,"间隔"],[90,"四方"],[120,"三角"],[150,"分裂互补"],[180,"互补"]]
  const candidates=[]
  for(const [angle,name] of rows){
    const row=element(pairs,"div","","pickLine")
    element(row,"span",(angle===0||angle===180?"":"±")+angle+"° "+ui(name))
    for(const sign of [-1,1]){
      const delta=angle*sign
      const tone=angle===0?light+sign*14:light
      const hex=adaptHue(base+delta,limit(sat,20,65),tone)
      const title=angle===0?ui(sign===1?"同色较亮":"同色较暗"):ui(name)+" "+(delta>0?"+":"")+delta+"°"
      if(angle===180&&sign===1) continue
      const run=angle===0&&sign===1?()=>setTone(fig,hex):apply(delta,hex,title)
      const option=swatch(row,hex,title,run)
      if(angle>0) candidates.push({angle,hex,run,title})
      if(angle===180) option.style.gridColumn="span 2"
      if(hex===s.colors[fig.target]) option.classList.add("active")
    }
  }
  // 强调路径优先用互补色，其他组件选相邻或分隔较清楚且不与已有组件重合的色相。
  const preferred=fig.target===fig.accent?[180,150,120]:[30,45,60,90,120]
  const occupied=s.colors.filter((_,i)=>i!==fig.target).map(color=>hsl(color)[0])
  const distinct=c=>occupied.every(other=>Math.abs((hsl(c.hex)[0]-other+540)%360-180)>=24)
  const pick=preferred.map(angle=>candidates.find(c=>c.angle===angle&&distinct(c))).find(Boolean)
    ??candidates.find(c=>c.angle===preferred[0])
  const quick=element(wheel,"button","","topPick")
  element(quick,"i").style.background=pick.hex
  quick.append(say("Try · ","推荐 · ")+(pick.angle===180?ui("互补")+" 180°":pick.title))
  quick.title=say("Apply to ","应用到")+fig.roles[fig.target].name+" "+pick.hex
  quick.onclick=pick.run
}
function refreshHarmony(fig){
  const s=fig.style
  const host=get("harmony")
  for(const row of get("editor").querySelectorAll(".role")){
    const i=Number(row.dataset.role)
    const pin=row.querySelector(".mainColor")
    pin.textContent=i===s.primary?say("✓ Base","✓ 主色"):say("Set base","设主色")
    pin.setAttribute("aria-pressed",i===s.primary)
    row.classList.toggle("chosen",i===fig.target)
    row.querySelector(".roleName").setAttribute("aria-pressed",i===fig.target)
    row.querySelector("input[type=color]").value=s.colors[i]
    row.querySelector("input[type=text]").value=s.colors[i].toUpperCase()
    get("currentStrip").children[i].style.background=s.colors[i]
  }
  if(!host.children.length){
    element(host,"div").id="wheelBox"
    addAdjustments(host,fig)
  }
  const wheelBox=get("wheelBox")
  wheelBox.replaceChildren()
  drawWheel(fig,wheelBox)
  const values=hsl(s.colors[fig.target])
  values.push(s.transparency[fig.target])
  get("adjustName").textContent=fig.roles[fig.target].name+say(" · Adjust"," · 微调")
  host.querySelectorAll(".tune").forEach((row,i)=>{
    const value=Math.round(values[i])
    const input=row.querySelector("input")
    if(document.activeElement!==input) input.value=value
    row.querySelector("output").textContent=value+(i?"%":"°")
    for(const option of row.querySelectorAll("button")) option.setAttribute("aria-pressed",value===Number(option.dataset.value))
  })
  const target=s.colors[fig.target]
  const opacity=100-s.transparency[fig.target]
  const ratio=contrast(colorMix(target,opacity),"#ffffff")
  const hint=get("ratio")
  hint.className="miniTip"+(ratio<4.5?" low":"")
  hint.textContent=say("Contrast on white ","白底对比度 ")+ratio.toFixed(2)+"∶1"+(ratio<4.5?say(". Darken or reduce transparency for small text.","，小字建议加深或降低透明度。"):"")
  updateSelection()
}
function addAdjustments(parent,fig){
  const head=element(parent,"div","","matchHeader")
  element(head,"b").id="adjustName"
  element(head,"button","还原此组件","mini").onclick=()=>{
    changeStyle(s=>{
      s.colors[fig.target]=fig.defaults.colors[fig.target]
      s.transparency[fig.target]=0
    },true,false)
    refreshHarmony(fig)
  }
  const rows=[
    ["色相",359,[["冷蓝",210],["青色",175],["橙色",30]]],
    ["饱和度",100,[["柔和",22],["适中",45],["鲜明",70]]],
    ["明度",100,[["深色",26],["中等",39],["浅色",66]]],
    ["透明度",100,[["不透明",0],["轻透",20],["半透",50]]]
  ]
  rows.forEach(([label,max,presets],i)=>{
    const row=element(parent,"div","","tune")
    element(row,"span",label)
    const input=element(row,"input")
    Object.assign(input,{type:"range",min:0,max})
    input.setAttribute("aria-label",ui(label))
    element(row,"output")
    const buttons=element(row,"div")
    let initial=null
    function adjust(value){
      const first=!initial
      initial??=hsl(fig.style.colors[fig.target])
      if(i===3) {
        changeStyle(s=>s.transparency[fig.target]=value,first,false)
        refreshHarmony(fig)
      }else{
        const channels=initial.slice()
        channels[i]=value
        if(i===0 && channels[1]<1) channels[1]=38
        setTone(fig,fromHSL(...channels),first)
      }
      input.value=value
    }
    input.oninput=()=>adjust(input.valueAsNumber)
    input.onchange=()=>initial=null
    for(const [name,value] of presets){
      const button=element(buttons,"button",name)
      button.dataset.value=value
      button.onclick=()=>{
        adjust(value)
        initial=null
      }
    }
  })
  element(parent,"p").id="ratio"
}
function addInk(editor,fig){
  const box=element(editor,"div")
  box.id="ink"
  const controls=element(box,"div","","actions")
  element(controls,"b","文字")
  const picker=element(controls,"input")
  picker.type="color"
  picker.value=fig.style.ink??"#242932"
  picker.setAttribute("aria-label",say("Text color","文字颜色"))
  const hint=element(box,"p","","miniTip")
  const select=(value,remember=true)=>{
    changeStyle(s=>s.ink=value,remember,false)
    update()
  }
  function update(){
    const ink=fig.style.ink
    picker.value=ink??"#242932"
    for(const b of controls.querySelectorAll("button")) b.setAttribute("aria-pressed",b.dataset.color===(ink??""))
    hint.textContent=ink?ink.toUpperCase()+say(" · Contrast on white "," · 白底对比度 ")+contrast(ink,"#ffffff").toFixed(2)+"∶1":say("Keep original text colors and white labels.","保留原有文字配色和反白编号")
    hint.classList.toggle("low",Boolean(ink&&contrast(ink,"#ffffff")<4.5))
  }
  let first=true
  picker.oninput=()=>{
    select(picker.value,first)
    first=false
  }
  picker.onchange=()=>first=true
  for(const [name,color] of [["原图",null],["墨黑","#1e2328"],["藏蓝","#192f49"],["暖灰","#504742"]]){
    const button=element(controls,"button",name)
    button.dataset.color=color??""
    button.onclick=()=>select(color)
  }
  update()
}
function addGroundPresets(editor,fig){
  const area=element(editor,"div","","choices")
  const presets=[
    ["纯白",0,"#ffffff"],["随组件 · 淡",5,"#ffffff"],["随组件 · 中",10,"#ffffff"],
    ["主色统一",0,"#ffffff",colorMix(fig.style.colors[fig.style.primary],7)],
    ["冷灰纸",0,"#f3f6fa"],["暖白纸",0,"#fcf8ef"]
  ]
  for(const [name,tint,page,base] of presets){
    const button=element(area,"button")
    const shape=element(button,"span","","shape")
    shape.style.background=base??(tint?colorMix(fig.style.colors[fig.style.primary],tint):page)
    shape.style.border="1px solid #c8d3da"
    button.append(ui(name))
    button.onclick=()=>changeStyle(s=>{
      s.paperColor=page
      s.tint=tint
      s.backs.fill(base??null)
      s.enabled.fill(true)
    })
  }
}
function groundQuick(editor,fig,i){
  const group=element(editor,"div","","quick")
  const source=fig.style.colors[i<0?fig.style.primary:fig.panels[i].role]
  const options=[["白","#ffffff"],["冷灰","#f2f5f8"],["暖白","#fcf7ed"],["蓝","#ebf2fa"],["紫","#f1edf8"],["粉","#faebeb"],["青","#ebf6f4"],["随色 5%",colorMix(source,5)],["随色 12%",colorMix(source,12)]]
  for(const [label,color] of options){
    swatch(group,color,(i<0?say("Canvas","画布"):fig.panels[i].name)+" "+say(ui(label).replace("随色 ","Tint "),label),()=>changeStyle(s=>{
      if(i<0) s.paperColor=color
      else{
        s.enabled[i]=true
        s.backs[i]=color
      }
    }))
  }
}
