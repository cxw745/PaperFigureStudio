import {createHash, randomUUID} from "node:crypto"
import {existsSync, mkdirSync, readFileSync, renameSync, rmdirSync, writeFileSync} from "node:fs"
import {dirname, extname, join, resolve} from "node:path"
import {parseArgs} from "node:util"
import {paperMap, renderPlan} from "./svg.mjs"

const {values,positionals}=parseArgs({
  allowPositionals:true,
  options:Object.fromEntries(["out","paper","figure","label","note","plan","count","from"].map(name=>[name,{type:"string"}]))
})
const [command,input]=positionals
const out=resolve(values.out??"figures")
const index=join(out,"index.html")
const catalogPath=join(out,"catalog.js")
const prefix="window.figureCatalog = "
const read=path=>readFileSync(path,"utf8")
const asset=name=>read(new URL("../assets/"+name,import.meta.url))
const group=values.figure??"1"

function loadLibrary(){
  if(!existsSync(catalogPath)){
    if(existsSync(index)) throw new Error("Choose another --out directory. An unrelated index.html already exists.")
    return {format:1,key:randomUUID(),paper:values.paper??"Paper",entries:[]}
  }
  const contents=read(catalogPath)
  if(!contents.startsWith(prefix)) throw new Error("Unrecognized catalog")
  const data=JSON.parse(contents.slice(prefix.length))
  if(data.format!==1) throw new Error("Unsupported library format")
  if(values.paper && values.paper!==data.paper) throw new Error("Use one directory per paper")
  return data
}

function createIndex(upgrade=false){
  if(!upgrade && existsSync(index)) return
  const app=["locale.js","studio.js","harmony.js","variants.js","compare.js"].map(asset).join("\n")
  const html=asset("review.html").replace("// REVIEW_STUDIO",()=>app)
  if(!existsSync(index)){
    writeFileSync(index,html,{flag:"wx"})
    return
  }
  const previous=read(index)
  if(previous===html) return
  if(!previous.includes("window.figureCatalog") || !previous.includes("Paper Figure Studio")) throw new Error("Unrecognized page")
  const backup=join(out,".backups")
  mkdirSync(backup,{recursive:true})
  const uid=randomUUID()
  writeFileSync(join(backup,"viewer-"+uid+".bak"),previous,{flag:"wx"})
  const staged=index+"."+uid
  writeFileSync(staged,html,{flag:"wx"})
  renameSync(staged,index)
}

