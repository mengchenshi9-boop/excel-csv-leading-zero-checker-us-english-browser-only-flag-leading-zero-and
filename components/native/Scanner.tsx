'use client'
import {useState,useRef,useEffect} from 'react'
import {ToolFrame,Dropzone,PrimaryAction} from '../Layout'
import type {UiStrings} from '@/lib/ui-strings'
const sample='Depot,ZIP,Tracking\nEast,02108,1234567890123456\nWest,02108,1234567890123457'
type Flag={col:number,flags:number,count:number}
type Result={hits:(Flag & {record:number,value:string})[],totals:Flag[],records:number,columns:number}
const initial={csv:'',file:null as File|null,header:true}
export function Scanner({u}:{u:UiStrings}){
 const [input,set]=useState(initial),[previous,save]=useState<typeof initial|null>(null),[result,show]=useState<Result|null>(null),[error,fail]=useState(''),[progress,work]=useState<number|null>(null),[over,drag]=useState(false),[page,go]=useState(0),[notice,tell]=useState('')
 const thread=useRef<Worker|null>(null),picker=useRef<HTMLInputElement>(null)
 const {csv,file,header}=input,ready=!!(csv||file),busy=progress!==null
 function cancel(){thread.current?.terminate();thread.current=null}
 useEffect(()=>cancel,[])
 function change(next:typeof initial){cancel();work(null);show(null);set(next);fail('');go(0);tell('')}
 function choose(files:FileList|null){
  if(!files?.length)return
  const file=files[0]
  if(files.length!==1||!file.name.toLowerCase().endsWith('.csv')){
   change({...initial,header});save(null)
   fail(files.length!==1?u.multiple:u.csvOnly)
   return
  }
  save(null);change({file,csv:'',header})
 }
 function scan(source=input){
  if(busy)return
  if(!source.file&&!source.csv){picker.current?.focus();return}
  work(0);fail('');tell('')
  let w:Worker
  try{w=new Worker('/scan-worker.js')}catch{work(null);fail(u.loader);return}
  thread.current=w
  function stop(message=''){
   if(thread.current!==w)return
   cancel();work(null);fail(message)
  }
  w.onerror=()=>stop(u.loader)
  w.onmessageerror=()=>stop(u.unreadable)
  w.onmessage=({data})=>{
   if(thread.current!==w)return
   if(data.progress!==undefined)return work(data.progress)
   if(data.error)return stop(`${u.record} ${data.record}: ${u[data.error as keyof UiStrings]||u.unreadable}`)
   stop();go(0);show(data)
  }
  try{w.postMessage({source:source.file||new Blob([source.csv]),header:source.header})}
  catch{stop(u.unreadable)}
 }
 const reasons=(f:Flag)=>[(f.flags&1)&&u.leading,(f.flags&2)&&u.long].filter(Boolean).join('; ')
 const checklist=result?.totals.map(f=>`${u.column} ${f.col} — ${reasons(f)}. ${u.text}.`).join('\r\n')+'\r\n\r\n'+u.guide
 async function download(){try{const a=document.createElement('a'),blob=new Blob([checklist],{type:'text/plain;charset=utf-8'});await blob.arrayBuffer();a.href=URL.createObjectURL(blob);a.download='text-columns.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);tell(u.saved)}catch{tell(u.saveError)}}
 const n=result?.hits.length||0,pages=Math.ceil(n/20)
 return <div data-capability="scan" data-operation="tool-spec" data-state={error?"error":busy?"working":result?"success":"idle"} data-tool-state={error?"error":busy?"working":result?"success":"idle"} data-tool="scan" className={ready?'loaded':'empty'} data-shipsite-sample={previous?'true':undefined}>
 <ToolFrame state={error?'error':busy?'working':result?'success':'idle'}>
 <div onDragOver={e=>{e.preventDefault();drag(true)}} onDragLeave={()=>drag(false)} onDrop={e=>{e.preventDefault();drag(false);choose(e.dataTransfer.files)}}>
 <Dropzone over={over} choose={u.choose} file={<input ref={picker} type='file' accept='.csv' data-tool-input='file' aria-label={u.choose} onChange={e=>{choose(e.target.files);e.target.value=''}}/>}>
 {!ready&&<svg aria-hidden='true' width='44' height='44' viewBox='0 0 32 32' fill='none' stroke='currentColor' strokeWidth='2'><path d='M4 20v7h24v-7M16 22V4m-8 8 8-8 8 8'/></svg>}
 {!csv&&<strong>{file?.name||u.drop}</strong>}</Dropzone></div>
 {!file&&<label className='csv'>{u.paste}<textarea rows={3} data-tool-input='csv' value={csv} spellCheck={false} onChange={e=>change({...input,csv:e.target.value})}/></label>}
 <div className='options'><details><summary>{u.settings}</summary><label><input type='checkbox' data-tool-input='header' checked={header} onChange={()=>change({...input,header:!header})}/> {u.header}</label></details>
 {ready&&<button className='quiet' onClick={()=>{change(initial);save(null)}}>{u.clear}</button>}
 {previous?<button className='quiet' onClick={()=>{change(previous);save(null)}}>{u.undo}</button>:<button data-shipsite-example data-shipsite-sample className='quiet' disabled={busy} onClick={()=>{save(input);const next={...initial,csv:sample};change(next);scan(next)}}>{u.sample}</button>}</div>
 {error&&<p data-tool-error role="alert">{error}</p>}
 <PrimaryAction data-jtbd-action="scan" data-tool-primary aria-disabled={!ready||busy} onClick={()=>scan()}>{busy?u.working:ready&&error?u.retry:ready?u.scan:u.missing}</PrimaryAction>
 {busy&&<progress aria-label={u.working} max={100} value={progress}/>}
 {!result&&<small>{u.local}</small>}
 {result&&<section data-tool-output='matches' className='report'>
 {previous&&<p data-shipsite-example-credit>{u.sampleCredit}</p>}
 <h2 role='status'>{n?`${n} ${n===1?u.match:u.matches}`:u.none}</h2>
 <p>{result.records} {u.rows}, {result.columns} {u.cols}</p>
 {!!n&&<><div className='options'><button className='ss-secondary' onClick={download}>{u.download}</button><button className='quiet' onClick={async()=>{try{await navigator.clipboard.writeText(checklist);tell(u.copied)}catch{tell(u.failed)}}}>{u.copy}</button></div>
 <p role='status'>{notice}</p>{notice===u.failed&&<textarea readOnly aria-label={u.copy} value={checklist}/>}
 {result.totals.map(f=><p key={f.col}><b>{u.column} {f.col}</b> ({f.count}) — {reasons(f)}</p>)}
 <div className='ss-scroll'><table><thead><tr>{[u.record,u.column,u.value,u.reason].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{result.hits.slice(page*20,page*20+20).map(h=><tr key={`${h.record}-${h.col}`}><td>{u.record} {h.record}</td><td>{h.col}</td><td><strong>{h.value}</strong></td><td>{reasons(h)}</td></tr>)}</tbody></table></div>
 {pages>1&&<div className='options'><button disabled={!page} onClick={()=>go(page-1)}>{u.prev}</button>{page+1} / {pages}<button disabled={page===pages-1} onClick={()=>go(page+1)}>{u.next}</button></div>}<p>{u.guide}</p></>}
 </section>}
 </ToolFrame></div>
}
