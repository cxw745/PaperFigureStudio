import {readFileSync} from "node:fs"
import {execFileSync} from "node:child_process"
import {extname} from "node:path"

function paperText(file){
  if(extname(file).toLowerCase()!==".pdf") return readFileSync(file,"utf8")
  const script="from pypdf import PdfReader\nimport sys\nfor page in PdfReader(sys.argv[1]).pages: print(page.extract_text() or '')"
  return execFileSync("python3",["-c",script,file],{encoding:"utf8",maxBuffer:64*1024*1024})
}

// 本地概览只提取摘要原句，避免把先后出现的句子解释成因果关系。
export function paperMap(file,terms=[]){
  const text=paperText(file).normalize("NFKC").replace(/\r/g,"").replace(/(\p{L})-\n(\p{Ll})/gu,"$1$2")
  for(const term of terms){
    if(!text.includes(term)) throw new Error("Source text does not contain "+term)
  }
  const parts=text.split(/\\begin\{abstract\}|^[#*\s]*\babstract\b[ \t:—.-]*|^[#* \t]*摘要[：:\s]*/im)
  const body=(parts[1]??parts[0]).split(/\\end\{abstract\}|\n\s*(?:1\.?\s+|#+\s*)?(?:introduction|引言|关键词|keywords)\b/i)[0]
  const clean=body.replace(/\\(?:cite\w*|ref|label)\{[^}]*\}/g,"").replace(/\s+/g," ").replace(/ +([,.!?])/g,"$1").trim()
  const sentences=Array.from(new Intl.Segmenter("en",{granularity:"sentence"}).segment(clean),s=>s.segment.trim()).filter(s=>s.length>12)
  if(!sentences.length) throw new Error("No readable sentences. Supply a text PDF or UTF-8 manuscript.")
  const chosen=sentences.length<=6?sentences:[0,1,2,3,4,5].map(i=>sentences[Math.round(i*(sentences.length-1)/5)])
  const nodes=chosen.map((detail,i)=>({name:"Excerpt "+(i+1),detail}))
  return {kind:"map",title:parts.length>1?"Abstract at a glance":"Opening passages",nodes,
    caption:"Selected sentences in reading order. Verify the extraction against the source."}
}

const escapeText=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
const ink="#14273b"
const rule="#c9d3dc"
const font="Arial, Helvetica, sans-serif"
function text(x,y,label,size=20,color=ink,weight=400,anchor="start"){
  return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'">'+escapeText(label)+'</text>'
}
function rect(x,y,w,h,fill,stroke="none",r=6){
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="'+r+'" stroke="'+stroke+'" stroke-width="1.5"/>'
}
function line(x,y,u,v,color=rule,width=1.5){
  return '<path d="M'+x+' '+y+'L'+u+' '+v+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>'
}
function arrow(x,y,u,color){
  return line(x,y,u-7,y,color,2.4)+'<path fill="'+color+'" d="M'+u+' '+y+'l-11 -6v12Z"/>'
}
function wrap(label,width){
  const lines=[]
  let current=""
  let used=0
  for(const token of label.match(/[a-zA-Z0-9'’-]+|\s+|./gu)??[]){
    const length=/[^\x00-\xff]/.test(token)?1.0:token.length*.56
    if(used+length>width&&current){
      lines.push(current.trim())
      current=""
      used=0
    }
    current+=token
    used+=length
  }
  if(current.trim()) lines.push(current.trim())
  return lines
}
function paragraph(x,y,lines,size=20,gap=28,color=ink){
  return lines.map((s,i)=>text(x,y+i*gap,s,size,color)).join("")
}
function draw(fig,parts,height){
  fig.width=1440
  fig.height=height
  fig.svg='<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="'+height+'" viewBox="0 0 1440 '+height+'" font-family="'+font+'">'+parts.join("")+"</svg>"
  return fig
}
function header(p){
  return [text(34,44,p.kicker??"PAPER OVERVIEW",17,"#53667b",700),text(32,97,p.title,40,ink,700)]
}
function stage(fig,parts,i,x,y,w,h,label){
  const title=fig.roles[i].name
  const color=fig.roles[i].color
  fig.panels.push({name:title,role:i,box:[x,y,w,h],headerHeight:55})
  const prefix=String(i+1).padStart(2,"0")
  parts.push('<g class="pf-plain">',text(x+19,y+35,prefix,19,color,700),"</g>")
  parts.push('<g class="pf-badges" display="none">',rect(x+13,y+11,33,33,color,"none",17),text(x+30,y+34,prefix,16,"#ffffff",700,"middle"),"</g>")
  parts.push(text(x+58,y+36,label,23,color,700),'<g class="pf-lines">',line(x+15,y+54,x+w-15,y+54),"</g>")
}
function cards(plan,fig){
  const parts=header(plan)
  const count=plan.nodes.length
  const cols=count===4?2:Math.min(3,count)
  const width=(1380-50*(cols-1))/cols
  const lines=plan.nodes.map(node=>wrap(node.detail,(width-54)/21))
  const height=108+Math.max(4,plan.minLines??0,...lines.map(group=>group.length))*29
  const flow=plan.kind==="flow"
  // 多行流程按蛇形排列，读者沿箭头从上一行末尾进入下一行。
  for(const [i,node] of plan.nodes.entries()){
    const row=Math.floor(i/cols)
    const reverse=flow&&row%2===1
    const col=reverse?cols-1-i%cols:i%cols
    const x=30+col*(width+50)
    const y=140+row*(height+54)
    const c=fig.roles[i].color
    stage(fig,parts,i,x,y,width,height,node.name)
    parts.push(rect(x+16,y+78,4,height-107,c,"none",1),paragraph(x+32,y+95,lines[i],20,29))
    if(flow&&i<count-1){
      if(i%cols===cols-1){
        const mid=x+width/2
        parts.push(line(mid,y+height+3,mid,y+height+40,c,2.4),'<path d="M'+mid+' '+(y+height+51)+'l-6 -12h12Z" fill="'+c+'"/>')
      }else if(reverse){
        parts.push('<g transform="translate('+x+' '+(y+height/2)+') scale(-1 1)">',arrow(2,0,48,c),"</g>")
      }else parts.push(arrow(x+width+2,y+height/2,x+width+48,c))
    }
  }
  return draw(fig,parts,120+Math.ceil(count/cols)*(height+54))
}

// 示意图以三个来源和三个生成位置展示两种聚合顺序，方格不编码实测数值。
function comparison(plan,fig){
  const parts=header(plan)
  const [input,top,bottom]=plan.nodes
  const [source,a,b]=fig.roles.map(role=>role.color)
  stage(fig,parts,0,26,133,300,534,input.name)
  parts.push(text(52,244,input.query,22,ink,700),text(52,276,input.index,20))
  for(let i=0;i<3;i++){
    const y=323+68*i
    parts.push(rect(52,y,228,52,"#ffffff",rule),rect(52,y,7,52,source,"none",2))
    parts.push(text(74,y+33,input.unit+" "+(i+1),20),text(254,y+33,"w"+["₁","₂","₃"][i],20,source,700,"end"))
  }
  parts.push(paragraph(52,566,wrap(input.detail,21),19,26))
  parts.push(line(326,401,356,401,source,2.4))
  for(const [row,node] of [top,bottom].entries()){
    const color=row?b:a
    const y=133+row*278
    const center=y+128
    const start="M356 401"
    const d=start+" V"+(center+(row?-10:10))+" Q356 "+center+" 366 "+center+" H378"
    parts.push('<path d="'+d+'" fill="none" stroke="'+source+'" stroke-width="2.4"/>',arrow(377,center,389,source))
    fig.elbows.push([start+" V"+(center+(row?-10:10)),356,401,356,center,378,center,10])
    stage(fig,parts,row+1,390,y,1022,256,node.name)
    parts.push(text(1386,y+35,node.order,19,color,700,"end"))
    for(let i=0;i<3;i++){
      for(let j=0;j<3;j++){
        const x=430+j*59
        const v=y+78+i*36
        parts.push(rect(x,v,50,29,"white",rule,4),text(x+25,v+21,"p"+["₁","₂","₃"][i]+["₁","₂","₃"][j],19,ink,400,"middle"))
      }
      const x=row?425+i*59:425
      const v=row?y+72:y+74+i*36
      parts.push(rect(x,v,row?60:178,row?113:37,"none",color,5))
    }
    parts.push(arrow(618,center,686,color))
    for(let i=0;i<3;i++){
      const v=center+(i-1)*40
      parts.push(rect(704,v-17,208,34,"white",color,5))
      parts.push(text(808,v+6,node.intermediate+" "+(i+1),18,color,700,"middle"))
    }
    parts.push(arrow(929,center,993,color))
    parts.push(rect(1010,center-40,368,80,color,"none",8))
    parts.push(text(1194,center+8,node.combine,23,"#ffffff",700,"middle"))
    parts.push(text(427,y+225,node.detail,21))
  }
  parts.push(line(33,693,1407,693),text(34,728,plan.legend,19,"#43556b"))
  return draw(fig,parts,756)
}

export function renderPlan(plan){
  if(!["map","flow","compare"].includes(plan.kind)) throw new Error("Use kind map, flow or compare")
  if(!plan.title||!Array.isArray(plan.nodes)||!plan.nodes.length||plan.nodes.length>6) throw new Error("Supply a title and 1–6 nodes")
  if(plan.kind==="compare"){
    const [input,first,second]=plan.nodes
    if(plan.nodes.length!==3 || !input.query || !input.index || !input.unit || !plan.legend ||
       [first,second].some(node=>!node.order||!node.intermediate||!node.combine)){
      throw new Error("A grid comparison needs input, two aggregation routes and a legend. See examples/mixture-v2.json")
    }
  }
  const colors=["#365775","#116966","#854766","#8a4e2e","#514482","#44663c"]
  const roles=plan.nodes.map((node,i)=>{
    const color=node.color??colors[i]
    if(!node.name||!node.detail||!/^#[a-f0-9]{6}$/i.test(color)) throw new Error("Check node "+(i+1))
    return {name:node.name,color,tones:{[color]:100}}
  })
  if(new Set(roles.map(r=>r.color.toLowerCase())).size!==roles.length) throw new Error("Use distinct role colors")
  const fig={roles,panels:[],elbows:[],caption:plan.caption,accent:roles.length-1}
  const output=plan.kind==="compare"?comparison(plan,fig):cards(plan,fig)
  if(plan.zh){
    const translated=renderPlan({...plan,...plan.zh,zh:null})
    if(translated.height!==fig.height||translated.roles.length!==fig.roles.length){
      throw new Error("Use the same node count and geometry in both languages. Set minLines to match heights.")
    }
    output.translations={zh:translated}
  }
  return output
}
