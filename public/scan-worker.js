// Strict comma CSV. Keep all original strings; never cast a cell to a number.
self.onmessage=async ({data:{source,header}})=>{
 let record=1,col=1,columns=0,value='',quoted=false,after=false,start=true,hasData=false,tab=false,semi=false,tabs=0,semis=0,skipLF=false
 const hits=[], totals=[]
 function cell(){
  if(col>100)throw 'wide'
  if((!header||record>1)&&/^[0-9]+$/.test(value)){
   const flags=Number(value.length>=2&&value.startsWith('0'))|(value.length>=16?2:0)
   if(flags){hits.push({record,col,value,flags});const total=totals[col]??={col,count:0,flags:0};total.count++;total.flags|=flags}
  }
  value='';after=false;start=true
 }
 function end(){
  if(record>10000)throw 'many'
  if(!hasData)throw 'blank'
  cell();if(columns&&columns!==col)throw 'uneven'
  columns=col;record++;col=1;hasData=false;tabs+=Number(tab);semis+=Number(semi);tab=semi=false
 }
 try{
  const blob=typeof source==='string'?new Blob([source]):source
  if(blob.size>1048576)throw 'large'
  const decoder=new TextDecoder('utf-8',{fatal:true})
  for(let pos=0;pos<blob.size;pos+=32768){
   const bytes=await blob.slice(pos,pos+32768).arrayBuffer()
   let text
   try{text=decoder.decode(bytes,{stream:pos+32768<blob.size})}catch{throw 'utf'}
   for(const c of text){
    if(c==='\0')throw 'utf'
    if(skipLF){if(c!=='\n')throw 'newline';skipLF=false;continue}
    if(quoted){if(c==='"'){quoted=false;after=true}else value+=c;continue}
    if(c==='\n'||c==='\r'){skipLF=c==='\r';end();continue}
    hasData=true
    if(c===','){cell();col++;continue}
    if(c==='"'){
     if(after)value+='"';else if(!start)throw 'quotes'
     quoted=true;after=false;start=false;continue
    }
    if(after)throw 'quotes'
    if(c===';')semi=true;if(c==='\t')tab=true
    start=false;value+=c
   }
   self.postMessage({progress:Math.min(99,Math.floor((pos+bytes.byteLength)*100/blob.size))})
  }
  if(quoted)throw 'quotes';if(skipLF)throw 'newline'
  if(hasData)end()
  if(columns===1&&(tabs>=2||semis>=2))throw 'delimiter'
  if(!columns)throw 'empty';if(header&&record===2)throw 'onlyHeader'
  self.postMessage({hits,totals:totals.filter(Boolean),records:record-1-Number(header),columns})
 }catch(e){self.postMessage({error:typeof e==='string'?e:'unreadable',record})}
}