function prepareFile(path){
  if(extname(path).toLowerCase()===".png"){
    const image=readFileSync(path)
    if(image.subarray(0,8).toString("hex")!=="89504e470d0a1a0a") throw new Error("Invalid PNG")
    return {fig:{src:"data:image/png;base64,"+image.toString("base64")}}
  }
  const plan=JSON.parse(read(path))
  if(!plan.svg) return {fig:renderPlan(plan),plan}
  const svg=read(resolve(dirname(path),plan.svg))
  if(!svg.includes("viewBox=")||!plan.roles?.length||!(plan.width>0 && plan.height>0)){
    throw new Error("Static SVG needs viewBox, width, height and color roles")
  }
  const bound=new Set()
  for(const role of plan.roles){
    if(!/^#[\da-f]{6}$/i.test(role.color)) throw new Error("Invalid role color")
    role.tones??={[role.color]:100}
    for(const [hex,tone] of Object.entries(role.tones)){
      const source=hex.toLowerCase()
      if(bound.has(source)||!svg.toLowerCase().includes(source)||!(tone>0 && tone<=100)) throw new Error("Check SVG color binding "+source)
      bound.add(source)
    }
  }
  for(const colors of Object.values(plan.presets??{})){
    if(colors.length!==plan.roles.length||colors.some(c=>!/^#[\da-f]{6}$/i.test(c))) throw new Error("Check preset colors")
  }
  const fig={...plan,svg}
  const archive={...plan,svg:"figure.svg"}
  if(plan.zh?.svg){
    const translated=read(resolve(dirname(path),plan.zh.svg))
    const viewBox=source=>source.match(/\bviewBox=["']([^"']+)["']/)?.[1]
    if(!viewBox(svg)||viewBox(svg)!==viewBox(translated)) throw new Error("Translated SVG needs the same viewBox")
    const paints=translated.toLowerCase()
    for(const color of bound){
      if(!paints.includes(color)) throw new Error("Missing translated color "+color)
    }
    function rename(items=[],names){
      if(!names) return items
      if(names.length!==items.length) throw new Error("Check translated component count")
      return items.map((item,i)=>({...item,name:names[i]}))
    }
    fig.translations={zh:{svg:translated,caption:plan.zh.caption,
      roles:rename(plan.roles,plan.zh.roleNames),panels:rename(plan.panels,plan.zh.panelNames)}}
    archive.zh={...plan.zh,svg:"figure.zh.svg"}
    fig.zh=archive.zh
  }
  return {fig,plan:archive}
}

function prepareBatch(path){
  const manifest=JSON.parse(read(path))
  const extra=manifest.mode==="styles"
  const count=Number(values.count??(extra?1:3))
  if(!Number.isSafeInteger(count)||count<1) throw new Error("--count must be a positive integer")
  const load=file=>prepareFile(resolve(dirname(path),file))
  if(manifest.pairs){
    const expected=extra?count:count+1
    if(manifest.pairs.length!==expected) throw new Error("Expected "+expected+" draft/refinement pairs")
    const sources=manifest.pairs.flatMap(pair=>[load(pair.draft),load(pair.refined)])
    const art=new Set(sources.map(({fig})=>fig.svg??fig.src))
    if(art.size!==sources.length) throw new Error("Each draft and refinement needs distinct artwork")
    const websites=manifest.pairs.slice(extra?0:2).map(pair=>new URL(pair.reference).href)
    if(new Set(websites).size!==websites.length) throw new Error("Choose a different design reference for each style")
    return {sources,pairing:{mode:extra?"styles":"full",websites}}
  }
  const {variants,control}=manifest
  if(!Array.isArray(variants)||variants.length!==count){
    throw new Error("Expected "+count+" variant files. Pass --count to change the default of 3.")
  }
  const sources=variants.map(load)
  const art=new Set(sources.map(({fig})=>fig.svg??fig.src))
  if(art.size!==count) throw new Error("Each variant needs distinct artwork")
  return {sources,control:control?load(control):null}
}

function describe({fig,plan},fallback){
  const label=values.label??fallback??plan?.title??"Figure "+group
  const note=values.note??plan?.note??""
  const translations=plan?.zh?{zh:{label:plan.zh.label,note:plan.zh.note}}:undefined
  return {fig,label,note,translations}
}

function writeDrawing(folder,dir,source,details){
  const {fig,plan}=source
  const {label,note,translations}=details
  const uid=randomUUID()
  mkdirSync(folder,{recursive:true})
  if(plan) writeFileSync(join(folder,"plan.json"),JSON.stringify(plan,null,2)+"\n")
  if(plan?.zh?.svg && fig.translations?.zh?.svg) writeFileSync(join(folder,"figure.zh.svg"),fig.translations.zh.svg)
  if(fig.svg) writeFileSync(join(folder,"figure.svg"),fig.svg)
  else writeFileSync(join(folder,"figure.png"),Buffer.from(fig.src.split(",")[1],"base64"))
  const data="window.figureSnapshots["+JSON.stringify(uid)+"] = "+JSON.stringify(fig)+"\n"
  writeFileSync(join(folder,"snapshot.js"),data)
  return {uid,label,note,translations,file:dir+"/snapshot.js"}
}

function append(library,{sources,control,pairing}){
  if(!/^[\w-]+$/.test(group)) throw new Error("Use a figure number or a short ID such as S1")
  const history=library.entries.filter(e=>e.group===group)
  const previous=history.at(-1)
  const parent=values.from
  if(parent){
    const candidates=history.flatMap(e=>[e,...(e.alternatives??[]),e.control])
    if(command!=="add"||!candidates.some(e=>e?.uid===parent)) throw new Error("Use add --from with a drawing UID in this figure")
  }
  const batch=command==="batch"
  const details=sources.map(source=>describe(source,batch?undefined:previous?.label))
  const baseline=control?describe(control):null
  const payload=batch?{variants:details,control:baseline,pairing}:{...details[0],parent}
  const digest=createHash("sha256").update(JSON.stringify(payload)).digest("hex")
  if(previous?.digest===digest){
    console.log("Unchanged. "+index)
    return
  }
  if(pairing?.mode==="styles"){
    if(!history.length) throw new Error("Create the academic drawing before adding styles")
    const used=new Set(history.flatMap(entry=>entry.pairing?.websites??[]))
    for(const url of pairing.websites){
      if(used.has(url)) throw new Error("Choose a new design reference. Already used "+url)
    }
  }
  const version=(previous?.version??0)+1
  const uid=randomUUID()
  const dir="versions/"+group+"/v"+String(version).padStart(3,"0")
  const target=join(out,dir)
  mkdirSync(dirname(target),{recursive:true})
  createIndex(batch)
  // 各方案和可选对照全部写好后，一次发布整个版本。
  const pending=join(dirname(target),".new-"+uid)
  const drawings=sources.map((source,i)=>{
    const name=batch?"variant-"+(i+1):""
    return writeDrawing(join(pending,name),name?dir+"/"+name:dir,source,details[i])
  })
  const entry={...drawings[0],group,version,digest,date:new Date().toISOString().slice(0,10)}
  if(batch) entry.alternatives=drawings.slice(1)
  if(pairing) entry.pairing=pairing
  if(parent) entry.parent=parent
  if(control) entry.control=writeDrawing(join(pending,"control"),dir+"/control",control,baseline)
  renameSync(pending,target)
  library.entries.push(entry)
  const staged=catalogPath+"."+uid
  writeFileSync(staged,prefix+JSON.stringify(library,null,2)+"\n",{flag:"wx"})
  renameSync(staged,catalogPath)
  console.log("Figure "+group+" v"+version+(batch?" · "+drawings.length+" variants":"")+" → "+index)
}

if(command==="upgrade"){
  if(!existsSync(catalogPath)) throw new Error("Select an existing workspace with --out")
  loadLibrary()
  createIndex(true)
  console.log(index)
}else if(command==="list"){
  for(const e of loadLibrary().entries){
    console.log(e.group,"v"+e.version,e.label,e.note,dirname(e.file))
    for(const alt of e.alternatives??[]) console.log("  ",alt.label,alt.note,dirname(alt.file))
    if(e.control) console.log("  Control",e.control.label,dirname(e.control.file))
    if(e.pairing) console.log("  References",...e.pairing.websites)
  }
}else if(input && ["add","paper","batch"].includes(command)){
  let source
  if(command==="paper"){
    const supplied=values.plan?prepareFile(values.plan):null
    const plan=paperMap(input,supplied?.plan?.sourceTerms)
    source=supplied??{fig:renderPlan(plan),plan}
  }else if(command==="batch") source=prepareBatch(input)
  else source=prepareFile(input)
  mkdirSync(out,{recursive:true})
  const lock=join(out,".publishing")
  mkdirSync(lock)
  try{
    append(loadLibrary(),command==="batch"?source:{sources:[source]})
  }finally{
    rmdirSync(lock)
  }
}else{
  console.log("node scripts/studio.mjs paper FILE [--plan diagram.json] | add PLAN_OR_PNG [--from UID] | list | upgrade")
  console.log("node scripts/studio.mjs batch set.json [--count 3]")
  console.log("  --out figures --paper TITLE --figure 1 --label NAME --note CHANGE")
  if(command && command!=="help") process.exitCode=1
}
