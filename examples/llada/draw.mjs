import {mkdirSync,writeFileSync} from "node:fs"
import {join} from "node:path"
import {refined} from "./refined.mjs"

const ink="#1c2938"
const muted="#47596d"
const edge="#becbd6"
const names=[["Context","可见内容"],["Mask","遮盖位置"],["Predictor","预测模型"],["Prediction","预测内容"]]
const drafts=[
  {id:"direct",draw:direct,colors:["#436894","#a45325","#725195","#137465"],
   notes:["Draw directly from the paper","直接阅读论文绘图"]},
  {id:"refined",draw:refined,colors:["#305880","#ac531e","#5d5084","#087264"],
   notes:["Align the tokens across decoding steps","参考同领域方法图，逐轮对齐词元"]}
]

function direct({label,text,box,arrow,row,panel,colors,rule}){
  const [context,mask,model,output]=colors
  const stages=[label("Pretraining","预训练"),label("Instruction tuning","指令微调"),label("Generation","生成")]
  const sources=[label("Full sequence","完整序列"),label("Prompt + response","提示与回答"),label("Prompt + masks","提示与全遮盖回答")]
  const operations=[label("Mask at rate t","按概率 t 遮盖"),label("Mask response only","只遮盖回答"),label("Predict in parallel","并行预测")]
  const results=[label("Masked loss × 1/t","遮盖处损失 × 1/t"),label("Response loss × 1/t","回答遮盖处损失 × 1/t"),label("Remask and repeat","重遮低置信度词，继续预测")]
  const inputs=["0000","0000","0011"]
  const noisy=["1010","0001","0033"]
  const targets=["3-3-","---3","0031"]
  text(42,54,"LLaDA",37,ink,700)
  text(212,52,label("Bidirectional Transformer","双向 Transformer"),31,muted)
  for(const [i,[en,zh]] of names.entries()){
    const x=723+i*178
    box(x,29,22,22,colors[i],colors[i],4)
    text(x+31,50,label(en,zh),24)
  }
  stages.forEach((name,i)=>{
    const y=87+i*208
    panel(name,i,[16,y,1408,191])
    rule(24,y,1416,y,edge)
    text(42,y+75,"0"+(i+1),27,colors[i],700)
    text(42,y+119,name,29,ink,700)
    const center=y+117
    row(335,center,inputs[i],58)
    row(678,center,noisy[i],58)
    row(1107,center,targets[i],58)
    if(i!==2) arrow(574,center,662,center)
    else{
      arrow(567,center,588,center)
      arrow(656,center,675,center)
      arrow(927,center,1094,center)
    }
    if(i!==2){
      arrow(925,center,961,center)
      arrow(1058,center,1098,center)
    }
    text(451,y+54,sources[i],26,muted,500,"middle")
    text(794,y+54,operations[i],26,muted,500,"middle")
    text(1223,y+54,results[i],25,muted,500,"middle")
    const x=i===2?624:1011
    const w=i===2?30:43
    box(x-w,center-33,2*w,66,model,model,9)
    text(x,center+9,"pθ",30,"#ffffff",700,"middle")
    if(i!==0) rule(447,center-36,447,center+36,context,2)
  })
}

function render(draft,zh){
  const label=(en,cn)=>zh?cn:en
  const colors=draft.colors
  const parts=[]
  const panels=[]
  const elbows=[]
  const roles=names.map((pair,i)=>({name:label(...pair),color:colors[i],tones:{[colors[i]]:100}}))
  function tint(i,pct=12){
    const hex="#"+colors[i].slice(1).match(/../g).map(s=>Math.round(255+(parseInt(s,16)-255)*pct/100).toString(16).padStart(2,"0")).join("")
    roles[i].tones[hex]=pct
    return hex
  }
  function text(x,y,s,size=25,color=ink,weight=400,align="start"){
    parts.push(`<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" font-weight="${weight}" fill="${color}">${s}</text>`)
  }
  function box(x,y,w,h,fill,stroke="none",r=7,dash=""){
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-dasharray="${dash||"none"}"/>`)
  }
  function path(d,color=muted,width=2,fill="none"){
    parts.push(`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}"/>`)
  }
  function rule(x,y,u,v,color=edge,width=2){path(`M${x} ${y}L${u} ${v}`,color,width)}
  function arrow(x,y,u,v,color=muted){
    const angle=Math.atan2(v-y,u-x)
    const a=Math.cos(angle)*12,b=Math.sin(angle)*12
    rule(x,y,u-a,v-b,color,2.6)
    path(`M${u} ${v}l${-a+b/2} ${-b-a/2}l${-b} ${a}Z`,color,1,color)
  }
  function row(x,y,states,pitch,words=[],height=54){
    Array.from(states).forEach((s,i)=>{
      const cx=x+pitch*(i+.5)-4
      if(s==="-") return rule(cx-11,y,cx+11,y)
      const role=Number(s)
      box(x+pitch*i,y-height/2,pitch-8,height,tint(role),colors[role],7,role===1?"6 4":"")
      const word=role===1?"M":words[i]??"x"+"₁₂₃₄₅₆"[i]
      text(cx,y+9,word,26,role===1?colors[1]:ink,role===1?700:500,"middle")
    })
  }
  function panel(name,role,box){panels.push({name,role,box,headerHeight:66})}
  draft.draw({label,text,box,rule,arrow,row,panel,colors,path,tint,elbows,ink,muted,edge})
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="720" viewBox="0 0 1440 720" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif">\n${parts.join("\n")}\n</svg>\n`
  return {svg,roles,panels,elbows}
}

const folder=process.argv[2]
if(!folder) throw new Error("Provide an output folder")
mkdirSync(folder,{recursive:true})
for(const draft of drafts){
  const {svg,...config}=render(draft,false)
  const zh=render(draft,true)
  const save=(name,contents)=>writeFileSync(join(folder,name),contents,{flag:"wx"})
  const file=draft.id
  save(file+".svg",svg)
  save(file+".zh.svg",zh.svg)
  const plan={...config,width:1440,height:720,svg:file+".svg",accent:3,
    title:"LLaDA · Training and generation",sourceTerms:["LLaDA","remasking","pre-training"],
    caption:"Nie et al., §§2.1–2.4. M marks a mask. Tokens, predictions and confidence are illustrative.",
    zh:{svg:file+".zh.svg",roleNames:zh.roles.map(r=>r.name),panelNames:zh.panels.map(p=>p.name),
        label:"LLaDA · 训练与生成",note:draft.notes[1],caption:"Nie 等，§§2.1–2.4。M 表示遮盖，词元、预测与置信度均为示意。"}}
  save(file+".json",JSON.stringify(plan,null,2)+"\n")
}
