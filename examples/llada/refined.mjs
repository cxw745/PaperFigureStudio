// 左侧展示两种训练样本，右侧用同一组位置追踪两轮生成。
export function refined({label,text,box,rule,arrow,row,panel,colors,path,tint,elbows,ink,muted,edge}){
  const [context,mask,model,output]=colors
  const titles=[label("Training","训练"),label("Generation","生成")]
  const center=(x,y,s,size=25,c=ink,w=500)=>text(x,y,s,size,c,w,"middle")
  const words=label(["Sky?","The","sky","is","blue"],["海色？","海","面","湛","蓝"])
  const guess=label(["Sky?","The","sea","looks","blue"],["海色？","海","水","深","蓝"])
  const heading=(x,i)=>{
    text(x,58,"("+"ab"[i]+")",34,muted,600)
    text(x+60,58,titles[i],35,ink,700)
  }
  panel(titles[0],2,[12,10,634,700])
  panel(titles[1],3,[666,10,762,700])
  heading(36,0)
  heading(690,1)
  path("M30 81H627 M684 81H1410",edge)
  text(620,56,"t ∼ U(0, 1)",26,model,500,"end")
  text(1402,56,label("Two rounds","两轮示例"),25,muted,400,"end")
  const trainX=62
  const pre=label(["The","sky","is","blue","."],["海","面","湛","蓝","。"])
  text(40,128,label("Pretraining","预训练"),28,context,700)
  text(618,128,label("Mask each token with probability t","每个词元以概率 t 遮盖"),24,muted,400,"end")
  row(trainX,187,"01010",108,pre)
  text(60,279,label("Instruction tuning","指令微调"),28,context,700)
  text(618,279,label("Mask only the response","仅遮盖回答"),24,muted,400,"end")
  row(trainX,335,"00110",108,words)
  rule(166,303,166,367,muted,2)
  const elbow="M62 187H44Q32 187 32 199V434"
  path(elbow,model,2.6)
  elbows.push(["M62 187H",62,187,32,187,32,434,12])
  arrow(32,434,61,434,model)
  arrow(328,369,328,395,model)
  box(62,400,532,72,tint(2),model,8)
  center(328,446,label("Bidirectional Transformer  pθ","双向 Transformer  pθ"),29,model,700)
  arrow(328,477,328,508,model)
  center(328,551,label("Loss on masked positions only","仅在遮盖位置计算损失"),28,ink,600)
  text(276,612,"ℒ = − (1/t)",32,ink,500,"end")
  center(306,612,"∑",34)
  center(306,640,"i ∈ S",21,ink)
  text(336,612,"log pθ (xᵢ | xₜ)",32,ink,500)
  center(328,683,label("S = masked positions","S 代表所有被遮盖的位置"),24,muted)
  const start=888,pitch=104
  const tokenX=i=>start+pitch*(i+.5)-4
  center(tokenX(0),127,label("Prompt","提示"),24,context,600)
  center(1196,127,label("Response","回答"),24,context,600)
  rule(997,118,1110,118)
  rule(1282,118,1398,118)
  const lines=[
    [182,"01111",words,label("Initialize","初始化")],
    [320,"03333",guess,label("Predict","并行预测")],
    [478,"00110",guess,label("Remask","重新遮盖")],
    [622,"00330",words,label("Fill again","再次预测")]
  ]
  for(const [y,state,tokens,action] of lines){
    text(697,y+9,action,27,ink,600)
    row(start,y,state,pitch,tokens)
  }
  rule(988,143,988,657,edge)
  for(const i of [1,2,3,4]){
    const x=tokenX(i)
    arrow(x,216,x,287,model)
    const uncertain=i===2||i===3
    const c=uncertain?mask:context
    const widths=[0,74,21,30,67]
    box(x-39,368,78,10,"#e1e7eb","none",3)
    box(x-39,368,widths[i],10,c,"none",3)
    arrow(x,390,x,444,c)
    if(uncertain) arrow(x,513,x,587,model)
    else rule(x,512,x,586,edge)
  }
  text(697,252,label("All masks","所有遮盖位置"),23,model,500)
  text(697,386,label("Confidence","预测置信度"),23,muted)
  text(697,419,label("Low → M","低 → M"),24,mask,600)
  text(697,557,label("Two masks","仅余两处"),23,model,500)
  center(1196,690,label("The sky is blue","海面湛蓝"),26,output,700)
}
