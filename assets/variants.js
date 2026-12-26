const lastVariant=new Map()
function roundStart(first){
  return lastVariant.get(first)??entries[first].batch.control??first
}

function drawingID(entry){
  const {batch,version,uid}=entry
  const prefix="v"+version
  if(batch.pairing){
    const offset=entries.indexOf(entry)-batch.first
    const pair=Math.floor(offset/2)
    const stages=offset%2?say("Style 2","样式 2"):say("Style 1","样式 1")
    const name=batch.pairing.mode==="styles"?say("Style ","新风格 ")+(pair+1):
      pair===0?say("Direct","直接版"):say("Variant ","方案 ")+pair
    return prefix+" · "+name+" · "+stages
  }
  if(uid===entries[batch.control]?.uid) return prefix+say(" · Direct"," · 直接版")
  if(batch.size===1) return prefix
  return prefix+say(" · Variant "," · 方案 ")+(entries.indexOf(entry)-batch.first+1)
}
function updateVariants(index){
  const {first,size,control,pairing}=entries[index].batch
  lastVariant.set(first,index)
  const count=pairing?size/2:size+Number(control!==null)
  const offset=index-first
  const position=pairing?Math.floor(offset/2):(offset+Number(control!==null))%count
  const refined=pairing&&offset%2===1
  get("variantNav").hidden=count<2
  get("variantCount").textContent=(position+1)+" / "+count
  get("toggleControl").hidden=!pairing
  get("toggleControl").textContent=refined?say("Show style 1","看样式 1"):say("Show style 2","看样式 2")
  get("toggleControl").setAttribute("aria-pressed",String(Boolean(refined)))
}
function stepVariant(step){
  const {first,size,control,pairing}=entries[active].batch
  if(draft) return
  const comparing=get("comparison").open
  if(comparing&&get("pairNav").hidden) return
  if(!comparing){
    const total=size+Number(control!==null)
    const stride=pairing?2:1
    navigate(first+(active-first+stride*step+total)%total)
    return
  }
  const source=Number(get("pairNav").dataset.selected)
  const mode=get("pairNav").dataset.mode
  if(mode==="byGuide"){
    const offset=(source-first+2*step+size)%size
    showComparison(mode,first+offset)
    return
  }
  const skip=mode==="byVariant"?1:0
  const length=size-skip
  const next=first+skip+(source-first-skip+step+length)%length
  showComparison(mode,next)
}
get("previousVariant").onclick=()=>stepVariant(-1)
get("nextVariant").onclick=()=>stepVariant(1)
get("toggleControl").onclick=()=>{
  const offset=active-entries[active].batch.first
  navigate(active+(offset%2?-1:1))
}
document.addEventListener("keydown",event=>{
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing) return
  if(!current()||get("requests").open||event.target.closest("input,select,textarea,[contenteditable]")) return
  if(!["ArrowLeft","ArrowRight"].includes(event.key)) return
  if(get("comparison").open?get("pairNav").hidden:get("variantNav").hidden) return
  event.preventDefault()
  stepVariant(event.key==="ArrowLeft"?-1:1)
})

// 数量选项生成给 Agent 的委托，不复制已有图稿凑数。
const quantity=get("requestedCount")
const countKey=()=>key+":extra-styles:"+entries[active].group
function updateRequest(){
  const n=quantity.valueAsNumber
  const valid=quantity.validity.valid&&Number.isSafeInteger(n)
  get("copyRequest").disabled=!valid
  for(const button of get("requests").querySelectorAll("[data-number]")){
    button.setAttribute("aria-pressed",valid&&Number(button.dataset.number)===n)
  }
  get("requestStatus").textContent=valid?"":say("Enter a positive whole number.","请输入正整数。")
  const message=get("requestText")
  message.value=""
  if(!valid) return
  const {group}=entries[active]
  const source=paper+" · "+figureLabel(group)+" · "+drawingID(entries[active])
  message.value=source+"\n"+say(
    "Use Paper Figure Studio to add "+n+" new styles ("+(2*n)+" drawings). Check prior references, choose a fresh MUUUUU site per style and start each from the saved academic draft. Preserve the science. Save each draft, then refine it using the guide. Append only these pairs with mode=styles and batch --count "+n+". Return the same review link.",
    "请用 Paper Figure Studio 追加 "+n+" 种新风格，共 "+(2*n)+" 张。核对历次参考，从 MUUUUU 为每种风格另选一个未用过的网站，从已保存的学术版分别设计，保持科学含义。先存样式 1，再按指南调整排版，另存样式 2。仅追加新图对，使用 mode=styles 和 batch --count "+n+"，返回原审图链接。"
  )
  try{
    storage?.setItem(countKey(),String(n))
  }catch{
    get("requestStatus").textContent=say("Count saved for this session only.","本次仅在当前页面保留稿数。")
  }
}
get("requestVariants").onclick=()=>{
  quantity.value=storage?.getItem(countKey())??"1"
  updateRequest()
  get("requests").showModal()
}
quantity.oninput=updateRequest
for(const button of get("requests").querySelectorAll("[data-number]")){
  button.onclick=()=>{
    quantity.value=button.dataset.number
    updateRequest()
  }
}
get("closeRequest").onclick=()=>get("requests").close()
get("copyRequest").onclick=async()=>{
  const message=get("requestText")
  try{
    await navigator.clipboard.writeText(message.value)
    get("requestStatus").textContent=say("Copied. Paste into your agent chat.","已复制，请发给 Agent。")
  }catch{
    message.select()
    get("requestStatus").textContent=say("Select Copy in your browser.","请使用浏览器的复制命令。")
  }
}
