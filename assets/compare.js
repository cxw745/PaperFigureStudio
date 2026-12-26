async function ensureEntry(index){
  if(!loading.has(index)) loading.set(index,loadEntry(index))
  await loading.get(index)
}

// 同轮比较以学术原稿为基准。跨版本时尽量选择相同序号。
function comparisonPairs(index){
  const {group,batch}=entries[index]
  const {first,size,control}=batch
  const selected=index===control?first:index
  const pairs={}
  if(batch.pairing){
    const start=index-(index-first)%2
    pairs.byGuide=[start,start+1]
    if(batch.pairing.mode==="full"){
      const sameStage=first+(index-first)%2
      pairs.byControl=[sameStage,index<first+2?sameStage+2:index]
      if(size>4) pairs.byVariant=[sameStage+2,index<first+4?sameStage+4:index]
    }
    if(current().svg) pairs.byStyle=[index,index]
    return pairs
  }
  if(control!==null) pairs.byControl=[control,selected]
  if(size>1) pairs.byVariant=[first,selected===first?first+1:selected]
  const starts=groups.get(group)
  const regular=starts.filter(i=>!entries[i].batch.pairing)
  if(batch.parent){
    pairs.byVersion=[entries.findIndex(e=>e.uid===batch.parent),index]
  }else if(regular.length>1){
    const pos=regular.indexOf(first)
    const other=regular[pos+1]??regular[pos-1]
    const match=other+(selected-first<entries[other].batch.size?selected-first:0)
    pairs.byVersion=pos===regular.length-1?[selected,match]:[match,selected]
  }
  if(current().svg) pairs.byStyle=[index,index]
  return pairs
}

const pairNav=get("pairNav")
for(const [source,id] of [["previousVariant","pairPrev"],["variantCount","pairCount"],["nextVariant","pairNext"]]){
  const item=get(source).cloneNode(true)
  item.id=id
  pairNav.append(item)
}
get("pairPrev").onclick=()=>stepVariant(-1)
get("pairNext").onclick=()=>stepVariant(1)
let comparisonTicket=0
async function showComparison(mode,selected=active){
  const ticket=++comparisonTicket
  const revision=active
  const pairs=comparisonPairs(selected)
  const choice=mode??Object.keys(pairs)[0]
  const pair=pairs[choice]
  const dialog=get("comparison")
  const batch=entries[active].batch
  pairNav.hidden=batch.pairing?choice!=="byGuide"||batch.size===2:
    !(choice==="byControl"&&batch.size>1 || choice==="byVariant"&&batch.size>2)
  pairNav.dataset.mode=choice
  pairNav.dataset.selected=String(pair[1])
  const buttons=["byGuide","byControl","byVariant","byVersion","byStyle"]
  for(const id of buttons){
    get(id).hidden=!pairs[id]
    get(id).disabled=true
    get(id).setAttribute("aria-pressed",String(choice===id))
  }
  get("compare").disabled=true
  try{
    await Promise.all(pair.map(ensureEntry))
    if(revision!==active||ticket!==comparisonTicket) return
    const stride=choice==="byGuide"?2:1
    get("pairCount").textContent=((pair[1]-batch.first+1)/stride)+" / "+batch.size/stride
    get("compareTitle").textContent=paper+"  /  "+figureLabel(entries[active].group)+"  ·  "+get(choice).textContent
    const views=get("pairViews")
    views.replaceChildren()
    const labels={
      byGuide:[say("BEFORE","优化前"),say("AFTER","优化后")],
      byControl:[say("DIRECT","直接绘制"),say("SKILL","使用 Skill")],
      byVariant:[say("ACADEMIC","学术原稿"),say("VARIANT","设计稿")],
      byVersion:[say("BEFORE","修改前"),say("AFTER","修改后")],
      byStyle:[say("BEFORE","修改前"),say("AFTER","修改后")]
    }
    for(const [side,index] of pair.entries()){
      const fig=figures[index]
      const panel=element(views,"figure")
      const caption=element(panel,"figcaption")
      const id=choice==="byControl"&&side===0&&!batch.pairing?"v"+entries[index].version:drawingID(entries[index])
      element(caption,"b",labels[choice][side]+"  ·  "+id)
      const explanation=side===0?say("Original artwork","原始图稿"):say("Current styling","当前配色与样式")
      element(caption,"span").textContent=choice==="byStyle"?explanation:fig.labels.note||fig.labels.label
      const image=fig.image.cloneNode()
      if(choice==="byStyle" && side===0){
        const clean=structuredClone(window.figureSnapshots[entries[index].uid])
        localizeFigure(clean,entries[index])
        prepareStudio(clean)
        image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(makeSVG(clean))
      }
      image.alt=fig.name
      panel.append(image)
    }
    if(!dialog.open) dialog.showModal()
  }catch(error){
    get("error").textContent=error.message
    get("error").hidden=false
  }finally{
    if(ticket===comparisonTicket){
      get("compare").disabled=false
      for(const id of buttons) get(id).disabled=false
    }
  }
}
get("compare").onclick=()=>showComparison()
for(const id of ["byGuide","byControl","byVariant","byVersion","byStyle"]){
  get(id).onclick=()=>showComparison(id)
}
get("closeCompare").onclick=()=>get("comparison").close()
get("comparison").onclose=()=>{
  comparisonTicket++
  get("compare").disabled=false
}
