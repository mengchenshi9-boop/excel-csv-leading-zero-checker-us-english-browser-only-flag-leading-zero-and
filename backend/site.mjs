const id=()=>crypto.randomUUID().replaceAll('-','')
const error=(status,error,headers)=>Response.json({error},{status,headers})
export async function site(req,{DB},path){
 if(req.method!=='POST')return error(405,'method_not_allowed')
 const contact=path.endsWith('/contact')
 try{
 if(contact){
 const start=Math.floor(Date.now()/600000)*600
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(start+':'+(req.headers.get('CF-Connecting-IP')||'unknown')))
 const key=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
 await DB.prepare('DELETE FROM contact_rate_limits WHERE window_start < ?').bind(start).run()
 const {count}=await DB.prepare('INSERT INTO contact_rate_limits(source_hash,window_start) VALUES(?,?) ON CONFLICT(source_hash,window_start) DO UPDATE SET count=count+1 RETURNING count').bind(key,start).first()
 if(count>5)return error(429,'rate_limited',{'Retry-After':String(start+600-Math.floor(Date.now()/1000))})
 }
 const raw=await req.arrayBuffer()
 const body=raw.byteLength<=32768&&await new Response(raw).json().catch(()=>null)
 if(!body)return error(400,'invalid_request')
 if(contact){
 if(Object.entries(body).some(([k,v])=>!['name','email','message'].includes(k)||typeof v!=='string'))return error(400,'invalid_request')
 const name=body.name?.trim()||null,email=body.email?.trim()||null,message=body.message?.trim()
 if(!message||message.length>5000||name?.length>100||email?.length>254||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return error(400,'invalid_request')
 await DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,name,email,message) VALUES(?,?,?,?,?,?)').bind('msg_'+id(),'/contact/',JSON.stringify({name,email,message}),name,email,message).run()
 return Response.json({ok:true})
 }
 const {name,path:p,props={}}=body
 if(typeof name!=='string'||!/^[a-z][a-z0-9_]{0,63}$/.test(name)||['checkout_started','purchase','refund'].includes(name)||typeof p!=='string'||!p.startsWith('/'))return error(400,'invalid_event')
 const clean=Object.fromEntries(Object.entries(props||{}).filter(([k,v])=>/^(site_version_id|probe|utm_source|utm_medium|utm_campaign|utm_content|retry|tool|tool_id|capability|operation|reason|error|format|action|moment|product|offer|variant|experiment|where|duration_ms)$/.test(k)&&['string','number','boolean'].includes(typeof v)&&String(v).length<=128))
 if(req.headers.get('x-shipsite-probe')==='1'||req.headers.has('x-shipsite-qa-visit'))clean.probe=1
 await DB.prepare('INSERT INTO shipsite_events VALUES(?,?,?,?,?,?)').bind('evt_'+id(),name,p.split(/[?#]/)[0],JSON.stringify(clean),new Date().toISOString(),'').run()
 return Response.json({ok:true})
 }catch{return error(503,'database_unavailable')}
}
