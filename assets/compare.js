// 对照当前版本与前一版。选中第一版时与第二版对照。
async function ensureEntry(index){
  if(!loading.has(index)) loading.set(index,loadEntry(index))
  await loading.get(index)
}
async function showComparison(styles){
  const revision=active
  const group=entries[revision].group
  const indices=groups.get(group)
  const i=Math.max(0,indices.indexOf(revision)-(revision===indices.at(-1)?1:0))
  const pair=styles?[active,active]:[indices[i+1],indices[i]]
  const dialog=get("comparison")
  get("compare").disabled=true
  get("byVersion").disabled=true
  get("byStyle").disabled=true
  try{
    await Promise.all(pair.map(ensureEntry))
    if(revision!==active) return
    get("compareTitle").textContent=paper+"  /  "+figureLabel(group)+"  ·  "+say("Before & after","前后对比")
    get("byVersion").hidden=indices.length===1
    get("byStyle").hidden=!current().svg
    get("byVersion").setAttribute("aria-pressed",!styles)
    get("byStyle").setAttribute("aria-pressed",styles)
    const views=get("pairViews")
    views.replaceChildren()
    for(const [side,index] of pair.entries()){
      const fig=figures[index]
      const panel=element(views,"figure")
      const caption=element(panel,"figcaption")
      const label=side===0?say("BEFORE","修改前"):say("AFTER","修改后")
      element(caption,"b",label+"  ·  v"+entries[index].version)
      const explanation=side===0?say("Original artwork","原始图稿"):say("Current styling","当前配色与样式")
      element(caption,"span").textContent=styles?explanation:fig.labels.note||fig.labels.label
      const image=fig.image.cloneNode()
      if(styles && side===0){
        const source=window.figureSnapshots[entries[index].uid]
        const clean=structuredClone(source)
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
    get("compare").disabled=false
    get("byVersion").disabled=false
    get("byStyle").disabled=false
  }
}
get("compare").onclick=()=>showComparison(groups.get(entries[active].group).length===1)
get("byVersion").onclick=()=>showComparison(false)
get("byStyle").onclick=()=>showComparison(true)
get("closeCompare").onclick=()=>get("comparison").close()
